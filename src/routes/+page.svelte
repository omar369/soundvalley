<script lang="ts">
	import { Search, SlidersHorizontal } from 'lucide-svelte';
</script>

<div class="h-[calc(100dvh-4rem)] w-full bg-slate-50 font-sans dark:bg-slate-950">
	<!-- Layout de 4 filas: 3 para el título, 1 para el buscador -->
	<div class="grid h-full w-full grid-rows-4">
		<!-- Zona del Título (Ocupa 3 de 4 partes, centrado) -->
		<main class="row-span-3 flex flex-col items-center justify-center p-4">
			<h1 class="mb-2 text-5xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">
				SoundValley
			</h1>
			<p class="text-center text-lg text-slate-500 dark:text-slate-400">
				Encuentra tu equipo perfecto
			</p>
		</main>

		<!-- Zona de Búsqueda (Ocupa la última parte, centrado en su espacio) -->
		<div class="row-span-1 flex items-start justify-center px-4 pt-2">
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
						class="flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-full bg-slate-900 text-white shadow-lg transition-colors hover:bg-slate-800 focus:ring-2 focus:ring-slate-900 focus:ring-offset-2 focus:outline-none dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200 dark:focus:ring-slate-300 dark:focus:ring-offset-slate-950"
						aria-label="Filtros"
					>
						<SlidersHorizontal size={20} />
					</button>
				</div>
			</div>
		</div>
	</div>
</div>
