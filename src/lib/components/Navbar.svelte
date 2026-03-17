<script lang="ts">
	import { Menu, X, User } from 'lucide-svelte';
	import { fly, fade } from 'svelte/transition';

	// Estado para controlar el menú lateral en móvil
	let isMenuOpen = $state(false);

	// Estado para esconder nav en scroll hacia abajo
	let y = $state(0);
	let lastY = 0;
	let isHidden = $state(false);

	// Efecto para calcular dirección del scroll
	$effect(() => {
		if (y > lastY && y > 60) {
			isHidden = true; // bajando -> ocultar
		} else if (y < lastY) {
			isHidden = false; // subiendo -> mostrar
		}
		lastY = y;
	});

	function toggleMenu() {
		isMenuOpen = !isMenuOpen;
	}

	// Enlaces de navegación
	const navLinks = [
		{ name: 'Inicio', href: '/' },
		{ name: 'Productos', href: '/productos' },
		{ name: 'Instalaciones', href: '/instalaciones' },
		{ name: 'Servicios', href: '/servicios' },
		{ name: 'Ofertas', href: '/ofertas' },
		{ name: 'Sobre Nosotros', href: '/sobre-nosotros' }
	];
</script>

<svelte:window bind:scrollY={y} />

<nav
	class="fixed left-0 top-0 z-40 w-full border-b border-slate-200 bg-white/80 backdrop-blur-md transition-transform duration-300 ease-in-out dark:border-slate-800 dark:bg-slate-950/80 {isHidden ? '-translate-y-full' : 'translate-y-0'}"
>
	<div class="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
		<!-- Hamburguesa (solo móvil) -->
		<div class="flex items-center md:hidden">
			<button
				onclick={toggleMenu}
				class="inline-flex items-center justify-center rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 dark:focus:ring-slate-300"
				aria-expanded={isMenuOpen}
			>
				<span class="sr-only">Abrir menú principal</span>
				<Menu size={24} />
			</button>
		</div>

		<!-- Logo -->
		<div class="flex flex-shrink-0 items-center">
			<a href="/" class="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
				SoundValley
			</a>
		</div>

		<!-- Links Desktop -->
		<div class="hidden md:flex md:items-center md:gap-1">
			{#each navLinks as link (link.href)}
				<a
					href={link.href}
					class="rounded-md px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
				>
					{link.name}
				</a>
			{/each}
		</div>

		<!-- Icono usuario -->
		<div class="flex items-center">
			<button
				class="relative p-2 text-slate-500 transition-colors hover:text-slate-700 focus:outline-none dark:text-slate-400 dark:hover:text-slate-100"
				aria-label="Cuenta de usuario"
			>
				<User size={24} />
			</button>
		</div>
	</div>
</nav>

<!-- Drawer / Menú Lateral Móvil -->
{#if isMenuOpen}
	<!-- Overlay oscuro -->
	<div
		class="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm md:hidden"
		transition:fade={{ duration: 200 }}
		onclick={toggleMenu}
		role="presentation"
	></div>

	<!-- Panel Lateral -->
	<div
		class="fixed bottom-0 left-0 top-0 z-50 w-3/4 max-w-xs bg-white shadow-xl dark:bg-slate-950 md:hidden"
		transition:fly={{ x: -300, duration: 300, opacity: 1 }}
	>
		<div class="flex h-16 items-center border-b border-slate-200 px-4 dark:border-slate-800">
			<button
				onclick={toggleMenu}
				class="inline-flex items-center justify-center rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 dark:focus:ring-slate-300"
			>
				<span class="sr-only">Cerrar menú</span>
				<X size={24} />
			</button>
			<span class="ml-4 text-lg font-bold text-slate-900 dark:text-white">SoundValley</span>
		</div>
		<div class="space-y-1 px-2 pb-3 pt-2">
			{#each navLinks as link, i (link.href)}
				<a
					href={link.href}
					onclick={toggleMenu}
					class="block rounded-md px-3 py-4 text-base font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-900 dark:hover:text-white"
					transition:fly|local={{ x: -20, duration: 200, delay: i * 50 + 100 }}
				>
					{link.name}
				</a>
			{/each}
		</div>
	</div>
{/if}
