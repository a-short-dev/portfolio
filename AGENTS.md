# Workspace Customization Rules

These instructions must be followed by all development agents working on this project.

## Governance Skills
Before writing or modifying code, consult:
- `.agents/skills/unvibe-portfolio/SKILL.md` (Obsidian & Brushed Gold palette, 2-font rule, compact hairline architecture, tactile polish)
- `.agents/skills/engineering-guardrails/SKILL.md` (zero-`any`, button/form hygiene, ripple audits)
- `.agents/skills/react-19-component-architecture/SKILL.md` (RSC defaults, thin client leaves, surface matrix)
- `.agents/skills/security-auditor/SKILL.md` (CSP nonces, rate limits, safe external links)

## Directory Structure Standards
*   **Routing Directory (`src/app`)**: Must remain strictly dedicated to routing and Next.js page definitions (`page.tsx`, `layout.tsx`, `route.ts`, etc.).
*   **No Components in App**: Never create custom React components inside `src/app`. Place them under `src/components/layout/`, `src/components/sections/`, `src/components/widgets/`, or `src/components/ui/`.
*   **Absolute Imports**: Always use absolute `@/` path aliases for importing modules across directories.

## Component Organization
*   **`src/components/layout/`**: Shell & navigation (`PortfolioExperience`, `FloatingNav`).
*   **`src/components/sections/`**: Compact editorial bands (`IntroBlock`, `SystemsList`, `StackSection`, `HireFooter`).
*   **`src/components/widgets/`**: Interactive tools & drawers (`GoldCoreCanvas`, `WinterSnowCanvas`, `AnimatedSignature`, `SpotifyPulse`, `EngineerPass`, `ProjectDossierDrawer`, `ContactDrawer`, `AssistantDrawer`).
*   **`src/components/ui/`**: Reusable visual blocks (`KineticButton`, `ProjectPlate`).

## Performance & Hydration
*   Keep route files free of `"use client"` directives to leverage React Server Components (RSC) for fast first paint.
*   Dynamically load client-only WebGL components (`GoldCoreCanvas`) with `{ ssr: false }`.
