<script lang="ts">
	import { onMount } from 'svelte';
	import * as THREE from 'three';

	let canvas: HTMLCanvasElement;
	let animationId: number;
	let container: HTMLDivElement;

	const images = [
		'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?q=80&w=600&auto=format&fit=crop',
		'https://images.unsplash.com/photo-1514649923863-ceaf75b770ab?q=80&w=600&auto=format&fit=crop',
		'https://images.unsplash.com/photo-1545127398-14699f92334b?q=80&w=600&auto=format&fit=crop',
		'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600&auto=format&fit=crop',
		'https://images.unsplash.com/photo-1614619478335-e11400e23b08?q=80&w=600&auto=format&fit=crop',
		'https://images.unsplash.com/photo-1598516067753-48b2614b73bd?q=80&w=600&auto=format&fit=crop',
		'https://images.unsplash.com/photo-1552084117-56a98a4145f9?q=80&w=600&auto=format&fit=crop',
		'https://images.unsplash.com/photo-1612222869049-d8ec83637a3c?q=80&w=600&auto=format&fit=crop',
		'https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?q=80&w=600&auto=format&fit=crop',
		'https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=600&auto=format&fit=crop'
	];

	onMount(() => {
		// Obtener dimensiones del contenedor del canvas
		const width = canvas.clientWidth;
		const height = canvas.clientHeight;

		const scene = new THREE.Scene();
		scene.fog = new THREE.Fog(0xf8fafc, 2, 10); // Ajustar distancias de fog

		const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 100);
		camera.position.z = 4; // Cámara más atrás para ver todo
		camera.position.y = 0;
		camera.position.x = 0;

		const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
		renderer.setPixelRatio(window.devicePixelRatio);
		renderer.setSize(width, height);

		const group = new THREE.Group();
		scene.add(group);

		const textureLoader = new THREE.TextureLoader();
		const meshes: THREE.Mesh[] = [];
		
		// Determinar escala según dispositivo
		const isMobile = window.innerWidth < 768; // Tailwind md breakpoint
		
		// Espaciado "virtual" para el scroll. No cambia la distancia física en pantalla, 
		// solo controla qué tan "largo" es el área de scroll virtual.
		const xSpacing = isMobile ? 5.0 : 10.0; 

		// Aumentar tamaño 25% respecto al anterior. 
		// Anterior desktop: 9.  Ahora: 11.25
		// Anterior mobile: 6.75. Ahora: 8.4375
		const scaleBaseX = isMobile ? 8.4375 : 11.25;
		const scaleBaseY = scaleBaseX * (3 / 4);

		images.forEach((url, i) => {
			textureLoader.load(url, (texture) => {
				texture.colorSpace = THREE.SRGBColorSpace;
				
				const geometry = new THREE.PlaneGeometry(scaleBaseX, scaleBaseY); 
				const material = new THREE.MeshBasicMaterial({ 
					map: texture,
					side: THREE.DoubleSide,
					transparent: true,
					opacity: 0.9 
				});
				const mesh = new THREE.Mesh(geometry, material);
				
				// Posición inicial (antes de aplicar offset por scroll)
				// El elemento 0 empieza en x=0, el 1 en x=3.5, etc.
				mesh.userData.baseX = i * xSpacing;
				
				// Agregamos un pequeño offset aleatorio en Y para no verse tan rígido
				mesh.userData.baseY = (Math.random() - 0.5) * 0.5;

				meshes.push(mesh);
				group.add(mesh);
			});
		});

		// INERCIA Y SCROLL CUSTOM
		let currentScroll = 0;
		let targetScroll = 0;
		let velocity = 0; // Restaurar a 0

		// Variables para Touch
		let isDragging = false;
		let startX = 0;
		let lastX = 0;

		const onWheel = (e: WheelEvent) => {			
			const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
			// Aún más lento según petición del usuario
			velocity += delta * 0.001; 
		};

		const onTouchStart = (e: TouchEvent) => {
			isDragging = true;
			startX = e.touches[0].clientX;
			lastX = startX;
			velocity = 0; 
		};

		const onTouchMove = (e: TouchEvent) => {
			if (!isDragging) return;
			const currentX = e.touches[0].clientX;
			const deltaX = lastX - currentX; 
			
			// Más lento el movimiento directo y la inercia
			targetScroll += deltaX * 0.025;
			velocity = deltaX * 0.025;
			
			lastX = currentX;
		};

		const onTouchEnd = () => {
			isDragging = false;
		};

		if (container) {
			container.addEventListener('wheel', onWheel, { passive: true });
			container.addEventListener('touchstart', onTouchStart, { passive: true });
			container.addEventListener('touchmove', onTouchMove, { passive: true });
			container.addEventListener('touchend', onTouchEnd, { passive: true });
		}

		const resize = () => {
			if (!canvas) return;
			const w = canvas.parentElement?.clientWidth || window.innerWidth;
			const h = canvas.parentElement?.clientHeight || window.innerHeight;
			camera.aspect = w / h;
			camera.updateProjectionMatrix();
			renderer.setSize(w, h);
		};
		window.addEventListener('resize', resize);

		const checkTheme = () => {
			if (document.documentElement.classList.contains('dark')) {
				scene.fog!.color.setHex(0x020617); // slate-950
			} else {
				scene.fog!.color.setHex(0xf8fafc); // slate-50
			}
		};

		const clock = new THREE.Clock();

		const animate = () => {
			animationId = requestAnimationFrame(animate);
			const time = clock.getElapsedTime();

			checkTheme();

			// Movimiento continuo automático (doble de lento que antes)
			targetScroll += 0.01;

			// Físicas de inercia (del usuario)
			targetScroll += velocity;
			velocity *= 0.95; // Fricción (0.95 es bastante suave e inercial)
			
			// Si la velocidad es ínfima, la matamos para dejar de calcular
			if (Math.abs(velocity) < 0.001) velocity = 0;

			// Lerp hacia el target (suavizado elástico)
			currentScroll += (targetScroll - currentScroll) * 0.1;

			// Distancia total de una vuelta completa al "carrusel infinito"
			const totalWidth = images.length * xSpacing;

			meshes.forEach((mesh, i) => {
				// Calculamos su posición base
				const baseX = mesh.userData.baseX;
				
				// Aplicamos el scroll global
				// Utilizamos el módulo (%) para que los elementos "den la vuelta" al llegar al final
				// Sumamos totalWidth antes para evitar módulos negativos en JS
				let viewX = (baseX - currentScroll) % totalWidth;
				if (viewX < -totalWidth / 2) viewX += totalWidth;
				if (viewX > totalWidth / 2) viewX -= totalWidth;
				
				// Constantes del Elipse 
				// Reducimos el radioX y el radioZ para acercar FÍSICAMENTE los objetos en el espacio
				const radiusX = isMobile ? 15 : 22; 
				const radiusZ = isMobile ? 9 : 14;
				
				// Convertimos la posición a un ángulo (en radianes, 1 círculo completo = width total)
				const angle = (viewX / totalWidth) * Math.PI * 2; 

				// Posición en 3D formando una elipse
				mesh.position.x = Math.sin(angle) * radiusX;
				// Cuando angle es 0, Z = 0 (lo más cerca). 
				mesh.position.z = (Math.cos(angle) - 1) * radiusZ; 

				// Y base con pequeña flotación
				mesh.position.y = mesh.userData.baseY + Math.sin(time * 2 + i) * 0.05;

				// Rotación: miran perpendicular a la curvatura de la elipse
				mesh.rotation.y = -angle; 
				mesh.rotation.z = Math.sin(time * 1.5 + i) * 0.02; // idle sutil
			});

			renderer.render(scene, camera);
		};
		animate();

		return () => {
			if (container) {
				container.removeEventListener('wheel', onWheel);
				container.removeEventListener('touchstart', onTouchStart);
				container.removeEventListener('touchmove', onTouchMove);
				container.removeEventListener('touchend', onTouchEnd);
			}
			window.removeEventListener('resize', resize);
			cancelAnimationFrame(animationId);
			renderer.dispose();
		};
	});
</script>

<!-- El contenedor principal define el área visible del componente -->
<div 
	bind:this={container}
	class="relative w-full h-full overflow-hidden cursor-grab active:cursor-grabbing touch-none"
>
	<!-- Canvas 3D de fondo que muestra los elementos -->
	<canvas
		bind:this={canvas}
		class="absolute left-0 top-0 h-full w-full outline-none pointer-events-none"
	></canvas>
</div>

