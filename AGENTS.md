# Workspace Customization Rules

These instructions must be followed by all development agents working on this project.

## Governance Skills
Before writing or modifying code, consult:
- `.agents/skills/unvibe-portfolio/SKILL.md` (Obsidian & Brushed Gold palette, 2-font rule, compact hairline architecture, tactile polish)
- `.agents/skills/engineering-guardrails/SKILL.md` (zero-`any`, button/form hygiene, ripple audits)
- `.agents/skills/react-19-component-architecture/SKILL.md` (RSC defaults, thin client leaves, surface matrix)
- `.agents/skills/security-auditor/SKILL.md` (CSP nonces, rate limits, safe external links)

## Directory Structure Standards
*   **Routing Directory (`src/app`)**: Must remain strictly dedicated to routing, metadata, and Next.js API route handlers (`page.tsx`, `layout.tsx`, `route.ts`, etc.). Never create custom React components inside `src/app`.
*   **Infrastructure Layer (`src/infra`)**: Minimal, vendor-neutral shared adapters (`kv/kv.client.ts`, `email/email.provider.ts`, `llm/llm.provider.ts`, `security/rate-limit.ts`, `config/site.config.ts`). Zero vendor lock-in—swapping providers touches one file.
*   **Feature Colocation (`src/features/<feature>/`)**: Every feature is a self-contained vertical slice in strict `kebab-case` with zero folder hopping:
    *   `components/*.tsx` — UI components belonging strictly to that feature
    *   `<feature>.schema.ts` — Zod validation schemas & TypeScript types (single source of truth)
    *   `<feature>.dal.ts` — Data access, persistence, and service calls
    *   `<feature>.hooks.ts` — Feature-specific React hooks
    *   Optional pure helpers (e.g. `invoices.calc.ts`, `portfolio.data.ts`)
*   **Absolute Imports**: Always use absolute `@/` path aliases.

## Feature Inventory
*   **`src/features/portfolio/`**: Landing page shell, navigation (`FloatingNav` + Smart Command FAB), hero/experience/projects/stack/footer sections, `ProjectDossierDrawer`, `SpotifyPulse`, `WinterSnowCanvas`, `portfolio.data.ts`, `portfolio.hooks.ts`.
*   **`src/features/invoices/`**: Free Nigerian-tailored Invoice & Receipt Maker (`InvoiceWorkspace`, `InvoiceEditor`, `InvoicePaper`, `invoices.schema.ts`, `invoices.dal.ts`, `invoices.calc.ts`, `invoices.hooks.ts`).
*   **`src/features/assistant/`**: Engineering Briefing chat drawer (`AssistantDrawer`, `assistant.schema.ts`, `assistant.dal.ts`, `assistant.hooks.ts`).
*   **`src/features/contact/`**: Email & WhatsApp inquiry drawer (`ContactDrawer`, `EmailTemplate`, `contact.schema.ts`, `contact.dal.ts`, `contact.hooks.ts`).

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
