"use client";

import { motion, useMotionValue, useTransform } from "framer-motion";
import { OWNER_INFO } from "@/infra/config/site.config";

export function EngineerPass() {
	const x = useMotionValue(0);
	const y = useMotionValue(0);
	const rotate = useTransform(x, [-120, 120], [-14, 14]);

	return (
		<div className="relative flex flex-col items-center pt-5">
			{/* Subtle lanyard tether line */}
			<div className="h-6 w-px bg-[var(--gold-ring)]" aria-hidden="true" />
			<div
				className="h-2.5 w-8 rounded-full border border-[var(--gold-ring)] bg-[var(--surface-raised)]"
				aria-hidden="true"
			/>

			{/* Draggable Spring-Physics Obsidian & Gold Badge */}
			<motion.div
				drag
				dragSnapToOrigin
				dragElastic={0.35}
				dragTransition={{ bounceStiffness: 260, bounceDamping: 16 }}
				style={{ x, y, rotate }}
				whileHover={{ scale: 1.02 }}
				whileTap={{ scale: 0.98 }}
				className="mt-[-4px] w-60 cursor-grab select-none rounded-[14px] border border-[var(--gold-ring)] bg-[var(--surface)] p-4 active:cursor-grabbing"
				aria-label="Oluwaleke's engineer badge. Drag to swing."
			>
				<div className="flex items-center justify-between font-mono text-[11px] text-[var(--ink-muted)]">
					<span className="inline-flex items-center gap-1.5 text-[var(--gold-soft)]">
						<span
							className="inline-block size-1.5 rounded-full bg-[var(--status-ok)]"
							aria-hidden="true"
						/>
						OPEN TO WORK
					</span>
					<span className="tabular-nums">2026</span>
				</div>

				<div className="mt-4 space-y-1">
					<div className="text-lg font-semibold tracking-tight text-[var(--ink)]">
						{OWNER_INFO.name}
					</div>
					<div className="text-xs text-[var(--ink-muted)]">
						Full-Stack · Mobile · Infrastructure
					</div>
				</div>

				<div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 font-mono text-[11px] text-[var(--ink-muted)]">
					<span>Lagos / Remote</span>
					<span className="text-[var(--gold-soft)]">Drag to swing</span>
				</div>
			</motion.div>
		</div>
	);
}
