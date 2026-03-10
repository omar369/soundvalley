<script lang="ts">
	import { ShoppingCart } from 'lucide-svelte';

	let {
		id,
		name = 'Producto sin nombre',
		price = 0,
		image = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=400&auto=format&fit=crop',
		category = 'Categoría',
		isNew = false
	} = $props<{
		id: string | number;
		name: string;
		price: number;
		image: string;
		category: string;
		isNew?: boolean;
	}>();

	// Utilidad básica para formatear moneda en MXN/USD
	const formatPrice = (amount: number) => {
		return new Intl.NumberFormat('es-MX', {
			style: 'currency',
			currency: 'MXN'
		}).format(amount);
	};
</script>

<div
	class="group relative flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-950"
>
	<!-- Imagen del Producto -->
	<div class="relative aspect-square overflow-hidden bg-slate-100 dark:bg-slate-900">
		{#if isNew}
			<span
				class="absolute left-2 top-2 z-10 rounded-full bg-slate-900 px-2.5 py-0.5 text-xs font-semibold text-slate-50 shadow-sm dark:bg-slate-100 dark:text-slate-900"
			>
				Nuevo
			</span>
		{/if}
		<img
			src={image}
			alt={name}
			class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
			loading="lazy"
		/>
	</div>

	<!-- Contenido (Detalles) -->
	<div class="flex flex-1 flex-col justify-between p-4">
		<div>
			<p class="text-xs font-medium text-slate-500 dark:text-slate-400">{category}</p>
			<h3 class="mt-1 line-clamp-2 text-sm font-semibold text-slate-900 dark:text-slate-100 sm:text-base">
				{name}
			</h3>
		</div>

		<div class="mt-4 flex items-center justify-between">
			<span class="text-lg font-bold text-slate-900 dark:text-white">
				{formatPrice(price)}
			</span>

			<!-- Botón de Agregar (Estilo Shadcn "Outline" interactivo) -->
			<button
				class="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-transparent text-slate-900 transition-colors hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2 active:scale-95 dark:border-slate-800 dark:text-slate-100 dark:hover:bg-slate-800 dark:focus:ring-slate-300 dark:focus:ring-offset-slate-950"
				aria-label="Agregar al carrito"
				title="Agregar {name} al carrito"
			>
				<ShoppingCart size={18} />
			</button>
		</div>
	</div>
</div>
