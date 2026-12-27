"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export interface GoldCoreCanvasProps {
	readonly className?: string;
}

export function GoldCoreCanvas({ className = "" }: GoldCoreCanvasProps) {
	const containerRef = useRef<HTMLDivElement>(null);
	const [fallback, setFallback] = useState(false);

	useEffect(() => {
		const container = containerRef.current;
		if (!container || typeof window === "undefined") return;

		const reducedMotion = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;

		let renderer: THREE.WebGLRenderer;
		try {
			renderer = new THREE.WebGLRenderer({
				antialias: true,
				alpha: true,
				powerPreference: "high-performance",
			});
		} catch {
			setFallback(true);
			return;
		}

		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		renderer.setPixelRatio(dpr);
		renderer.setClearColor(0x000000, 0);

		const rect = container.getBoundingClientRect();
		const w = Math.max(1, rect.width);
		const h = Math.max(1, rect.height);
		renderer.setSize(w, h);
		renderer.domElement.style.display = "block";
		renderer.domElement.style.width = "100%";
		renderer.domElement.style.height = "100%";
		renderer.domElement.setAttribute("aria-hidden", "true");
		container.appendChild(renderer.domElement);

		const scene = new THREE.Scene();
		const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 40);
		camera.position.set(0, 0, 5.4);

		// Warm studio 3-point lighting for brushed gold highlights
		const ambient = new THREE.AmbientLight("#fff4d6", 0.55);
		scene.add(ambient);

		const keyLight = new THREE.DirectionalLight("#ffe29a", 2.4);
		keyLight.position.set(3.5, 4.2, 4.8);
		scene.add(keyLight);

		const rimLight = new THREE.DirectionalLight("#d4af37", 1.5);
		rimLight.position.set(-4.2, -2.8, -2.5);
		scene.add(rimLight);

		const group = new THREE.Group();
		scene.add(group);

		// 1. Matte obsidian faceted inner solid
		const coreGeo = new THREE.IcosahedronGeometry(1.12, 0);
		const coreMat = new THREE.MeshStandardMaterial({
			color: "#15151a",
			metalness: 0.78,
			roughness: 0.34,
			flatShading: true,
		});
		const coreMesh = new THREE.Mesh(coreGeo, coreMat);
		group.add(coreMesh);

		// 2. Crisp brushed-gold faceted wireframe cage hugging the core
		const wireGeo = new THREE.EdgesGeometry(coreGeo);
		const wireMat = new THREE.LineBasicMaterial({
			color: "#e7cb74",
			transparent: true,
			opacity: 0.85,
		});
		const wireLines = new THREE.LineSegments(wireGeo, wireMat);
		wireLines.scale.setScalar(1.018);
		group.add(wireLines);

		// 3. Sculpted brushed-gold orbital ring
		const ringGeo = new THREE.TorusGeometry(1.58, 0.022, 16, 96);
		const ringMat = new THREE.MeshStandardMaterial({
			color: "#d4af37",
			metalness: 0.92,
			roughness: 0.22,
		});
		const ringMesh = new THREE.Mesh(ringGeo, ringMat);
		ringMesh.rotation.x = Math.PI / 2.6;
		ringMesh.rotation.y = 0.35;
		group.add(ringMesh);

		// 4. Subtle floating gold sparks around the sculpture
		const sparkCount = 28;
		const sparkPos = new Float32Array(sparkCount * 3);
		for (let i = 0; i < sparkCount; i++) {
			const radius = 1.65 + Math.random() * 0.65;
			const theta = Math.random() * Math.PI * 2;
			const phi = Math.acos(2 * Math.random() - 1);
			sparkPos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
			sparkPos[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
			sparkPos[i * 3 + 2] = radius * Math.cos(phi);
		}
		const sparkGeo = new THREE.BufferGeometry();
		sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
		const sparkMat = new THREE.PointsMaterial({
			color: "#e7cb74",
			size: 0.045,
			transparent: true,
			opacity: 0.72,
		});
		const sparks = new THREE.Points(sparkGeo, sparkMat);
		group.add(sparks);

		// Drag-to-spin with silky inertia
		let dragging = false;
		let lastX = 0;
		let lastY = 0;
		let rotX = 0.35;
		let rotY = 0.55;
		let velX = 0;
		let velY = 0.008;
		let rafId = 0;
		let paused = false;
		let slowFrames = 0;
		let lastTs = performance.now();

		function renderScene() {
			group.rotation.x = rotX;
			group.rotation.y = rotY;
			ringMesh.rotation.z += 0.004;
			sparks.rotation.y -= 0.0025;
			renderer.render(scene, camera);
		}

		function onPointerDown(e: PointerEvent) {
			dragging = true;
			lastX = e.clientX;
			lastY = e.clientY;
			container?.setPointerCapture(e.pointerId);
		}

		function onPointerMove(e: PointerEvent) {
			if (!dragging) return;
			const dx = e.clientX - lastX;
			const dy = e.clientY - lastY;
			lastX = e.clientX;
			lastY = e.clientY;
			rotY += dx * 0.012;
			rotX += dy * 0.012;
			velY = dx * 0.009;
			velX = dy * 0.009;
			if (reducedMotion) renderScene();
		}

		function onPointerUp() {
			dragging = false;
		}

		function onResize() {
			if (!container) return;
			const r = container.getBoundingClientRect();
			const nw = Math.max(1, r.width);
			const nh = Math.max(1, r.height);
			camera.aspect = nw / nh;
			camera.updateProjectionMatrix();
			renderer.setSize(nw, nh);
			if (reducedMotion) renderScene();
		}

		function onVisibility() {
			paused = document.hidden;
			if (!paused && !reducedMotion && !rafId) {
				lastTs = performance.now();
				rafId = window.requestAnimationFrame(tick);
			}
		}

		function onContextLost(e: Event) {
			e.preventDefault();
			window.cancelAnimationFrame(rafId);
			rafId = 0;
			setFallback(true);
		}

		function tick(now: number) {
			if (paused) {
				rafId = 0;
				return;
			}
			const rawDelta = now - lastTs;
			lastTs = now;

			if (rawDelta > 45 && !document.hidden) {
				slowFrames += 1;
				if (slowFrames > 90) {
					setFallback(true);
					rafId = 0;
					return;
				}
			} else if (slowFrames > 0) {
				slowFrames -= 1;
			}

			if (!dragging) {
				rotY += velY;
				rotX += velX;
				velX *= 0.94;
				velY = velY * 0.95 + 0.006 * 0.05;
			}

			renderScene();
			rafId = window.requestAnimationFrame(tick);
		}

		container.addEventListener("pointerdown", onPointerDown);
		container.addEventListener("pointermove", onPointerMove);
		container.addEventListener("pointerup", onPointerUp);
		container.addEventListener("pointercancel", onPointerUp);
		window.addEventListener("resize", onResize);
		document.addEventListener("visibilitychange", onVisibility);
		renderer.domElement.addEventListener("webglcontextlost", onContextLost);

		renderScene();
		if (!reducedMotion) {
			rafId = window.requestAnimationFrame(tick);
		}

		return () => {
			window.cancelAnimationFrame(rafId);
			container.removeEventListener("pointerdown", onPointerDown);
			container.removeEventListener("pointermove", onPointerMove);
			container.removeEventListener("pointerup", onPointerUp);
			container.removeEventListener("pointercancel", onPointerUp);
			window.removeEventListener("resize", onResize);
			document.removeEventListener("visibilitychange", onVisibility);
			renderer.domElement.removeEventListener(
				"webglcontextlost",
				onContextLost,
			);

			coreGeo.dispose();
			coreMat.dispose();
			wireGeo.dispose();
			wireMat.dispose();
			ringGeo.dispose();
			ringMat.dispose();
			sparkGeo.dispose();
			sparkMat.dispose();
			renderer.dispose();
			if (renderer.domElement.parentNode === container) {
				container.removeChild(renderer.domElement);
			}
		};
	}, []);

	if (fallback) {
		return (
			<div
				className={`flex items-center justify-center ${className}`}
				aria-hidden="true"
			>
				<svg viewBox="0 0 140 140" className="size-36" aria-hidden="true">
					<polygon
						points="70,14 120,44 120,96 70,126 20,96 20,44"
						fill="none"
						stroke="var(--gold)"
						strokeWidth="1.25"
						strokeOpacity="0.8"
					/>
					<ellipse
						cx="70"
						cy="70"
						rx="60"
						ry="20"
						transform="rotate(-18 70 70)"
						fill="none"
						stroke="var(--gold-soft)"
						strokeWidth="1"
						strokeOpacity="0.45"
					/>
				</svg>
			</div>
		);
	}

	return (
		<div className={`group relative select-none ${className}`}>
			<div
				ref={containerRef}
				className="h-full w-full cursor-grab active:cursor-grabbing"
				role="img"
				aria-label="Interactive 3D obsidian and brushed-gold sculpture. Drag to rotate."
			/>
			<span className="pointer-events-none absolute right-0 bottom-0 left-0 text-center font-mono text-[11px] text-[var(--ink-muted)] opacity-60 transition-opacity group-hover:opacity-100">
				drag to spin
			</span>
		</div>
	);
}
