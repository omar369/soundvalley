/**
 * import-products.ts
 *
 * Reads `productos-db.csv` from the project root and upserts records
 * into the `products` table using Drizzle ORM + Neon.
 *
 * Usage:
 *   npx tsx scripts/import-products.ts
 *
 * Requirements:
 *   - DATABASE_URL must be set in .env (loaded automatically via --env-file)
 *   - Or run:  DATABASE_URL="..." npx tsx scripts/import-products.ts
 */

import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import csv from 'csv-parser';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { products } from '../src/lib/server/db/schema.js';
import { sql } from 'drizzle-orm';

// ─── Setup ────────────────────────────────────────────────────────────────────

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CSV_PATH = path.resolve(__dirname, '../productos-db.csv');

if (!process.env.DATABASE_URL) {
  console.error('❌  DATABASE_URL is not set. Add it to .env or pass it as an env variable.');
  process.exit(1);
}

const client = neon(process.env.DATABASE_URL);
const db = drizzle(client);

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Sanitize messy price strings from the spreadsheet into a clean decimal string.
 * Handles formats like:  1825.36 | "$1.159.098,00" | "$469,26" | "206,15"
 * Returns null if the value cannot be parsed.
 */
function parsePrice(raw: string): string | null {
  if (!raw || raw.trim() === '') return null;

  // Strip currency symbols, spaces and surrounding quotes
  let clean = raw.replace(/[$\s"]/g, '');

  // Detect format: if there's a comma followed by exactly 2 digits at the end
  // that means the comma is the decimal separator (Spanish/European format).
  const euroFormat = /^[\d.]+,\d{2}$/.test(clean);

  if (euroFormat) {
    // Remove thousands dots, convert decimal comma → dot
    clean = clean.replace(/\./g, '').replace(',', '.');
  } else {
    // Assume dot as decimal, remove any commas used as thousands separators
    clean = clean.replace(/,/g, '');
  }

  const num = parseFloat(clean);
  if (isNaN(num)) return null;
  return num.toFixed(2);
}

/**
 * Generate a URL-friendly slug from a name + code combination
 * to keep slugs unique.
 */
function generateSlug(name: string, code: string): string {
  const base = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // strip diacritics
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 80);
  const suffix = code.toLowerCase().replace(/[^a-z0-9]/g, '-').slice(0, 20);
  return `${base}-${suffix}`;
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  const rows: (typeof products.$inferInsert)[] = [];
  const skipped: string[] = [];

  await new Promise<void>((resolve, reject) => {
    fs.createReadStream(CSV_PATH)
      .on('error', reject)
      .pipe(csv())
      .on('data', (row: Record<string, string>) => {
        const name = row['name']?.trim();
        const code = row['code']?.trim();
        const rawPrice = row['price']?.trim();

        const upload = row['upload']?.trim().toLowerCase();

        // Solo subir filas marcadas como "subir"; omitir vacíos y demás valores
        if (upload !== 'subir') {
          skipped.push(`${row['code'] || '(sin código)'} | ${row['name']?.trim() || '?'} → omitido (upload="${row['upload'] ?? ''}")`);
          return;
        }

        // Skip rows without a name
        if (!name) return;

        const price = parsePrice(rawPrice);

        if (!price) {
          skipped.push(`${code || '(no code)'} | ${name} → precio inválido: "${rawPrice}"`);
          return;
        }

        const record: typeof products.$inferInsert = {
          name,
          code: code || null,
          label: row['label']?.trim() || null,
          brand: row['brand']?.trim() || null,
          model: row['model']?.trim() || null,
          slug: generateSlug(name, code || name),
          description: row['description']?.trim() || null,
          price,
          discount: row['discount']?.trim() || '0',
          stock: parseInt(row['stock'] || '0', 10) || 0,
          color: row['color']?.trim() ? [row['color'].trim()] : [],
          // La columna "images" puede contener varios public IDs separados por "|"
          // Ej: "carpeta/img1_abc|carpeta/img2_def|carpeta/img3_ghi"
          images: row['images']?.trim()
            ? row['images'].split('|').map((s) => s.trim()).filter(Boolean)
            : [],
          dimensions: row['dimensions']?.trim() ? JSON.parse(row['dimensions']) : null,
          categoryId: row['categoryId']?.trim() ? parseInt(row['categoryId'], 10) : null,
        };

        rows.push(record);
      })
      .on('end', resolve)
      .on('error', reject);
  });

  console.log(`📄  CSV leído: ${rows.length} productos válidos, ${skipped.length} omitidos.`);

  if (skipped.length > 0) {
    console.warn('\n⚠️  Filas omitidas (precio inválido o vacío):');
    skipped.forEach((s) => console.warn('   •', s));
  }

  if (rows.length === 0) {
    console.log('No hay datos para insertar.');
    return;
  }

  // Deduplicar por code (el CSV puede tener filas repetidas).
  // Usamos un Map para conservar solo la última aparición de cada code.
  const dedupedMap = new Map<string, typeof products.$inferInsert>();
  for (const row of rows) {
    const key = row.code ?? `__nocode__${row.name}`;
    dedupedMap.set(key, row);
  }
  const deduped = Array.from(dedupedMap.values());
  const duplicatesRemoved = rows.length - deduped.length;

  if (duplicatesRemoved > 0) {
    console.log(`🔁  Duplicados eliminados (mismo code en CSV): ${duplicatesRemoved}`);
  }

  // Borrar todos los productos existentes para hacer un reemplazo completo
  console.log('🗑️   Limpiando tabla de productos...');
  await db.delete(products);
  console.log('✅  Tabla limpiada. Insertando nuevos productos...\n');

  // Insertar en lotes de 100

  const BATCH = 100;
  let inserted = 0;

  for (let i = 0; i < deduped.length; i += BATCH) {
    const batch = deduped.slice(i, i + BATCH);

    const result = await db
      .insert(products)
      .values(batch)
      .onConflictDoUpdate({
        target: products.code,
        set: {
          name: sql`excluded.name`,
          label: sql`excluded.label`,
          brand: sql`excluded.brand`,
          model: sql`excluded.model`,
          slug: sql`excluded.slug`,
          description: sql`excluded.description`,
          price: sql`excluded.price`,
          discount: sql`excluded.discount`,
          stock: sql`excluded.stock`,
          color: sql`excluded.color`,
          images: sql`excluded.images`,
          dimensions: sql`excluded.dimensions`,
          categoryId: sql`excluded.category_id`,
          updatedAt: sql`now()`,
        },
      })
      .returning({ id: products.id });

    inserted += result.length;
    process.stdout.write(`\r   ⬆️  ${inserted} / ${deduped.length} procesados...`);
  }

  console.log(`\n\n✅  Importación completa.`);
  console.log(`   • Insertados / actualizados: ${inserted}`);
  console.log(`   • Duplicados en CSV ignorados: ${duplicatesRemoved}`);
  console.log(`   • Omitidos (precio inválido): ${skipped.length}`);
}

main().catch((err) => {
  console.error('❌  Error durante la importación:', err);
  process.exit(1);
});
