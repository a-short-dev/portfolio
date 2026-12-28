"use client";

import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import {
	ArrowUpRight,
	Compass,
	FileText,
	Mail,
	MessageSquareText,
	Snowflake,
	X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export interface FloatingNavProps {
	readonly snowOn: boolean;
	readonly onToggleSnow: () => void;
	readonly onOpenContact: () => void;
	readonly onOpenAssistant: () => void;
}

const NAV_ITEMS = [
	{ id: "intro", num: "01", label: "Intro" },
	{ id: "experience", num: "02", label: "Experience" },
	{ id: "systems", num: "03", label: "Projects" },
	{ id: "stack", num: "04", label: "Stack" },
] as const;

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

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
	onOpenContact,
	onOpenAssistant,
}: FloatingNavProps) {
	const [activeId, setActiveId] = useState<string>("intro");
	const [lagosTime, setLagosTime] = useState<string>("");
	const [menuOpen, setMenuOpen] = useState(false);
	const fabRef = useRef<HTMLButtonElement | null>(null);
	const menuRef = useRef<HTMLDivElement | null>(null);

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

	// Close Smart FAB menu on outside click, Esc, or toggle via Cmd/Ctrl+K
	useEffect(() => {
		function onKeyDown(e: KeyboardEvent) {
			if (e.key === "Escape" && menuOpen) {
				setMenuOpen(false);
				fabRef.current?.focus();
			} else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
				e.preventDefault();
				setMenuOpen((prev) => !prev);
			}
		}

		function onPointerDown(e: MouseEvent) {
			if (!menuOpen) return;
			const target = e.target as Node;
			if (
				menuRef.current &&
				!menuRef.current.contains(target) &&
				fabRef.current &&
				!fabRef.current.contains(target)
			) {
				setMenuOpen(false);
			}
		}

		window.addEventListener("keydown", onKeyDown);
		window.addEventListener("mousedown", onPointerDown);
		return () => {
			window.removeEventListener("keydown", onKeyDown);
			window.removeEventListener("mousedown", onPointerDown);
		};
	}, [menuOpen]);

	const activeItem =
		NAV_ITEMS.find((item) => item.id === activeId) ?? NAV_ITEMS[0];

	return (
		<>
			{/* Live Scroll-Progress Gold Hairline at Viewport Top */}
			<motion.div
				aria-hidden="true"
				style={{ scaleX: progressScale }}
				className="no-print fixed top-0 right-0 left-0 z-50 h-[2px] origin-left bg-[var(--gold)]"
			/>

			{/* Architectural Split-Edge Top Masthead */}
			<header className="no-print relative z-40 mx-auto max-w-[58rem] px-6 pt-6 sm:px-12 md:px-16">
				<div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
					<a
						href="#intro"
						className="group inline-flex min-h-10 min-w-0 items-center gap-3 text-left"
					>
						<span className="flex size-8 shrink-0 items-center justify-center rounded-[8px] border border-[var(--gold-ring)] bg-[var(--surface)] font-mono text-xs font-semibold text-[var(--gold-soft)] transition-colors group-hover:border-[var(--gold)]">
							OA
						</span>
						<span className="min-w-0 leading-tight">
							<span className="block truncate text-sm font-semibold tracking-tight text-[var(--ink)]">
								<span className="sm:hidden">Oluwaleke</span>
								<span className="hidden sm:inline">Oluwaleke Abiodun</span>
							</span>
							<span className="block whitespace-nowrap font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
								Lagos{lagosTime ? ` · ${lagosTime}` : ""}
							</span>
						</span>
					</a>

					<div className="flex shrink-0 items-center gap-2 sm:gap-3">
						{/* Always-accessible Invoices quick link on both mobile & desktop */}
						<Link
							href="/invoices"
							className="inline-flex min-h-9 items-center gap-1.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--gold-ring)] hover:text-[var(--gold-soft)]"
						>
							<FileText
								className="size-3.5 text-[var(--gold-soft)]"
								aria-hidden="true"
							/>
							<span>Invoices</span>
						</Link>

						<button
							type="button"
							onClick={onOpenContact}
							className="atelier-press inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-[8px] border border-[var(--gold-ring)] bg-[var(--gold-tint)] px-3 text-xs font-medium text-[var(--gold-soft)] transition-colors hover:border-[var(--gold)] hover:text-[var(--ink)] sm:px-3.5"
						>
							<span>Contact</span>
							<ArrowUpRight className="size-3.5" aria-hidden="true" />
						</button>
					</div>
				</div>
			</header>

			{/* Smart Atelier Command FAB + Inner Submenu (Thumb-First Bottom Right) */}
			<div className="no-print fixed right-4 bottom-5 z-40 flex flex-col items-end gap-2.5 sm:right-6 sm:bottom-6">
				<AnimatePresence>
					{menuOpen ? (
						<motion.div
							ref={menuRef}
							key="smart-fab-submenu"
							initial={{ opacity: 0, y: 10, scale: 0.96 }}
							animate={{ opacity: 1, y: 0, scale: 1 }}
							exit={{ opacity: 0, y: 8, scale: 0.96 }}
							transition={{ duration: 0.2, ease: EASE_OUT }}
							role="menu"
							aria-label="Quick navigation and tools"
							className="w-[272px] overflow-hidden rounded-[14px] border border-[var(--border-strong)] bg-[var(--surface)]/96 p-3 shadow-[0_22px_60px_rgba(0,0,0,0.72)] backdrop-blur-xl"
						>
							{/* Submenu 1: Navigate Sections */}
							<div className="mb-3">
								<div className="mb-2 flex items-center justify-between px-1">
									<span className="text-[11px] font-medium text-[var(--ink-muted)]">
										Navigate
									</span>
									<span className="hidden font-mono text-[10px] text-[var(--ink-muted)]/70 sm:inline">
										⌘K
									</span>
								</div>
								<div className="grid grid-cols-2 gap-1.5">
									{NAV_ITEMS.map((item) => {
										const active = activeId === item.id;
										return (
											<a
												key={item.id}
												href={`#${item.id}`}
												role="menuitem"
												onClick={() => setMenuOpen(false)}
												className={`flex min-h-10 items-center gap-2 rounded-[9px] border px-2.5 text-xs font-medium transition-colors ${
													active
														? "border-[var(--gold-ring)] bg-[var(--gold-tint)] text-[var(--gold-soft)]"
														: "border-[var(--border-subtle)] bg-[var(--bg)]/80 text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
												}`}
											>
												<span className="font-mono text-[10px] tabular-nums opacity-75">
													{item.num}
												</span>
												<span>{item.label}</span>
											</a>
										);
									})}
								</div>
							</div>

							{/* Submenu 2: Tools & Quick Actions */}
							<div className="space-y-1 border-t border-[var(--border-subtle)] pt-2.5">
								<Link
									href="/invoices"
									role="menuitem"
									onClick={() => setMenuOpen(false)}
									className="flex min-h-10 w-full items-center justify-between gap-2 rounded-[9px] bg-[var(--gold-tint)] px-3 text-xs font-medium text-[var(--gold-soft)] transition-colors hover:bg-[var(--gold)] hover:text-[var(--gold-fg)]"
								>
									<span className="inline-flex items-center gap-2">
										<FileText className="size-3.5" aria-hidden="true" />
										<span>Free Invoice Maker</span>
									</span>
									<ArrowUpRight className="size-3.5" aria-hidden="true" />
								</Link>

								<button
									type="button"
									role="menuitem"
									onClick={() => {
										setMenuOpen(false);
										onOpenAssistant();
									}}
									className="flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-[9px] px-3 text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[var(--bg)]"
								>
									<span className="inline-flex items-center gap-2">
										<MessageSquareText
											className="size-3.5 text-[var(--gold-soft)]"
											aria-hidden="true"
										/>
										<span>Ask AI Briefing</span>
									</span>
									<ArrowUpRight
										className="size-3.5 text-[var(--ink-muted)]"
										aria-hidden="true"
									/>
								</button>

								<button
									type="button"
									role="menuitem"
									onClick={() => {
										setMenuOpen(false);
										onOpenContact();
									}}
									className="flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-[9px] px-3 text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[var(--bg)]"
								>
									<span className="inline-flex items-center gap-2">
										<Mail
											className="size-3.5 text-[var(--gold-soft)]"
											aria-hidden="true"
										/>
										<span>Contact / Hire</span>
									</span>
									<ArrowUpRight
										className="size-3.5 text-[var(--ink-muted)]"
										aria-hidden="true"
									/>
								</button>

								<button
									type="button"
									role="menuitem"
									onClick={onToggleSnow}
									className="flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-[9px] px-3 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg)] hover:text-[var(--ink)]"
								>
									<span className="inline-flex items-center gap-2">
										<Snowflake className="size-3.5" aria-hidden="true" />
										<span>Winter snow</span>
									</span>
									<span
										className={`font-mono text-[11px] ${
											snowOn
												? "text-[var(--gold-soft)]"
												: "text-[var(--ink-muted)]"
										}`}
									>
										{snowOn ? "On" : "Off"}
									</span>
								</button>
							</div>
						</motion.div>
					) : null}
				</AnimatePresence>

				{/* Sculpted Smart FAB Trigger */}
				<button
					ref={fabRef}
					type="button"
					onClick={() => setMenuOpen((prev) => !prev)}
					aria-expanded={menuOpen}
					aria-haspopup="menu"
					aria-label={menuOpen ? "Close quick menu" : "Open quick menu"}
					className="atelier-press inline-flex min-h-12 cursor-pointer items-center gap-2.5 rounded-full border border-[var(--gold-ring)] bg-[var(--surface)]/95 px-4 text-xs font-medium text-[var(--ink)] shadow-[0_14px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl transition-colors hover:border-[var(--gold)]"
				>
					<span className="font-mono text-[11px] tabular-nums text-[var(--gold-soft)]">
						{activeItem.num}
					</span>
					<span>{menuOpen ? "Close" : "Menu"}</span>
					<span className="flex size-6 items-center justify-center rounded-full bg-[var(--gold)] text-[var(--gold-fg)]">
						{menuOpen ? (
							<X className="size-3.5" aria-hidden="true" />
						) : (
							<Compass className="size-3.5" aria-hidden="true" />
						)}
					</span>
				</button>
			</div>
		</>
	);
}
