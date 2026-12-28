"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";

const EASE_PEN: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function AnimatedSignature() {
	const prefersReduced = useReducedMotion();
	const [replayKey, setReplayKey] = useState(0);

	return (
		<button
			type="button"
			onClick={() => setReplayKey((k) => k + 1)}
			title="Click to replay signature"
			aria-label="Oluwaleke Abiodun handwritten signature. Click to replay animation."
			className="group inline-flex cursor-pointer flex-col items-start text-left focus-visible:rounded-md"
		>
			<svg
				key={replayKey}
				viewBox="0 0 360 112"
				className="h-20 w-auto text-[var(--gold-soft)] sm:h-24"
				fill="none"
				aria-hidden="true"
			>
				{/* Stroke 1: Sweeping capital O + fluid cursive 'luwaleke' */}
				<motion.path
					d="M46 24 C20 26, 10 56, 24 72 C39 88, 69 72, 74 44 C78 24, 62 12, 46 24 C34 33, 31 58, 48 64 C66 70, 86 44, 96 18 C100 8, 92 48, 92 64 C92 73, 102 72, 110 60 C116 51, 117 47, 116 60 C115 69, 124 70, 132 58 C137 50, 140 48, 139 60 C138 69, 146 69, 152 57 C157 47, 160 47, 160 59 C160 68, 168 68, 176 58 C184 48, 193 45, 195 54 C196 61, 186 68, 181 62 C177 57, 186 46, 196 49 C202 51, 200 66, 209 64 C219 62, 232 34, 238 14 C241 6, 230 46, 230 64 C230 72, 241 70, 249 59 C257 48, 265 46, 267 54 C269 60, 258 67, 252 62 C249 59, 258 51, 269 55 C278 59, 286 35, 294 14 C290 36, 286 58, 285 70"
					stroke="currentColor"
					strokeWidth="2.5"
					strokeLinecap="round"
					strokeLinejoin="round"
					initial={
						prefersReduced
							? { pathLength: 1, opacity: 1 }
							: { pathLength: 0, opacity: 0.25 }
					}
					whileInView={{ pathLength: 1, opacity: 1 }}
					viewport={{ once: true, amount: 0.45 }}
					transition={{ duration: 1.55, ease: EASE_PEN }}
				/>

				{/* Stroke 2: 'k' loop + trailing 'e' */}
				<motion.path
					d="M306 43 C296 49, 289 54, 288 57 C296 58, 303 68, 313 65 C323 62, 333 52, 332 46 C331 41, 321 46, 321 56 C321 66, 335 68, 348 58"
					stroke="currentColor"
					strokeWidth="2.4"
					strokeLinecap="round"
					strokeLinejoin="round"
					initial={
						prefersReduced
							? { pathLength: 1, opacity: 1 }
							: { pathLength: 0, opacity: 0 }
					}
					whileInView={{ pathLength: 1, opacity: 1 }}
					viewport={{ once: true, amount: 0.45 }}
					transition={{ duration: 0.65, delay: 1.35, ease: EASE_PEN }}
				/>

				{/* Stroke 3: Confident calligraphic underline flourish */}
				<motion.path
					d="M38 92 C112 82, 218 79, 326 84 C298 89, 260 94, 214 97"
					stroke="var(--gold)"
					strokeWidth="1.9"
					strokeLinecap="round"
					strokeLinejoin="round"
					strokeOpacity="0.88"
					initial={
						prefersReduced
							? { pathLength: 1, opacity: 1 }
							: { pathLength: 0, opacity: 0 }
					}
					whileInView={{ pathLength: 1, opacity: 1 }}
					viewport={{ once: true, amount: 0.45 }}
					transition={{ duration: 0.75, delay: 1.85, ease: EASE_PEN }}
				/>

				{/* Final gold ink period dot */}
				<motion.circle
					cx="340"
					cy="82"
					r="2.6"
					fill="var(--gold)"
					initial={
						prefersReduced ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }
					}
					whileInView={{ scale: 1, opacity: 1 }}
					viewport={{ once: true, amount: 0.45 }}
					transition={{ duration: 0.25, delay: 2.5, ease: EASE_PEN }}
				/>
			</svg>
			<span className="font-mono text-[11px] text-[var(--ink-muted)] opacity-0 transition-opacity group-hover:opacity-100">
				Click to replay
			</span>
		</button>
	);
}
