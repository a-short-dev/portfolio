---
name: unvibe-portfolio
description: Portfolio-unique UI/UX governance for Oluwaleke Abiodun (Obsidian & Brushed Gold Atelier — compact hairline column, warm editorial voice, tactile motion, and WCAG AAA gold contrast).
---

# Unvibe Portfolio — Obsidian & Brushed Gold Atelier

## 1. Signature Palette (Zero Raw Hex in Components)
All tokens live in `src/app/globals.css`:
- `--bg: #08080a` — velvety obsidian canvas
- `--surface: #101115` — soft elevated charcoal
- `--surface-raised: #17181e` — interactive pill / hover lift
- `--rail: rgba(255, 255, 255, 0.08)` — full-height vertical framing hairlines
- `--border-subtle: rgba(255, 255, 255, 0.09)` — quiet hairline borders
- `--border-strong: rgba(255, 255, 255, 0.18)` — active/hover borders
- `--ink: #f4f3ef` — warm alabaster ink (>17:1 contrast)
- `--ink-muted: #9b9992` — warm stone secondary copy (7.1:1 WCAG AA)
- `--gold: #d4af37` — Brushed Sovereign Gold primary action (`--gold-fg: #08080a`, 9.8:1 WCAG AAA)
- `--gold-soft: #e7cb74` — accessible warm gold text & links on obsidian (12.4:1 WCAG AAA)
- `--gold-ring: rgba(212, 175, 55, 0.28)` — subtle gold borders & underlines
- `--status-ok: #34d399` — live availability / playing dot

## 2. Strict 2-Font System (Zero Banned or Cinema Poster Fonts)
- **Editorial Sans & Headings:** `Bricolage Grotesque` (`--font-sans`) — relaxed, modern, tight-tracked headings and airy `16px` prose.
- **Technical Accents & Live Clock:** `IBM Plex Mono` (`--font-mono`, `tabular-nums`).
- **Banned:** Inter, Geist, Space Grotesk, Open Sans, Playfair Display, Big Shoulders Display, Roboto, Poppins.

## 3. Product-Unique Craft Rules
1. **Warm, Human, Non-Jargon Voice:** Write like a sharp, approachable engineer—not a corporate brochure or stiff terminal HUD. Zero buzzwords, zero founder/co-founder pitch copy.
2. **Compact Architecture (~2–3 Viewports):** Frame the page inside dual full-height vertical hairline rails (`max-w-[54rem]`), zero heavy boxy card grids, zero scroll-hijacking corridors.
3. **Tactile Polish Over Clutter:** Favor kinetic split-letter button hover, hover-tilt project thumbnails, silky `layoutId` pill transitions, a frameless draggable 3D brushed-gold WebGL sculpture, and a spring-physics draggable engineer pass.
4. **Restrained GPU-Only Motion:** Animate `opacity` and `transform` only, never `transition-all`. Full `@media (prefers-reduced-motion: reduce)` override.
5. **Interactive Ergonomics:** `cursor-pointer`, `min-h-11` (`44×44px`) touch targets, clear `:focus-visible` rings, zero horizontal overflow at `390px`.
6. **Audio Opt-In:** Tactile Web Audio starts strictly OFF by default.
