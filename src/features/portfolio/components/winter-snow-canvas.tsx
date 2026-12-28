"use client";

import { useEffect, useRef } from "react";

export interface WinterSnowCanvasProps {
	readonly enabled: boolean;
}

interface Flake {
	x: number;
	y: number;
	radius: number;
	speedY: number;
	drift: number;
	phase: number;
	opacity: number;
	isGold: boolean;
	depth: number;
}

export function WinterSnowCanvas({ enabled }: WinterSnowCanvasProps) {
	const canvasRef = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		if (!enabled) return;
		const canvas = canvasRef.current;
		if (!canvas || typeof window === "undefined") return;

		const reduced = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;
		if (reduced) return;

		const ctx = canvas.getContext("2d");
		if (!ctx) return;

		let width = window.innerWidth;
		let height = window.innerHeight;
		const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

		function resize() {
			if (!canvas || !ctx) return;
			width = window.innerWidth;
			height = window.innerHeight;
			canvas.width = Math.floor(width * dpr);
			canvas.height = Math.floor(height * dpr);
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		}
		resize();

		const count = width < 640 ? 34 : 60;
		const flakes: Flake[] = Array.from({ length: count }, () => {
			const depth = Math.random(); // 0 = far, 1 = foreground bokeh
			return {
				x: Math.random() * width,
				y: Math.random() * height,
				radius: 0.8 + depth * 2.0,
				speedY: 0.14 + depth * 0.34,
				drift: 0.1 + Math.random() * 0.24,
				phase: Math.random() * Math.PI * 2,
				opacity: 0.12 + depth * 0.28,
				isGold: Math.random() < 0.24,
				depth,
			};
		});

		let rafId = 0;
		let paused = false;
		let t = 0;

		function draw() {
			if (!ctx || paused) return;
			t += 0.0045;
			ctx.clearRect(0, 0, width, height);

			for (const f of flakes) {
				f.y += f.speedY;
				f.x += Math.sin(t + f.phase) * f.drift;

				if (f.y > height + 8) {
					f.y = -8;
					f.x = Math.random() * width;
				}
				if (f.x > width + 8) f.x = -8;
				if (f.x < -8) f.x = width + 8;

				// Soft radial falloff for foreground bokeh flakes
				if (f.depth > 0.72) {
					const grad = ctx.createRadialGradient(
						f.x,
						f.y,
						0,
						f.x,
						f.y,
						f.radius * 2.2,
					);
					const rgb = f.isGold ? "231, 203, 116" : "244, 243, 239";
					grad.addColorStop(0, `rgba(${rgb}, ${f.opacity.toFixed(2)})`);
					grad.addColorStop(1, `rgba(${rgb}, 0)`);
					ctx.fillStyle = grad;
					ctx.beginPath();
					ctx.arc(f.x, f.y, f.radius * 2.2, 0, Math.PI * 2);
					ctx.fill();
				} else {
					ctx.fillStyle = f.isGold
						? `rgba(231, 203, 116, ${f.opacity.toFixed(2)})`
						: `rgba(244, 243, 239, ${f.opacity.toFixed(2)})`;
					ctx.beginPath();
					ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
					ctx.fill();
				}
			}

			rafId = window.requestAnimationFrame(draw);
		}

		function onVisibility() {
			paused = document.hidden;
			if (!paused && !rafId) {
				rafId = window.requestAnimationFrame(draw);
			} else if (paused && rafId) {
				window.cancelAnimationFrame(rafId);
				rafId = 0;
			}
		}

		window.addEventListener("resize", resize);
		document.addEventListener("visibilitychange", onVisibility);
		rafId = window.requestAnimationFrame(draw);

		return () => {
			window.cancelAnimationFrame(rafId);
			window.removeEventListener("resize", resize);
			document.removeEventListener("visibilitychange", onVisibility);
		};
	}, [enabled]);

	if (!enabled) return null;

	return (
		<div
			aria-hidden="true"
			className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-75"
		>
			<canvas ref={canvasRef} className="h-full w-full" />
		</div>
	);
}
