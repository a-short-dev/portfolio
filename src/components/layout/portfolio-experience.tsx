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
import { type ProjectCaseStudy, Projects } from "@/data/projects";
import { tactileFoley } from "@/lib/audio/tactile-foley";

export function PortfolioExperience() {
	const [snowOn, setSnowOn] = useState(true);
	const [audioOn, setAudioOn] = useState(false);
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

	return (
		<div className="relative min-h-dvh overflow-x-clip bg-[var(--bg)] text-[var(--ink)]">
			{/* Seasonal Christmas Snowfall (toggleable via FloatingNav) */}
			<WinterSnowCanvas enabled={snowOn} />

			{/* Progressive Top & Bottom Depth-Blur Edge Masks */}
			<div
				aria-hidden="true"
				className="edge-blur-top pointer-events-none fixed top-0 right-0 left-0 z-30 h-24 sm:h-28"
			/>
			<div
				aria-hidden="true"
				className="edge-blur-bottom pointer-events-none fixed right-0 bottom-0 left-0 z-30 h-20 sm:h-24"
			/>

			{/* Floating Obsidian & Gold Top Capsule Navbar */}
			<FloatingNav
				snowOn={snowOn}
				onToggleSnow={handleToggleSnow}
				audioOn={audioOn}
				onToggleAudio={handleToggleAudio}
				onOpenContact={handleOpenContact}
			/>

			{/* Open, Airy Centered Reading Column */}
			<div className="relative z-10 mx-auto min-h-dvh max-w-[54rem] px-6 sm:px-12 md:px-16">
				<main>
					<IntroBlock
						onOpenContact={handleOpenContact}
						onOpenAssistant={handleOpenAssistant}
					/>

					<SystemsList onSelectProject={handleOpenDossier} />

					<StackSection />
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
