"use client";

import Image from "next/image";
import type { ProjectCaseStudy } from "@/features/portfolio/portfolio.data";

export interface ProjectPlateProps {
	readonly project: ProjectCaseStudy;
	readonly priority?: boolean;
	readonly className?: string;
}

function BlueprintSchematic({
	variant,
}: {
	readonly variant: "publishing" | "saas" | "iac";
}) {
	if (variant === "iac") {
		return (
			<svg viewBox="0 0 360 180" className="h-full w-full" aria-hidden="true">
				<rect
					x="20"
					y="24"
					width="96"
					height="48"
					rx="6"
					fill="currentColor"
					fillOpacity="0.06"
					stroke="var(--gold)"
					strokeOpacity="0.7"
				/>
				<text
					x="68"
					y="45"
					textAnchor="middle"
					fill="var(--gold-soft)"
					fontSize="10"
					fontFamily="monospace"
				>
					GO ENGINE
				</text>
				<text
					x="68"
					y="60"
					textAnchor="middle"
					fill="currentColor"
					fillOpacity="0.6"
					fontSize="8.5"
					fontFamily="monospace"
				>
					IAC RECONCILE
				</text>
				<line
					x1="116"
					y1="48"
					x2="136"
					y2="48"
					stroke="var(--gold)"
					strokeWidth="1.5"
				/>
				<rect
					x="136"
					y="24"
					width="92"
					height="48"
					rx="6"
					fill="currentColor"
					fillOpacity="0.04"
					stroke="currentColor"
					strokeOpacity="0.28"
				/>
				<text
					x="182"
					y="45"
					textAnchor="middle"
					fill="currentColor"
					fontSize="10"
					fontFamily="monospace"
				>
					OPENRESTY
				</text>
				<text
					x="182"
					y="60"
					textAnchor="middle"
					fill="currentColor"
					fillOpacity="0.6"
					fontSize="8.5"
					fontFamily="monospace"
				>
					LUA + REDIS
				</text>
				<line
					x1="228"
					y1="48"
					x2="248"
					y2="48"
					stroke="var(--gold)"
					strokeWidth="1.5"
				/>
				<rect
					x="248"
					y="24"
					width="92"
					height="48"
					rx="6"
					fill="currentColor"
					fillOpacity="0.04"
					stroke="currentColor"
					strokeOpacity="0.28"
				/>
				<text
					x="294"
					y="45"
					textAnchor="middle"
					fill="currentColor"
					fontSize="10"
					fontFamily="monospace"
				>
					SANDBOX
				</text>
				<text
					x="294"
					y="60"
					textAnchor="middle"
					fill="currentColor"
					fillOpacity="0.6"
					fontSize="8.5"
					fontFamily="monospace"
				>
					PODMAN / VM
				</text>
				<rect
					x="20"
					y="102"
					width="320"
					height="54"
					rx="6"
					fill="currentColor"
					fillOpacity="0.03"
					stroke="var(--gold)"
					strokeOpacity="0.38"
					strokeDasharray="4 4"
				/>
				<text
					x="180"
					y="125"
					textAnchor="middle"
					fill="var(--gold-soft)"
					fontSize="10"
					fontFamily="monospace"
				>
					OPENPAAS CONTROL PLANE
				</text>
				<text
					x="180"
					y="143"
					textAnchor="middle"
					fill="currentColor"
					fillOpacity="0.62"
					fontSize="8.5"
					fontFamily="monospace"
				>
					WireGuard mesh Zero-reload TLS Sub-20s builds
				</text>
			</svg>
		);
	}

	if (variant === "publishing") {
		return (
			<svg viewBox="0 0 360 180" className="h-full w-full" aria-hidden="true">
				<rect
					x="20"
					y="26"
					width="92"
					height="46"
					rx="6"
					fill="currentColor"
					fillOpacity="0.04"
					stroke="currentColor"
					strokeOpacity="0.28"
				/>
				<text
					x="66"
					y="53"
					textAnchor="middle"
					fill="currentColor"
					fontSize="10"
					fontFamily="monospace"
				>
					WORDPRESS
				</text>
				<line
					x1="112"
					y1="49"
					x2="134"
					y2="49"
					stroke="var(--gold)"
					strokeWidth="1.5"
				/>
				<rect
					x="134"
					y="26"
					width="96"
					height="46"
					rx="6"
					fill="currentColor"
					fillOpacity="0.06"
					stroke="var(--gold)"
					strokeOpacity="0.65"
				/>
				<text
					x="182"
					y="53"
					textAnchor="middle"
					fill="var(--gold-soft)"
					fontSize="10"
					fontFamily="monospace"
				>
					PHP PLUGINS
				</text>
				<line
					x1="230"
					y1="49"
					x2="252"
					y2="49"
					stroke="var(--gold)"
					strokeWidth="1.5"
				/>
				<rect
					x="252"
					y="26"
					width="88"
					height="46"
					rx="6"
					fill="currentColor"
					fillOpacity="0.04"
					stroke="currentColor"
					strokeOpacity="0.28"
				/>
				<text
					x="296"
					y="53"
					textAnchor="middle"
					fill="currentColor"
					fontSize="10"
					fontFamily="monospace"
				>
					EDGE CACHE
				</text>
				<rect
					x="20"
					y="102"
					width="320"
					height="52"
					rx="6"
					fill="currentColor"
					fillOpacity="0.03"
					stroke="currentColor"
					strokeOpacity="0.18"
					strokeDasharray="4 4"
				/>
				<text
					x="180"
					y="132"
					textAnchor="middle"
					fill="currentColor"
					fillOpacity="0.72"
					fontSize="10"
					fontFamily="monospace"
				>
					TECHPOINT AFRICA PUBLISHING INFRA
				</text>
			</svg>
		);
	}

	return (
		<svg viewBox="0 0 360 180" className="h-full w-full" aria-hidden="true">
			<rect
				x="24"
				y="24"
				width="136"
				height="48"
				rx="6"
				fill="currentColor"
				fillOpacity="0.04"
				stroke="currentColor"
				strokeOpacity="0.28"
			/>
			<text
				x="92"
				y="52"
				textAnchor="middle"
				fill="currentColor"
				fontSize="10"
				fontFamily="monospace"
			>
				TENANT ORDERS
			</text>
			<rect
				x="200"
				y="24"
				width="136"
				height="48"
				rx="6"
				fill="currentColor"
				fillOpacity="0.04"
				stroke="currentColor"
				strokeOpacity="0.28"
			/>
			<text
				x="268"
				y="52"
				textAnchor="middle"
				fill="currentColor"
				fontSize="10"
				fontFamily="monospace"
			>
				BILLING &amp; RBAC
			</text>
			<line
				x1="92"
				y1="72"
				x2="92"
				y2="102"
				stroke="var(--gold)"
				strokeWidth="1.5"
			/>
			<line
				x1="268"
				y1="72"
				x2="268"
				y2="102"
				stroke="var(--gold)"
				strokeWidth="1.5"
			/>
			<rect
				x="24"
				y="102"
				width="312"
				height="52"
				rx="6"
				fill="currentColor"
				fillOpacity="0.06"
				stroke="var(--gold)"
				strokeOpacity="0.65"
			/>
			<text
				x="180"
				y="132"
				textAnchor="middle"
				fill="var(--gold-soft)"
				fontSize="10"
				fontFamily="monospace"
			>
				AGBAFOMATE ISOLATED POSTGRES + AI
			</text>
		</svg>
	);
}

export function ProjectPlate({
	project,
	priority = false,
	className = "",
}: ProjectPlateProps) {
	return (
		<div
			className={`overflow-hidden rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg)] ${className}`}
		>
			<div className="relative aspect-[16/9] w-full overflow-hidden">
				{project.img ? (
					<Image
						src={project.img}
						alt={project.title}
						fill
						priority={priority}
						sizes="(max-width: 640px) 92vw, 520px"
						className="object-cover object-center"
					/>
				) : (
					<div className="flex h-full w-full items-center justify-center p-4 text-[var(--ink)]">
						<BlueprintSchematic variant={project.schematic ?? "saas"} />
					</div>
				)}
			</div>
		</div>
	);
}
