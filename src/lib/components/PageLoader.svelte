<!--
  PageLoader.svelte
  Muestra una pantalla de carga con 3 puntos animados.
  Se destruye automáticamente cuando done=true (después del minDuration).

  Props:
    done        — señal desde el padre de que la carga real terminó
    minDuration — milisegundos mínimos que debe mostrarse (default 2000)
    label       — texto opcional debajo de los puntos
-->
<script lang="ts">
	import { fade } from 'svelte/transition';

	let {
		done = false,
		minDuration = 2000,
		label = 'Cargando...'
	}: {
		done?: boolean;
		minDuration?: number;
		label?: string;
	} = $props();

	// visible = true mientras no hayan pasado minDuration Y done no sea true
	let visible = $state(true);
	let timerDone = $state(false);

	$effect(() => {
		const id = setTimeout(() => (timerDone = true), minDuration);
		return () => clearTimeout(id);
	});

	$effect(() => {
		if (done && timerDone) visible = false;
	});
</script>

{#if visible}
	<div
		class="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white dark:bg-slate-950"
		transition:fade={{ duration: 400 }}
	>
		<!-- 3 puntos rebotando -->
		<div class="flex items-center gap-2">
			<span class="dot"></span>
			<span class="dot delay-150"></span>
			<span class="dot delay-300"></span>
		</div>

		{#if label}
			<p class="mt-5 text-sm font-medium tracking-widest text-slate-400 uppercase dark:text-slate-500">
				{label}
			</p>
		{/if}
	</div>
{/if}

<style>
	.dot {
		display: block;
		width: 10px;
		height: 10px;
		border-radius: 9999px;
		background-color: currentColor;
		color: #64748b; /* slate-500 */
		animation: bounce 0.9s ease-in-out infinite;
	}

	.delay-150 {
		animation-delay: 0.15s;
	}
	.delay-300 {
		animation-delay: 0.30s;
	}

	@keyframes bounce {
		0%, 100% { transform: translateY(0);    opacity: 0.4; }
		50%       { transform: translateY(-10px); opacity: 1;   }
	}
</style>
