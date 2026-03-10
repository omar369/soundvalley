import { pgTable, serial, integer, text, timestamp, numeric, jsonb, primaryKey } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// ----------------------------------------------------
// 1. Categorías
// ----------------------------------------------------
export const categories = pgTable('categories', {
	id: serial('id').primaryKey(),
	name: text('name').notNull(),
	slug: text('slug').notNull().unique(),
	description: text('description')
});

// ----------------------------------------------------
// 2. Productos
// ----------------------------------------------------
export const products = pgTable('products', {
	id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
	name: text('name').notNull(),
	model: text('model'), // Agregado: Modelo del producto específico (ej. "SM7B", "Stratocaster Player")
	description: text('description'),
	
	// Precios manejados como decimal exacto para evitar errores de coma flotante
	price: numeric('price', { precision: 10, scale: 2 }).notNull(),
	discount: numeric('discount', { precision: 5, scale: 2 }).default('0'), // Porcentaje o monto de descuento
	
	stock: integer('stock').notNull().default(0),
	
	// Arrays de texto natively soportados por Postgres para variantes e imágenes
	color: text('color').array(), // ej. ['Negro', 'Rojo']
	images: text('images').array().notNull().default([]),
	
	// Medidas flexibles como JSONB: { length: 10, width: 20, height: 5, weight: 1.5 }
	dimensions: jsonb('dimensions'),
	
	categoryId: integer('category_id').references(() => categories.id),
	
	createdAt: timestamp('created_at').defaultNow().notNull(),
	updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// ----------------------------------------------------
// 3. Productos Relacionados (Self-referential Many-to-Many)
// ----------------------------------------------------
export const relatedProducts = pgTable('related_products', {
	productId: text('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
	relatedId: text('related_product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
}, (t) => ({
	pk: primaryKey({ columns: [t.productId, t.relatedId] }),
}));

// Export simple relationships for Drizzle Queries (opcional pero muy util)
export const productsRelations = relations(products, ({ one, many }) => ({
	category: one(categories, {
		fields: [products.categoryId],
		references: [categories.id],
	}),
	related: many(relatedProducts, { relationName: 'productRelated' })
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
	products: many(products),
}));

export * from './auth.schema';
