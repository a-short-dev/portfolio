"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Snowflake, Volume2, VolumeX } from "lucide-react";
import { useEffect, useState } from "react";

export interface FloatingNavProps {
	readonly snowOn: boolean;
	readonly onToggleSnow: () => void;
	readonly audioOn: boolean;
	readonly onToggleAudio: () => void;
	readonly onOpenContact: () => void;
}

const NAV_ITEMS = [
	{ id: "intro", label: "intro" },
	{ id: "experience", label: "work" },
	{ id: "systems", label: "projects" },
	{ id: "stack", label: "stack" },
] as const;

export function FloatingNav({
	snowOn,
	onToggleSnow,
	audioOn,
	onToggleAudio,
	onOpenContact,
}: FloatingNavProps) {
	const [activeId, setActiveId] = useState<string>("intro");

	useEffect(() => {
		const els = NAV_ITEMS.map((item) =>
			document.getElementById(item.id),
		).filter((el): el is HTMLElement => el !== null);
		if (els.length === 0) return;

		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						setActiveId(entry.target.id);
					}
				}
			},
			{ rootMargin: "-22% 0px -58% 0px", threshold: 0.01 },
		);

		for (const el of els) observer.observe(el);
		return () => observer.disconnect();
	}, []);

	return (
		<header className="pointer-events-none fixed top-4 right-0 left-0 z-40 flex justify-center px-4">
			<nav
				aria-label="Primary navigation"
				className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-[var(--gold-ring)] bg-[var(--surface)]/82 px-2 py-1.5 shadow-[0_12px_40px_rgba(0,0,0,0.55)] backdrop-blur-xl sm:gap-2 sm:px-2.5"
			>
				{/* Brand Capsule Mark (homage to original a_short_dev gold pill) */}
				<a
					href="#intro"
					className="inline-flex min-h-9 items-center gap-2 rounded-full px-3 font-mono text-xs font-medium tracking-wide text-[var(--ink)] transition-colors hover:text-[var(--gold-soft)]"
				>
					<span
						className="inline-block size-2 rounded-full bg-[var(--gold)]"
						aria-hidden="true"
					/>
					<span>oluwaleke</span>
				</a>

				<span
					className="hidden h-4 w-px bg-[var(--border-subtle)] sm:inline-block"
					aria-hidden="true"
				/>

				{/* Center Section Pills */}
				<div className="hidden items-center gap-0.5 sm:flex">
					{NAV_ITEMS.map((item) => {
						const active = activeId === item.id;
						return (
							<a
								key={item.id}
								href={`#${item.id}`}
								className={`relative inline-flex min-h-9 items-center rounded-full px-3 text-xs transition-colors ${
									active
										? "font-medium text-[var(--gold-soft)]"
										: "text-[var(--ink-muted)] hover:text-[var(--ink)]"
								}`}
							>
								{active ? (
									<motion.span
										layoutId="floating-nav-pill"
										transition={{ type: "spring", stiffness: 450, damping: 34 }}
										className="absolute inset-0 -z-10 rounded-full border border-[var(--gold-ring)] bg-[var(--gold-tint)]"
									/>
								) : null}
								<span>{item.label}</span>
							</a>
						);
					})}
				</div>

				<span
					className="h-4 w-px bg-[var(--border-subtle)]"
					aria-hidden="true"
				/>

				{/* Seasonal Snow & Audio Controls */}
				<button
					type="button"
					onClick={onToggleSnow}
					aria-pressed={snowOn}
					aria-label={snowOn ? "Turn snow off" : "Turn snow on"}
					title={snowOn ? "Snow on" : "Snow off"}
					className={`atelier-press inline-flex size-9 cursor-pointer items-center justify-center rounded-full border transition-colors ${
						snowOn
							? "border-[var(--gold-ring)] bg-[var(--gold-tint)] text-[var(--gold-soft)]"
							: "border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]"
					}`}
				>
					<Snowflake className="size-3.5" aria-hidden="true" />
				</button>

				<button
					type="button"
					onClick={onToggleAudio}
					aria-pressed={audioOn}
					aria-label={audioOn ? "Mute sound" : "Enable sound"}
					title={audioOn ? "Sound on" : "Sound off"}
					className={`atelier-press inline-flex size-9 cursor-pointer items-center justify-center rounded-full border transition-colors ${
						audioOn
							? "border-[var(--gold-ring)] bg-[var(--gold-tint)] text-[var(--gold-soft)]"
							: "border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]"
					}`}
				>
					{audioOn ? (
						<Volume2 className="size-3.5" aria-hidden="true" />
					) : (
						<VolumeX className="size-3.5" aria-hidden="true" />
					)}
				</button>

				{/* Primary Contact Pill */}
				<button
					type="button"
					onClick={onOpenContact}
					className="atelier-press inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--gold)] px-3.5 text-xs font-semibold text-[var(--gold-fg)] transition-colors hover:bg-[var(--gold-soft)]"
				>
					<span>let&apos;s talk</span>
					<ArrowUpRight className="size-3.5" aria-hidden="true" />
				</button>
			</nav>
		</header>
	);
}
