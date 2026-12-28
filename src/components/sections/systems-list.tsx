"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import {
	type ProjectCaseStudy,
	type ProjectDomain,
	Projects,
} from "@/data/projects";
import { tactileFoley } from "@/lib/audio/tactile-foley";

export interface SystemsListProps {
	readonly onSelectProject: (project: ProjectCaseStudy) => void;
}

type FilterKey = "all" | ProjectDomain;

const FILTERS: ReadonlyArray<{
	readonly id: FilterKey;
	readonly label: string;
}> = [
	{ id: "all", label: "All" },
	{ id: "web", label: "Web & Apps" },
	{ id: "systems", label: "Backend & Infra" },
];

export function SystemsList({ onSelectProject }: SystemsListProps) {
	const [filter, setFilter] = useState<FilterKey>("all");

	const visible =
		filter === "all"
			? Projects
			: Projects.filter((project) => project.domain === filter);

	function handleFilter(next: FilterKey) {
		if (next === filter) return;
		tactileFoley.playSwitchClick();
		setFilter(next);
	}

	return (
		<section id="systems" className="py-10 sm:py-14">
			{/* Section Header + Inline Sliding Gold Filter Pills */}
			<div className="mb-6 flex flex-wrap items-center justify-between gap-4">
				<div className="flex items-baseline gap-3">
					<h2 className="text-base font-semibold tracking-tight text-[var(--ink)]">
						Selected Projects
					</h2>
					<span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
						{String(visible.length).padStart(2, "0")}
					</span>
				</div>

				<div
					role="tablist"
					aria-label="Filter projects"
					className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] p-1"
				>
					{FILTERS.map((item) => {
						const active = filter === item.id;
						return (
							<button
								key={item.id}
								type="button"
								role="tab"
								aria-selected={active}
								onClick={() => handleFilter(item.id)}
								className={`relative min-h-8 cursor-pointer rounded-full px-3 text-xs font-medium transition-colors ${
									active
										? "text-[var(--gold-fg)]"
										: "text-[var(--ink-muted)] hover:text-[var(--ink)]"
								}`}
							>
								{active ? (
									<motion.span
										layoutId="systems-filter-pill"
										transition={{ type: "spring", stiffness: 460, damping: 34 }}
										className="absolute inset-0 rounded-full bg-[var(--gold)]"
									/>
								) : null}
								<span className="relative z-10">{item.label}</span>
							</button>
						);
					})}
				</div>
			</div>

			{/* Numbered Full-Width Clickable Rows — Zero Truncation, Clean Hover Lift */}
			<div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
				{visible.map((project, idx) => (
					<button
						key={project.slug}
						type="button"
						onClick={() => onSelectProject(project)}
						className="group/row flex w-full cursor-pointer items-center justify-between gap-4 px-2 py-4 text-left transition-colors hover:bg-[var(--surface)]/80 focus-visible:bg-[var(--surface)]/80 sm:px-3"
					>
						<div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
							<span className="hidden w-5 shrink-0 font-mono text-xs tabular-nums text-[var(--ink-muted)]/70 sm:inline">
								{String(idx + 1).padStart(2, "0")}
							</span>

							<div className="system-row-thumb relative h-10 w-14 shrink-0 overflow-hidden rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface)] sm:h-11 sm:w-16">
								{project.img ? (
									<Image
										src={project.img}
										alt={project.title}
										fill
										sizes="64px"
										className="object-cover object-top"
									/>
								) : (
									<div className="flex h-full w-full items-center justify-center font-mono text-xs font-medium text-[var(--gold-soft)]">
										{project.monogram}
									</div>
								)}
							</div>

							<div className="min-w-0 space-y-0.5">
								<span className="system-row-title block text-[15.5px] font-medium leading-snug text-[var(--ink)]">
									{project.title}
								</span>
								<span className="block text-[13.5px] leading-relaxed text-[var(--ink-muted)]">
									{project.oneLiner}
								</span>
							</div>
						</div>

						<div className="flex shrink-0 items-center gap-3 pl-2">
							<span className="hidden font-mono text-xs tabular-nums text-[var(--ink-muted)] sm:inline">
								{project.year}
							</span>
							<ArrowUpRight
								className="size-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-200 group-hover/row:translate-x-0.5 group-hover/row:-translate-y-0.5 group-hover/row:text-[var(--gold-soft)]"
								aria-hidden="true"
							/>
						</div>
					</button>
				))}
			</div>
		</section>
	);
}
