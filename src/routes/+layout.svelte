<script lang="ts">
	import './layout.css';
	import Navbar from '$lib/components/Navbar.svelte';
	let { children } = $props();
</script>

<div class="min-h-screen bg-slate-50 dark:bg-slate-950 relative">
	<Navbar />
	<!-- Adding top padding to avoid content hiding behind the fixed navbar -->
	<div class="pt-16 h-full">
		{@render children()}
	</div>
</div>
