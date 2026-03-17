import { db } from '$lib/server/db';
import { products } from '$lib/server/db/schema';
import { asc, ilike, or, count } from 'drizzle-orm';
import type { RequestEvent } from '@sveltejs/kit';

const PAGE_SIZE = 48;

export async function load({ url }: RequestEvent) {
	const search = url.searchParams.get('q')?.trim() ?? '';
	const page = Math.max(1, parseInt(url.searchParams.get('page') ?? '1', 10));
	const offset = (page - 1) * PAGE_SIZE;

	const where = search
		? or(
				ilike(products.name, `%${search}%`),
				ilike(products.label, `%${search}%`),
				ilike(products.model, `%${search}%`)
			)
		: undefined;

	const [rows, [{ total }]] = await Promise.all([
		db
			.select({
				id: products.id,
				name: products.name,
				label: products.label,
				model: products.model,
				price: products.price,
				discount: products.discount,
				stock: products.stock,
				images: products.images,
				slug: products.slug
			})
			.from(products)
			.where(where)
			.orderBy(asc(products.label), asc(products.name))
			.limit(PAGE_SIZE)
			.offset(offset),
		db.select({ total: count() }).from(products).where(where)
	]);

	const totalPages = Math.ceil(total / PAGE_SIZE);

	return {
		products: rows,
		search,
		page,
		totalPages,
		total
	};
}
