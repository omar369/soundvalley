<script lang="ts">
	import { ShoppingCart } from 'lucide-svelte';
	import { CldImage } from 'svelte-cloudinary';

	let {
		id,
		name = 'Producto sin nombre',
		price = 0,
		image = '',
		category = 'Sin marca',
		isNew = false
	} = $props<{
		id: string | number;
		name: string;
		price: number;
		image?: string;
		category?: string;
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
	data-product-id={id}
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
		{#if !image}
			<!-- Placeholder cuando no hay imagen -->
			<div class="flex h-full w-full items-center justify-center bg-slate-100 dark:bg-slate-900">
				<span class="text-4xl opacity-20">🎵</span>
			</div>
		{:else if image.startsWith('http')}
			<img
				src={image}
				alt={name}
				class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
				loading="lazy"
			/>
		{:else}
			<div class="h-full w-full [&>figure]:h-full [&>figure>img]:h-full [&>figure>img]:w-full [&>figure>img]:object-cover [&>figure>img]:transition-transform [&>figure>img]:duration-300 group-hover:[&>figure>img]:scale-105">
				<CldImage
					src={image}
					alt={name}
					width={500}
					height={500}
					crop="fill"
					sizes="(max-width: 768px) 100vw, 50vw"
				/>
			</div>
		{/if}
	</div>

	<!-- Contenido (Detalles) -->
	<div class="flex flex-1 flex-col justify-between p-4">
		<div>
			<p class="text-xs font-medium text-slate-500 dark:text-slate-400">{category}</p>
			<h3 class="mt-1 line-clamp-2 text-xs font-semibold text-slate-900 dark:text-slate-100 sm:text-sm">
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
