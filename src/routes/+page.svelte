<script lang="ts">
	import { Search, SlidersHorizontal } from 'lucide-svelte';
	import WavesCanvas from '$lib/components/WavesCanvas.svelte';
	import Carousel3D from '$lib/components/Carousel3D.svelte';
	import PageLoader from '$lib/components/PageLoader.svelte';

	// El loader se muestra mínimo 3 segundos en inicio
	let loaderDone = $state(false);
	$effect(() => {
		requestAnimationFrame(() => (loaderDone = true));
	});
</script>

<!-- Loader con mínimo 3 segundos -->
<PageLoader done={loaderDone} minDuration={3000} label="Sound Valley" />

<div
	class="relative h-[calc(100dvh-4rem)] w-full overflow-hidden bg-slate-50 font-sans dark:bg-slate-950 page-enter"
>
	<!-- Canvas 3D de fondo Animado -->
	<WavesCanvas />

	<!-- Layout Principal (encima del canvas) -->
	<main class="relative z-10 flex h-full w-full flex-col justify-between pb-12 pt-4 md:pb-24">

		<!-- Título — aparece desde arriba -->
		<div class="flex flex-1 flex-col items-center justify-center px-4 anim-title">
			<h1 class="mb-0 text-6xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100 sm:text-7xl">
				Sound<span class="text-slate-900 dark:text-white">Valley</span>
			</h1>
			<p class="text-center text-lg text-slate-500 dark:text-slate-400 sm:text-xl">
				Encuentra tu equipo perfecto
			</p>
		</div>

		<!-- Carrusel — aparece con fade + ligero scale desde el centro -->
		<div class="w-full pb-8 h-[300px] md:h-[400px] anim-carousel">
			<Carousel3D />
		</div>

		<!-- Buscador — sube desde abajo -->
		<div class="flex w-full justify-center px-4 anim-search">
			<div class="w-full max-w-md">
				<div class="flex items-center gap-2">
					<div
						class="relative flex flex-1 items-center overflow-hidden rounded-full border border-slate-200 bg-white shadow-lg ring-offset-white transition-all focus-within:ring-2 focus-within:ring-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:ring-offset-slate-950 dark:focus-within:ring-slate-300"
					>
						<div class="pl-4 text-slate-400">
							<Search size={20} />
						</div>
						<input
							type="text"
							placeholder="Buscar productos, marcas..."
							class="w-full bg-transparent px-3 py-3.5 text-base text-slate-800 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
						/>
					</div>

					<button
						class="flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-full bg-slate-900 text-white shadow-lg transition-colors hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200 dark:focus:ring-slate-300 dark:focus:ring-offset-slate-950"
						aria-label="Filtros"
					>
						<SlidersHorizontal size={20} />
					</button>
				</div>
			</div>
		</div>
	</main>
</div>

<style>
	/* ── Entrada de la página completa ─────────────────────────────── */
	.page-enter {
		animation: pageFadeIn 0.8s ease-out 3.1s both;
	}

	/* ── Título: baja desde arriba + fade ──────────────────────────── */
	.anim-title {
		animation: slideDown 0.7s cubic-bezier(0.22, 1, 0.36, 1) 3.2s both;
	}

	/* ── Carrusel: escala desde 0.92 + fade ────────────────────────── */
	.anim-carousel {
		animation: scaleIn 0.8s cubic-bezier(0.22, 1, 0.36, 1) 3.35s both;
	}

	/* ── Buscador: sube desde abajo + fade ─────────────────────────── */
	.anim-search {
		animation: slideUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) 3.5s both;
	}

	@keyframes pageFadeIn {
		from { opacity: 0; }
		to   { opacity: 1; }
	}

	@keyframes slideDown {
		from { opacity: 0; transform: translateY(-24px); }
		to   { opacity: 1; transform: translateY(0); }
	}

	@keyframes scaleIn {
		from { opacity: 0; transform: scale(0.94); }
		to   { opacity: 1; transform: scale(1); }
	}

	@keyframes slideUp {
		from { opacity: 0; transform: translateY(20px); }
		to   { opacity: 1; transform: translateY(0); }
	}
</style>
