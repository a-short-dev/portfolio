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
*   **No Components in App**: Never create custom React components inside `src/app`. Place them under `src/components/layout/`, `src/components/sections/`, `src/components/widgets/`, `src/components/ui/`, or `src/components/invoices/`.
*   **Absolute Imports**: Always use absolute `@/` path aliases for importing modules across directories.

## Component Organization
*   **`src/components/layout/`**: Shell & navigation (`PortfolioExperience`, `FloatingNav`).
*   **`src/components/sections/`**: Compact editorial bands (`IntroBlock`, `SystemsList`, `StackSection`, `HireFooter`).
*   **`src/components/widgets/`**: Interactive tools & drawers (`WinterSnowCanvas`, `AnimatedSignature`, `SpotifyPulse`, `EngineerPass`, `ProjectDossierDrawer`, `ContactDrawer`, `AssistantDrawer`).
*   **`src/components/invoices/`**: Free Nigerian-tailored Invoice & Receipt Maker (`InvoiceWorkspace`, `InvoiceEditor`, `InvoicePaper`) backed by pure logic in `src/lib/invoices/`.
*   **`src/components/ui/`**: Reusable visual blocks (`KineticButton`, `ProjectPlate`).

## Performance & Hydration
*   Keep route files (`src/app/**/page.tsx`) free of `"use client"` directives to leverage React Server Components (RSC) and static prerendering for fast first paint.
*   Keep hero and core landing sections free of heavy WebGL bundles so initial hydration stays instant and main-thread jank stays at zero.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
