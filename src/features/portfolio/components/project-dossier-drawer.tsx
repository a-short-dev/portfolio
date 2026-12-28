"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Share2, X } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import { ProjectPlate } from "@/features/portfolio/components/project-plate";
import {
	type ProjectCaseStudy,
	Projects,
} from "@/features/portfolio/portfolio.data";

export interface ProjectDossierDrawerProps {
	readonly project: ProjectCaseStudy | null;
	readonly onClose: () => void;
	readonly onNavigate: (project: ProjectCaseStudy) => void;
}

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function ProjectDossierDrawer({
	project,
	onClose,
	onNavigate,
}: ProjectDossierDrawerProps) {
	useEffect(() => {
		if (!project) return;
		const currentIdx = Projects.findIndex((p) => p.slug === project.slug);

		function onKeyDown(e: KeyboardEvent) {
			if (e.key === "Escape") {
				onClose();
			} else if (e.key === "ArrowRight" && currentIdx >= 0) {
				const next = Projects[(currentIdx + 1) % Projects.length];
				if (next) onNavigate(next);
			} else if (e.key === "ArrowLeft" && currentIdx >= 0) {
				const prev =
					Projects[(currentIdx - 1 + Projects.length) % Projects.length];
				if (prev) onNavigate(prev);
			}
		}

		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [project, onClose, onNavigate]);

	async function handleShare(proj: ProjectCaseStudy) {
		const shareUrl = `${window.location.origin}/?project=${proj.slug}`;
		if (navigator.share) {
			try {
				await navigator.share({
					title: `${proj.title} — Oluwaleke Abiodun`,
					text: proj.oneLiner,
					url: shareUrl,
				});
				return;
			} catch {
				// Fall back to clipboard
			}
		}
		try {
			await navigator.clipboard.writeText(shareUrl);
			toast.success("Project link copied");
		} catch {
			toast.info(shareUrl);
		}
	}

	const currentIdx = project
		? Projects.findIndex((p) => p.slug === project.slug)
		: -1;
	const prevProj =
		currentIdx >= 0
			? Projects[(currentIdx - 1 + Projects.length) % Projects.length]
			: null;
	const nextProj =
		currentIdx >= 0 ? Projects[(currentIdx + 1) % Projects.length] : null;

	return (
		<AnimatePresence>
			{project ? (
				<motion.div
					key="dossier-backdrop"
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0 }}
					onClick={onClose}
					className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
					role="dialog"
					aria-modal="true"
					aria-label={project.title}
				>
					<motion.div
						initial={{ x: "100%" }}
						animate={{ x: 0 }}
						exit={{ x: "100%" }}
						transition={{ duration: 0.28, ease: EASE_OUT }}
						onClick={(e) => e.stopPropagation()}
						className="flex h-dvh w-full max-w-xl flex-col border-l border-[var(--border-subtle)] bg-[var(--surface)]"
					>
						{/* Top Bar */}
						<div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
							<div className="flex items-center gap-3 text-xs text-[var(--ink-muted)]">
								<span className="text-[var(--gold-soft)]">
									{project.category}
								</span>
								<span className="font-mono tabular-nums text-[var(--ink-muted)]">
									{project.year}
								</span>
							</div>

							<div className="flex items-center gap-2">
								<button
									type="button"
									onClick={() => void handleShare(project)}
									className="atelier-press inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--border-subtle)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--ink)] hover:border-[var(--border-strong)]"
								>
									<Share2 className="size-3.5" aria-hidden="true" />
									Copy link
								</button>
								<button
									type="button"
									onClick={onClose}
									aria-label="Close project details"
									className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
								>
									<X className="size-4" aria-hidden="true" />
								</button>
							</div>
						</div>

						{/* Scrollable Content */}
						<div className="atelier-scroll flex-1 space-y-6 overflow-y-auto px-6 pt-6 pb-8">
							<ProjectPlate project={project} priority />

							<div>
								<h2 className="text-2xl font-semibold tracking-tight text-[var(--ink)]">
									{project.title}
								</h2>
								<p className="mt-1 text-sm text-[var(--ink-muted)]">
									{project.role}
								</p>
							</div>

							<div className="space-y-2">
								<h3 className="text-sm font-medium text-[var(--gold-soft)]">
									Overview
								</h3>
								<p className="text-[15px] leading-[1.7] text-[var(--ink)]/90">
									{project.problem}
								</p>
							</div>

							<div className="space-y-2">
								<h3 className="text-sm font-medium text-[var(--gold-soft)]">
									What I built
								</h3>
								<p className="text-[15px] leading-[1.7] text-[var(--ink)]/90">
									{project.solution}
								</p>
							</div>

							<div className="space-y-2.5">
								<h3 className="text-sm font-medium text-[var(--gold-soft)]">
									Architecture &amp; reliability
								</h3>
								<ul className="space-y-2">
									{project.infrastructureHighlights.map((item) => (
										<li
											key={item}
											className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--ink-muted)]"
										>
											<span
												className="mt-2 inline-block size-1.5 shrink-0 rounded-full bg-[var(--gold)]"
												aria-hidden="true"
											/>
											<span>{item}</span>
										</li>
									))}
								</ul>
							</div>

							<div className="flex flex-wrap gap-2 pt-1">
								{project.techStack.map((tech) => (
									<span
										key={tech}
										className="rounded-full bg-[var(--bg)] px-3 py-1 font-mono text-xs text-[var(--ink-muted)]"
									>
										{tech}
									</span>
								))}
							</div>
						</div>

						{/* Bottom Action & Prev/Next */}
						<div className="space-y-3 border-t border-[var(--border-subtle)] px-6 py-4">
							{project.url ? (
								<a
									href={project.url}
									target="_blank"
									rel="noopener noreferrer"
									className="atelier-press inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--gold)] px-4 text-sm font-semibold text-[var(--gold-fg)] hover:bg-[var(--gold-soft)]"
								>
									{project.urlLabel}
									<ArrowUpRight className="size-4" aria-hidden="true" />
								</a>
							) : (
								<div className="rounded-full bg-[var(--bg)] px-4 py-2.5 text-center font-mono text-xs text-[var(--ink-muted)]">
									{project.urlLabel}
								</div>
							)}

							<div className="flex items-center justify-between text-xs">
								{prevProj ? (
									<button
										type="button"
										onClick={() => onNavigate(prevProj)}
										className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 font-medium text-[var(--ink-muted)] hover:text-[var(--ink)]"
									>
										<ArrowLeft className="size-3.5" aria-hidden="true" />
										{prevProj.shortTitle}
									</button>
								) : (
									<span />
								)}
								{nextProj ? (
									<button
										type="button"
										onClick={() => onNavigate(nextProj)}
										className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 font-medium text-[var(--ink)] hover:text-[var(--gold-soft)]"
									>
										{nextProj.shortTitle}
										<ArrowRight className="size-3.5" aria-hidden="true" />
									</button>
								) : null}
							</div>
						</div>
					</motion.div>
				</motion.div>
			) : null}
		</AnimatePresence>
	);
}
