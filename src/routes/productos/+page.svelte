<script lang="ts">
	import { Search, SlidersHorizontal, ChevronDown } from 'lucide-svelte';
	import ProductCard from '$lib/components/ProductCard.svelte';

	// Array de productos mockeados (Equipos de sonido, instrumentos, etc.)
	const products = [
		{
			id: 1,
			name: 'Audífonos de Estudio Pro - Inalámbricos',
			price: 3499.0,
			category: 'Audífonos',
			image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600&auto=format&fit=crop',
			isNew: true
		},
		{
			id: 2,
			name: 'Micrófono Condensador USB v2',
			price: 1899.5,
			category: 'Micrófonos',
			image: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?q=80&w=600&auto=format&fit=crop',
			isNew: false
		},
		{
			id: 3,
			name: 'Guitarra Eléctrica S-Type Blue',
			price: 8500.0,
			category: 'Guitarras',
			image: 'https://images.unsplash.com/photo-1514649923863-ceaf75b770ab?q=80&w=600&auto=format&fit=crop',
			isNew: true
		},
		{
			id: 4,
			name: 'Monitores de Estudio Madera (Par)',
			price: 6200.0,
			category: 'Monitores',
			image: 'https://images.unsplash.com/photo-1545127398-14699f92334b?q=80&w=600&auto=format&fit=crop',
			isNew: false
		},
		{
			id: 5,
			name: 'Interfaz de Audio 2x2 USB-C',
			price: 2650.0,
			category: 'Interfaces',
			image: 'https://images.unsplash.com/photo-1614619478335-e11400e23b08?q=80&w=600&auto=format&fit=crop', // Interfaz/Mixer
			isNew: false
		},
		{
			id: 6,
			name: 'Sintetizador Analógico Monofónico',
			price: 9800.0,
			category: 'Teclados',
			image: 'https://images.unsplash.com/photo-1598516067753-48b2614b73bd?q=80&w=600&auto=format&fit=crop', // Teclado synth
			isNew: true
		},
		{
			id: 7,
			name: 'Batería Electrónica Compacta',
			price: 11200.0,
			category: 'Baterías',
			image: 'https://images.unsplash.com/photo-1552084117-56a98a4145f9?q=80&w=600&auto=format&fit=crop', // Batería
			isNew: false
		},
		{
			id: 8,
			name: 'Cables XLR Profesional (3 Metros)',
			price: 350.0,
			category: 'Accesorios',
			image: 'https://images.unsplash.com/photo-1612222869049-d8ec83637a3c?q=80&w=600&auto=format&fit=crop', // Cables de audio
			isNew: false
		}
	];
</script>

<div class="min-h-[calc(100dvh-4rem)] bg-slate-50 font-sans dark:bg-slate-950">
	<div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
		<!-- Cabecera de la página -->
		<div class="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
			<div>
				<h1 class="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
					Todos los Productos
				</h1>
				<p class="mt-2 text-sm text-slate-500 dark:text-slate-400">
					Explora nuestra selección completa de equipo musical y de audio profesional.
				</p>
			</div>

			<!-- Barra de Búsqueda y Filtros superior (Desktop & Tablet primarily) -->
			<div class="flex w-full items-center gap-2 md:w-auto">
				<!-- Buscador estilo Shadcn -->
				<div
					class="relative flex h-10 w-full max-w-sm items-center overflow-hidden rounded-md border border-slate-200 bg-white transition-all focus-within:ring-2 focus-within:ring-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:focus-within:ring-slate-300 md:w-64"
				>
					<div class="pl-3 text-slate-400">
						<Search size={16} />
					</div>
					<input
						type="text"
						placeholder="Buscar..."
						class="w-full bg-transparent px-2 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none dark:text-slate-100"
					/>
				</div>
				
				<!-- Botón Filtros Rápido -->
				<button
					class="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800 dark:focus:ring-slate-300 dark:focus:ring-offset-slate-950"
				>
					<SlidersHorizontal size={16} />
					<span class="hidden sm:inline-block">Filtros</span>
				</button>

				<!-- Botón Ordenar (Desktop) -->
				<button class="hidden md:inline-flex h-10 items-center justify-center gap-2 rounded-md bg-transparent px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800">
					Ordenar por
					<ChevronDown size={14} class="text-slate-500" />
				</button>
			</div>
		</div>

		<!-- Grid de Productos -->
		<div class="grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-6 lg:grid-cols-4 xl:gap-8">
			{#each products as product (product.id)}
				<ProductCard 
					id={product.id}
					name={product.name}
					price={product.price}
					category={product.category}
					image={product.image}
					isNew={product.isNew}
				/>
			{/each}
		</div>
	</div>
</div>
