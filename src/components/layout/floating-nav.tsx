"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import {
	ArrowUpRight,
	MessageSquareText,
	Snowflake,
	Volume2,
	VolumeX,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export interface FloatingNavProps {
	readonly snowOn: boolean;
	readonly onToggleSnow: () => void;
	readonly audioOn: boolean;
	readonly onToggleAudio: () => void;
	readonly onOpenContact: () => void;
	readonly onOpenAssistant: () => void;
}

const NAV_ITEMS = [
	{ id: "intro", num: "01", label: "Intro" },
	{ id: "experience", num: "02", label: "Experience" },
	{ id: "systems", num: "03", label: "Projects" },
	{ id: "stack", num: "04", label: "Stack" },
] as const;

function formatLagosTime(): string {
	return new Intl.DateTimeFormat("en-GB", {
		timeZone: "Africa/Lagos",
		hour: "2-digit",
		minute: "2-digit",
		hour12: false,
	}).format(new Date());
}

export function FloatingNav({
	snowOn,
	onToggleSnow,
	audioOn,
	onToggleAudio,
	onOpenContact,
	onOpenAssistant,
}: FloatingNavProps) {
	const [activeId, setActiveId] = useState<string>("intro");
	const [lagosTime, setLagosTime] = useState<string>("");
	const { scrollYProgress } = useScroll();
	const progressScale = useSpring(scrollYProgress, {
		stiffness: 240,
		damping: 32,
		restDelta: 0.001,
	});

	useEffect(() => {
		setLagosTime(formatLagosTime());
		const id = window.setInterval(() => setLagosTime(formatLagosTime()), 30000);
		return () => window.clearInterval(id);
	}, []);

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
		<>
			{/* Live Scroll-Progress Gold Hairline at Viewport Top */}
			<motion.div
				aria-hidden="true"
				style={{ scaleX: progressScale }}
				className="no-print fixed top-0 right-0 left-0 z-50 h-[2px] origin-left bg-[var(--gold)]"
			/>

			{/* Architectural Split-Edge Top Masthead (Zero Generic Pill Bar) */}
			<header className="no-print relative z-40 mx-auto max-w-[58rem] px-6 pt-6 sm:px-12 md:px-16">
				<div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
					<a
						href="#intro"
						className="group inline-flex min-h-10 items-center gap-3 text-left"
					>
						<span className="flex size-8 items-center justify-center rounded-[8px] border border-[var(--gold-ring)] bg-[var(--surface)] font-mono text-xs font-semibold text-[var(--gold-soft)] transition-colors group-hover:border-[var(--gold)]">
							OA
						</span>
						<span className="leading-tight">
							<span className="block text-sm font-semibold tracking-tight text-[var(--ink)]">
								Oluwaleke Abiodun
							</span>
							<span className="block font-mono text-[11px] text-[var(--ink-muted)]">
								Lagos, NG{lagosTime ? `  ${lagosTime} WAT` : ""}
							</span>
						</span>
					</a>

					<div className="flex items-center gap-2 sm:gap-4">
						<Link
							href="/invoices"
							className="hidden min-h-9 items-center text-xs font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--gold-soft)] sm:inline-flex"
						>
							Free Invoice Maker
						</Link>

						<button
							type="button"
							onClick={onOpenContact}
							className="atelier-press inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-[8px] border border-[var(--gold-ring)] bg-[var(--gold-tint)] px-3.5 text-xs font-medium text-[var(--gold-soft)] transition-colors hover:border-[var(--gold)] hover:text-[var(--ink)]"
						>
							<span>Contact</span>
							<ArrowUpRight className="size-3.5" aria-hidden="true" />
						</button>
					</div>
				</div>
			</header>

			{/* Floating Bottom Architectural Command Dock */}
			<nav
				aria-label="Section navigation"
				className="no-print pointer-events-none fixed right-0 bottom-5 left-0 z-40 flex justify-center px-3 sm:px-4"
			>
				<div className="pointer-events-auto flex max-w-full items-center gap-1 rounded-[14px] border border-[var(--border-strong)] bg-[var(--surface)]/92 px-2 py-1.5 shadow-[0_18px_48px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:gap-1.5 sm:px-2.5">
					{/* Numbered Section Scrubber */}
					<div className="flex items-center gap-0.5">
						{NAV_ITEMS.map((item) => {
							const active = activeId === item.id;
							return (
								<a
									key={item.id}
									href={`#${item.id}`}
									className={`relative inline-flex min-h-9 items-center gap-1.5 rounded-[10px] px-2.5 text-xs font-medium transition-colors sm:px-3 ${
										active
											? "text-[var(--gold-soft)]"
											: "text-[var(--ink-muted)] hover:text-[var(--ink)]"
									}`}
								>
									{active ? (
										<motion.span
											layoutId="dock-active-cell"
											transition={{
												type: "spring",
												stiffness: 460,
												damping: 35,
											}}
											className="absolute inset-0 -z-10 rounded-[10px] border border-[var(--gold-ring)] bg-[var(--gold-tint)]"
										/>
									) : null}
									<span className="hidden font-mono text-[10px] tabular-nums opacity-70 sm:inline">
										{item.num}
									</span>
									<span>{item.label}</span>
								</a>
							);
						})}
					</div>

					<span
						className="h-4 w-px bg-[var(--border-subtle)]"
						aria-hidden="true"
					/>

					{/* Quick AI Assistant Trigger */}
					<button
						type="button"
						onClick={onOpenAssistant}
						aria-label="Ask AI about Oluwaleke"
						title="Ask AI"
						className="atelier-press inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-[10px] px-2.5 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg)] hover:text-[var(--gold-soft)]"
					>
						<MessageSquareText className="size-3.5" aria-hidden="true" />
						<span className="hidden sm:inline">Ask AI</span>
					</button>

					{/* Snow & Audio Controls */}
					<button
						type="button"
						onClick={onToggleSnow}
						aria-pressed={snowOn}
						aria-label={snowOn ? "Turn snow off" : "Turn snow on"}
						title={snowOn ? "Snow: On" : "Snow: Off"}
						className={`atelier-press inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border transition-colors ${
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
						className={`atelier-press inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border transition-colors ${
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
				</div>
			</nav>
		</>
	);
}
