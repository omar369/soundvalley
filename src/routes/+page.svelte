<script lang="ts">
	import { Search, SlidersHorizontal } from 'lucide-svelte';
	import WavesCanvas from '$lib/components/WavesCanvas.svelte';
	import Carousel3D from '$lib/components/Carousel3D.svelte';
</script>

<div class="relative h-[calc(100dvh-4rem)] w-full overflow-hidden bg-slate-50 font-sans dark:bg-slate-950">
	<!-- Canvas 3D de fondo Animado -->
	<WavesCanvas />

	<!-- Layout Principal (encima del canvas) -->
	<main class="relative z-10 flex h-full w-full flex-col justify-between pb-12 md:pb-24 pt-4">
		<!-- Zona del Título (Arriba central) -->
		<div class="flex flex-1 flex-col items-center justify-center px-4">
			<h1 class="mb-0 text-6xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100 sm:text-7xl">
				Sound<span class="text-slate-900 dark:text-white">Valley</span>
			</h1>
			<p class="text-center text-lg text-slate-500 dark:text-slate-400 sm:text-xl">
				Encuentra tu equipo perfecto
			</p>
		</div>

		<!-- Zona del Carrusel 3D (En medio) -->
		<div class="w-full pb-8 h-[300px] md:h-[400px]">
			<!-- Contenedor del carrusel, delegamos su comportamiento al componente hijo -->
			<Carousel3D />
		</div>

		<!-- Zona de Búsqueda (Hasta abajo) -->
		<div class="flex w-full justify-center px-4">
			<div class="w-full max-w-md">
				<div class="flex items-center gap-2">
					<!-- Contenedor del Input (Buscador) -->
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

					<!-- Botón de Filtros -->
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
