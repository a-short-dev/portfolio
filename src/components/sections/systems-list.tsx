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
	{ id: "all", label: "all" },
	{ id: "web", label: "web & saas" },
	{ id: "systems", label: "systems & infra" },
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
				<h2 className="text-base font-medium text-[var(--ink)]">
					things i&apos;ve built
				</h2>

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
								className={`relative min-h-8 cursor-pointer rounded-full px-3 text-xs transition-colors ${
									active
										? "font-medium text-[var(--gold-fg)]"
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

			{/* Tactile Borderless Hover-Tilt Rows with Contextual Focus-Blur */}
			<div className="group/list divide-y divide-[var(--border-subtle)]">
				{visible.map((project) => (
					<button
						key={project.slug}
						type="button"
						onClick={() => onSelectProject(project)}
						className="group/row system-row-focus flex min-h-16 w-full cursor-pointer flex-col gap-2 py-4 text-left sm:flex-row sm:items-center sm:justify-between sm:gap-6"
					>
						<div className="flex items-center gap-4 min-w-0">
							{/* Crisp Micro-Thumbnail that scales & tilts on hover */}
							<div className="system-row-thumb relative h-9 w-14 shrink-0 overflow-hidden rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface)]">
								{project.img ? (
									<Image
										src={project.img}
										alt={project.title}
										fill
										sizes="56px"
										className="object-cover object-top"
									/>
								) : (
									<div className="flex h-full w-full items-center justify-center font-mono text-xs font-medium text-[var(--gold-soft)]">
										{project.monogram}
									</div>
								)}
							</div>

							<div className="system-row-title min-w-0">
								<span className="block truncate text-[15.5px] font-medium text-[var(--ink)]">
									{project.title}
								</span>
								<span className="block truncate text-xs text-[var(--ink-muted)] sm:hidden">
									{project.oneLiner}
								</span>
							</div>
						</div>

						<div className="hidden items-center gap-4 sm:flex sm:min-w-0 sm:justify-end">
							<span className="truncate text-sm text-[var(--ink-muted)]">
								{project.oneLiner}
							</span>
							<span className="shrink-0 font-mono text-xs tabular-nums text-[var(--ink-muted)]/70">
								{project.year}
							</span>
							<ArrowUpRight
								className="size-4 shrink-0 text-[var(--ink-muted)] transition-colors group-hover/row:text-[var(--gold-soft)]"
								aria-hidden="true"
							/>
						</div>
					</button>
				))}
			</div>
		</section>
	);
}
