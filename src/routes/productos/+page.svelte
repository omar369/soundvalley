<script lang="ts">
	import {
		Search,
		SlidersHorizontal,
		ChevronDown,
		ChevronLeft,
		ChevronRight,
		PackageSearch
	} from 'lucide-svelte';
	import ProductCard from '$lib/components/ProductCard.svelte';
	import PageLoader from '$lib/components/PageLoader.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let searchValue = $state(data.search ?? '');

	// El servidor ya respondió cuando esta página se monta → done=true
	// El loader se muestra al menos 2 segundos antes de desvanecerse
	let loaderDone = $state(false);
	$effect(() => {
		// Pequeño tick para dejar que el DOM se pinte primero
		requestAnimationFrame(() => (loaderDone = true));
	});

	function buildUrl(page: number) {
		const parts: string[] = [];
		if (searchValue.trim()) parts.push(`q=${encodeURIComponent(searchValue.trim())}`);
		if (page > 1) parts.push(`page=${page}`);
		return `/productos${parts.length ? `?${parts.join('&')}` : ''}`;
	}

	function handleSearch(e: Event) {
		e.preventDefault();
		window.location.href = buildUrl(1);
	}
</script>

<!-- Loader con mínimo 2 segundos -->
<PageLoader done={loaderDone} minDuration={2000} label="Cargando productos..." />

<div class="min-h-[calc(100dvh-4rem)] bg-slate-50 font-sans dark:bg-slate-950">
	<div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

		<!-- Cabecera -->
		<div class="mb-6 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
			<div>
				<h1 class="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
					Todos los Productos
				</h1>
				<p class="mt-2 text-sm text-slate-500 dark:text-slate-400">
					{#if data.search}
						{data.total} resultado{data.total !== 1 ? 's' : ''} para "<span
							class="font-medium text-slate-700 dark:text-slate-200">{data.search}</span
						>"
					{:else}
						{data.total} productos disponibles
					{/if}
				</p>
			</div>

			<!-- Barra de búsqueda -->
			<form onsubmit={handleSearch} class="flex w-full items-center gap-2 md:w-auto">
				<div class="relative flex h-10 w-full max-w-sm items-center overflow-hidden rounded-md border border-slate-200 bg-white transition-all focus-within:ring-2 focus-within:ring-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:focus-within:ring-slate-300 md:w-64">
					<div class="pl-3 text-slate-400"><Search size={16} /></div>
					<input
						type="text"
						name="q"
						placeholder="Buscar por nombre, marca..."
						bind:value={searchValue}
						class="w-full bg-transparent px-2 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none dark:text-slate-100"
					/>
				</div>
				{#if data.search}
					<button
						type="button"
						onclick={() => (window.location.href = '/productos')}
						class="inline-flex h-10 items-center justify-center rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-500 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:hover:bg-slate-800"
					>✕</button>
				{/if}
				<button type="button" class="inline-flex h-10 items-center gap-2 rounded-md border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800">
					<SlidersHorizontal size={16} /><span class="hidden sm:inline">Filtros</span>
				</button>
				<button type="button" class="hidden h-10 items-center gap-2 rounded-md px-4 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 md:inline-flex">
					Ordenar por <ChevronDown size={14} class="text-slate-500" />
				</button>
			</form>
		</div>

		<!-- Paginación SUPERIOR -->
		{#if data.totalPages > 1}
			{@render pagination()}
		{/if}

		<!-- Grid / Estado vacío -->
		{#if data.products.length === 0}
			<div class="flex flex-col items-center justify-center py-24 text-center">
				<PackageSearch size={48} class="mb-4 text-slate-300 dark:text-slate-700" />
				<h2 class="text-lg font-semibold text-slate-700 dark:text-slate-300">No se encontraron productos</h2>
				<p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
					Intenta con otras palabras o
					<button type="button" onclick={() => (window.location.href = '/productos')} class="underline underline-offset-2">ver todos</button>.
				</p>
			</div>
		{:else}
			<div class="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-6 lg:grid-cols-4 xl:gap-8">
				{#each data.products as product (product.id)}
					<ProductCard
						id={product.id}
						name={product.name}
						price={parseFloat(product.price)}
						category={product.label ?? 'Sin marca'}
						image={product.images?.[0] ?? ''}
					/>
				{/each}
			</div>
		{/if}

		<!-- Paginación INFERIOR -->
		{#if data.totalPages > 1}
			<div class="mt-8">{@render pagination()}</div>
		{/if}

	</div>
</div>

{#snippet pagination()}
	<nav class="flex items-center justify-center gap-1 py-2" aria-label="Paginación">
		<a
			href={buildUrl(data.page - 1)}
			class="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800
				{data.page <= 1 ? 'pointer-events-none opacity-40' : ''}"
		><ChevronLeft size={16} /></a>

		{#each Array.from({ length: data.totalPages }, (_, i) => i + 1) as p (p)}
			{#if p === 1 || p === data.totalPages || Math.abs(p - data.page) <= 1}
				<a
					href={buildUrl(p)}
					class="inline-flex h-9 min-w-9 items-center justify-center rounded-md border px-2 text-sm font-medium transition-colors
						{p === data.page
							? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
							: 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'}"
				>{p}</a>
			{:else if Math.abs(p - data.page) === 2}
				<span class="flex h-9 w-9 items-center justify-center text-slate-400">…</span>
			{/if}
		{/each}

		<a
			href={buildUrl(data.page + 1)}
			class="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800
				{data.page >= data.totalPages ? 'pointer-events-none opacity-40' : ''}"
		><ChevronRight size={16} /></a>
	</nav>
{/snippet}
