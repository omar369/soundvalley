<script lang="ts">
	import { onMount } from 'svelte';
	import * as THREE from 'three';

	let canvas: HTMLCanvasElement;

	onMount(() => {
		const scene = new THREE.Scene();
		
		// Camara, ajustada para que las ondas abarquen la pantalla
		const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
		camera.position.z = 8;
		camera.position.y = -1.5; // Bajamos la cámara para subir las ondas
		camera.lookAt(0, -1.5, 0);

		// Renderizador con fondo transparente (alpha true)
		const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
		renderer.setSize(window.innerWidth, window.innerHeight);
		renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // optimización mobil

		// Crear los hilos
		const linesCount = 12;
		const pointsCount = 100;
		const lines: THREE.Line[] = [];

		const material = new THREE.LineBasicMaterial({
			color: 0x0f172a, // slate-900 (oscuro azulado)
			transparent: true,
			opacity: 0.2, // sútil como en el diseño
			linewidth: 1
		});

		// Material para modo oscuro si se requiere usar clases o matchMedia
		const isDarkMode = document.documentElement.classList.contains('dark');
		if(isDarkMode) material.color.setHex(0xf8fafc); // slate-50 pálido

		for (let i = 0; i < linesCount; i++) {
			const geometry = new THREE.BufferGeometry();
			const positions = new Float32Array(pointsCount * 3);
			geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
			
			const line = new THREE.Line(geometry, material);
			// Espaciamos y rotamos ligeramente para dar efecto perspectiva/hilos
			line.position.z = (i - linesCount / 2) * 0.4;
			line.position.y = (i - linesCount / 2) * -0.1;
			scene.add(line);
			lines.push(line);
		}

		let time = 0;
		let animationFrameId: number;

		function animate() {
			animationFrameId = requestAnimationFrame(animate);
			time += 0.02; // velocidad de la onda

			lines.forEach((line, index) => {
				const positions = line.geometry.attributes.position.array as Float32Array;
				for (let j = 0; j < pointsCount; j++) {
					// X va de -15 a 15 (suficiente para cubrir la pantalla)
					const x = (j / (pointsCount - 1)) * 30 - 15;
					
					// Ecuación de onda combinada
					const wave1 = Math.sin(x * 0.4 + time + index * 0.1);
					const wave2 = Math.sin(x * 0.2 - time * 0.8 + index * 0.05);
					
					// Frecuencias para que se parezca a hilos vibrando
					const y = (wave1 + wave2) * 1.2;
					
					positions[j * 3] = x;
					positions[j * 3 + 1] = y;
					positions[j * 3 + 2] = 0; 
				}
				line.geometry.attributes.position.needsUpdate = true;
			});

			renderer.render(scene, camera);
		}

		animate();

		const handleResize = () => {
			camera.aspect = window.innerWidth / window.innerHeight;
			camera.updateProjectionMatrix();
			renderer.setSize(window.innerWidth, window.innerHeight);
		};

		window.addEventListener('resize', handleResize);

		return () => {
			window.removeEventListener('resize', handleResize);
			cancelAnimationFrame(animationFrameId);
			lines.forEach(line => line.geometry.dispose());
			material.dispose();
			renderer.dispose();
			scene.clear();
		};
	});
</script>

<canvas 
	bind:this={canvas} 
	class="absolute left-0 top-0 z-0 h-full w-full pointer-events-none opacity-60 mix-blend-multiply dark:mix-blend-screen"
></canvas>
