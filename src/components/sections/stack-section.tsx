"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import {
	type ProjectCaseStudy,
	Projects,
	STACK_AREAS,
	type StackAreaId,
} from "@/data/projects";
import { tactileFoley } from "@/lib/audio/tactile-foley";

export interface StackSectionProps {
	readonly activeId: StackAreaId;
	readonly onChangeActive: (id: StackAreaId) => void;
	readonly onSelectProject: (project: ProjectCaseStudy) => void;
}

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function StackSection({
	activeId,
	onChangeActive,
	onSelectProject,
}: StackSectionProps) {
	const active =
		STACK_AREAS.find((area) => area.id === activeId) ?? STACK_AREAS[0];

	const linkedProjects = active.proofSlugs
		.map((slug) => Projects.find((p) => p.slug === slug))
		.filter((p): p is ProjectCaseStudy => p !== undefined);

	function handleSelect(id: StackAreaId) {
		if (id === activeId) return;
		tactileFoley.playSwitchClick();
		onChangeActive(id);
	}

	return (
		<section id="stack" className="py-10 sm:py-14">
			<div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
				<h2 className="text-base font-semibold tracking-tight text-[var(--ink)]">
					Technical Stack
				</h2>
				<span className="text-xs text-[var(--ink-muted)]">
					Backend strength with full-stack, WordPress &amp; AI automation
					delivery.
				</span>
			</div>

			{/* Architectural Split Capabilities Matrix */}
			<div className="grid overflow-hidden rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface)]/85 md:grid-cols-12">
				{/* Left Vertical Numbered Index Rail */}
				<div
					role="tablist"
					aria-label="Engineering focus areas"
					className="no-scrollbar flex flex-row gap-1 overflow-x-auto border-b border-[var(--border-subtle)] p-2 md:col-span-4 md:flex-col md:border-r md:border-b-0 md:p-2.5"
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
								className={`relative flex min-h-11 shrink-0 cursor-pointer items-center justify-between gap-2 rounded-[10px] px-3 py-2.5 text-left text-xs font-medium transition-colors md:w-full ${
									isActive
										? "text-[var(--gold-soft)]"
										: "text-[var(--ink-muted)] hover:text-[var(--ink)]"
								}`}
							>
								{isActive ? (
									<motion.span
										layoutId="stack-matrix-rail"
										transition={{ type: "spring", stiffness: 460, damping: 35 }}
										className="absolute inset-0 rounded-[10px] border border-[var(--gold-ring)] bg-[var(--gold-tint)]"
									/>
								) : null}

								<span className="relative z-10 flex items-center gap-2.5">
									<span className="font-mono text-[11px] tabular-nums opacity-70">
										{area.index}
									</span>
									<span>{area.label}</span>
								</span>

								<ArrowRight
									className={`relative z-10 hidden size-3.5 transition-opacity md:inline ${
										isActive ? "opacity-100" : "opacity-0"
									}`}
									aria-hidden="true"
								/>
							</button>
						);
					})}
				</div>

				{/* Right Capability Stage */}
				<div className="p-5 sm:p-7 md:col-span-8">
					<AnimatePresence mode="wait">
						<motion.div
							key={active.id}
							initial={{ opacity: 0, y: 8 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -6 }}
							transition={{ duration: 0.22, ease: EASE_OUT }}
							className="flex h-full flex-col justify-between gap-6"
						>
							<div className="space-y-5">
								<div className="flex items-baseline justify-between gap-3">
									<h3 className="text-lg font-semibold tracking-tight text-[var(--ink)]">
										{active.label}
									</h3>
									<span className="font-mono text-xs tabular-nums text-[var(--gold-soft)]">
										{active.index} / 05
									</span>
								</div>

								<p className="max-w-[58ch] text-[15px] leading-[1.7] text-[var(--ink-muted)]">
									{active.summary}
								</p>

								{/* Structured 2-Column Tool Grid */}
								<div className="grid grid-cols-2 gap-px overflow-hidden rounded-[10px] bg-[var(--border-subtle)] sm:grid-cols-2">
									{active.tools.map((tool, index) => (
										<div
											key={tool}
											className="flex items-center justify-between gap-2 bg-[var(--bg)] px-3.5 py-2.5 transition-colors hover:bg-[var(--surface-raised)]"
										>
											<span className="font-mono text-xs text-[var(--ink)]">
												{tool}
											</span>
											<span className="font-mono text-[10px] tabular-nums text-[var(--ink-muted)]/60">
												{String(index + 1).padStart(2, "0")}
											</span>
										</div>
									))}
								</div>
							</div>

							{/* Interactive Proof Links — Opens Project Dossier Directly */}
							<div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
								<span className="text-xs text-[var(--ink-muted)]">
									Applied in production
								</span>
								<div className="flex flex-wrap items-center gap-2">
									{linkedProjects.map((project) => (
										<button
											key={project.slug}
											type="button"
											onClick={() => onSelectProject(project)}
											className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-full bg-[var(--bg)] px-3 font-mono text-xs text-[var(--gold-soft)] transition-colors hover:bg-[var(--gold-tint)] hover:text-[var(--ink)]"
										>
											<span>{project.shortTitle}</span>
											<ArrowUpRight className="size-3" aria-hidden="true" />
										</button>
									))}
								</div>
							</div>
						</motion.div>
					</AnimatePresence>
				</div>
			</div>
		</section>
	);
}
