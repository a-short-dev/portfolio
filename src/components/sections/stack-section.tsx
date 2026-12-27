"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { STACK_AREAS } from "@/data/projects";
import { tactileFoley } from "@/lib/audio/tactile-foley";

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function StackSection() {
	const [activeId, setActiveId] = useState<
		"backend" | "data" | "frontend" | "infra"
	>("backend");

	const active =
		STACK_AREAS.find((area) => area.id === activeId) ?? STACK_AREAS[0];

	function handleSelect(id: "backend" | "data" | "frontend" | "infra") {
		if (id === activeId) return;
		tactileFoley.playSwitchClick();
		setActiveId(id);
	}

	return (
		<section id="stack" className="py-10 sm:py-14">
			<div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
				<h2 className="text-base font-semibold tracking-tight text-[var(--ink)]">
					Technical Stack
				</h2>
				<span className="text-xs text-[var(--ink-muted)]">
					Backend strength with full-stack delivery.
				</span>
			</div>

			{/* Silky Sliding Pill Tabs */}
			<div
				role="tablist"
				aria-label="Engineering focus areas"
				className="mb-5 flex flex-wrap gap-2"
			>
				{STACK_AREAS.map((area) => {
					const isActive = area.id === activeId;
					return (
						<button
							key={area.id}
							type="button"
							role="tab"
							aria-selected={isActive}
							onClick={() => handleSelect(area.id)}
							className={`relative min-h-10 cursor-pointer rounded-full border px-4 text-xs transition-colors ${
								isActive
									? "border-transparent font-medium text-[var(--gold-fg)]"
									: "border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
							}`}
						>
							{isActive ? (
								<motion.span
									layoutId="stack-active-pill"
									transition={{ type: "spring", stiffness: 450, damping: 33 }}
									className="absolute inset-0 rounded-full bg-[var(--gold)]"
								/>
							) : null}
							<span className="relative z-10">{area.label}</span>
						</button>
					);
				})}
			</div>

			{/* Clean Airy Detail Surface */}
			<div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface)]/80 p-5 sm:p-6">
				<AnimatePresence mode="wait">
					<motion.div
						key={active.id}
						initial={{ opacity: 0, y: 6 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0, y: -6 }}
						transition={{ duration: 0.2, ease: EASE_OUT }}
						className="space-y-4"
					>
						<p className="max-w-[60ch] text-[15px] leading-[1.7] text-[var(--ink)]/90">
							{active.summary}
						</p>

						<div className="flex flex-wrap gap-2">
							{active.tools.map((tool) => (
								<span
									key={tool}
									className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg)] px-3 py-1 font-mono text-xs text-[var(--ink-muted)]"
								>
									{tool}
								</span>
							))}
						</div>

						<p className="font-mono text-xs text-[var(--gold-soft)]">
							{active.proof}
						</p>
					</motion.div>
				</AnimatePresence>
			</div>
		</section>
	);
}
