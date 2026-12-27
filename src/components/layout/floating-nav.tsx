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
	{ id: "intro", label: "Intro" },
	{ id: "experience", label: "Experience" },
	{ id: "systems", label: "Projects" },
	{ id: "stack", label: "Stack" },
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
		<header className="pointer-events-none fixed top-4 right-0 left-0 z-40 flex justify-center px-3 sm:px-4">
			<nav
				aria-label="Primary navigation"
				className="pointer-events-auto flex max-w-full items-center gap-1 rounded-full border border-[var(--gold-ring)] bg-[var(--surface)]/85 px-2 py-1.5 shadow-[0_12px_40px_rgba(0,0,0,0.55)] backdrop-blur-xl sm:gap-2 sm:px-2.5"
			>
				{/* Brand Mark */}
				<a
					href="#intro"
					className="inline-flex min-h-9 items-center gap-2 rounded-full px-2.5 font-mono text-xs font-medium tracking-wide text-[var(--ink)] transition-colors hover:text-[var(--gold-soft)] sm:px-3"
				>
					<span
						className="inline-block size-2 shrink-0 rounded-full bg-[var(--gold)]"
						aria-hidden="true"
					/>
					<span>Oluwaleke</span>
				</a>

				<span
					className="hidden h-4 w-px bg-[var(--border-subtle)] sm:inline-block"
					aria-hidden="true"
				/>

				{/* Section Links */}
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

				{/* Snow & Sound Controls */}
				<button
					type="button"
					onClick={onToggleSnow}
					aria-pressed={snowOn}
					aria-label={snowOn ? "Turn snow off" : "Turn snow on"}
					title={snowOn ? "Snow: On" : "Snow: Off"}
					className={`atelier-press inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors ${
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
					title={audioOn ? "Sound: On" : "Sound: Off"}
					className={`atelier-press inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors ${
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
					className="atelier-press inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--gold)] px-3.5 text-xs font-semibold text-[var(--gold-fg)] transition-colors hover:bg-[var(--gold-soft)]"
				>
					<span>Contact</span>
					<ArrowUpRight className="size-3.5" aria-hidden="true" />
				</button>
			</nav>
		</header>
	);
}
