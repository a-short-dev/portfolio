"use client";

import { useEffect, useState } from "react";
import { FloatingNav } from "@/components/layout/floating-nav";
import { HireFooter } from "@/components/sections/hire-footer";
import { IntroBlock } from "@/components/sections/intro-block";
import { StackSection } from "@/components/sections/stack-section";
import { SystemsList } from "@/components/sections/systems-list";
import { AssistantDrawer } from "@/components/widgets/assistant-drawer";
import { ContactDrawer } from "@/components/widgets/contact-drawer";
import { ProjectDossierDrawer } from "@/components/widgets/project-dossier-drawer";
import { WinterSnowCanvas } from "@/components/widgets/winter-snow-canvas";
import {
	type ProjectCaseStudy,
	Projects,
	type StackAreaId,
} from "@/data/projects";
import { tactileFoley } from "@/lib/audio/tactile-foley";

export function PortfolioExperience() {
	const [snowOn, setSnowOn] = useState(true);
	const [audioOn, setAudioOn] = useState(false);
	const [activeStack, setActiveStack] = useState<StackAreaId>("backend");
	const [activeProject, setActiveProject] = useState<ProjectCaseStudy | null>(
		null,
	);
	const [contactOpen, setContactOpen] = useState(false);
	const [assistantOpen, setAssistantOpen] = useState(false);

	// Support ?project=<slug> deep links
	useEffect(() => {
		const params = new URLSearchParams(window.location.search);
		const slug = params.get("project");
		if (!slug) return;
		const match = Projects.find((p) => p.slug === slug);
		if (match) {
			setActiveProject(match);
		}
	}, []);

	function handleToggleSnow() {
		tactileFoley.playSwitchClick();
		setSnowOn((prev) => !prev);
	}

	function handleToggleAudio() {
		const next = tactileFoley.setEnabled(!audioOn);
		setAudioOn(next);
	}

	function handleOpenDossier(project: ProjectCaseStudy) {
		tactileFoley.playDrawerSwell();
		setActiveProject(project);
	}

	function handleOpenContact() {
		tactileFoley.playSwitchClick();
		setContactOpen(true);
	}

	function handleOpenAssistant() {
		tactileFoley.playSwitchClick();
		setAssistantOpen(true);
	}

	function handleJumpToStack(areaId: StackAreaId) {
		tactileFoley.playSwitchClick();
		setActiveStack(areaId);
		const el = document.getElementById("stack");
		el?.scrollIntoView({ behavior: "smooth", block: "start" });
	}

	return (
		<div className="relative min-h-dvh overflow-x-clip bg-[var(--bg)] text-[var(--ink)]">
			{/* Seasonal Snowfall behind content typography (toggleable via dock) */}
			<WinterSnowCanvas enabled={snowOn} />

			{/* Subtle Bottom Depth-Blur Edge Mask above the Floating Command Dock */}
			<div
				aria-hidden="true"
				className="edge-blur-bottom pointer-events-none fixed right-0 bottom-0 left-0 z-30 h-20 sm:h-24"
			/>

			{/* Editorial Top Masthead + Floating Bottom Command Dock */}
			<FloatingNav
				snowOn={snowOn}
				onToggleSnow={handleToggleSnow}
				audioOn={audioOn}
				onToggleAudio={handleToggleAudio}
				onOpenContact={handleOpenContact}
				onOpenAssistant={handleOpenAssistant}
			/>

			{/* Open, Airy Centered Reading Column */}
			<div className="relative z-10 mx-auto min-h-dvh max-w-[58rem] px-6 sm:px-12 md:px-16">
				<main>
					<IntroBlock
						onOpenContact={handleOpenContact}
						onOpenAssistant={handleOpenAssistant}
						onJumpToStack={handleJumpToStack}
					/>

					<SystemsList onSelectProject={handleOpenDossier} />

					<StackSection
						activeId={activeStack}
						onChangeActive={setActiveStack}
						onSelectProject={handleOpenDossier}
					/>
				</main>

				<HireFooter onOpenContact={handleOpenContact} />
			</div>

			{/* Drawers */}
			<ProjectDossierDrawer
				project={activeProject}
				onClose={() => setActiveProject(null)}
				onNavigate={handleOpenDossier}
			/>

			<ContactDrawer open={contactOpen} onClose={() => setContactOpen(false)} />

			<AssistantDrawer
				isOpen={assistantOpen}
				onOpenChange={setAssistantOpen}
				onOpenContact={handleOpenContact}
			/>
		</div>
	);
}
