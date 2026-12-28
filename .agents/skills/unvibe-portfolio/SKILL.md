---
name: unvibe-portfolio
description: Portfolio-unique UI/UX governance for Oluwaleke Abiodun (Obsidian & Brushed Gold Atelier — compact hairline column, warm editorial voice, tactile motion, WCAG AAA gold contrast, and 30 anti-slop UI rules).
---

# Unvibe Portfolio — Obsidian & Brushed Gold Atelier

> **Precedence:** The Obsidian & Brushed Gold tokens below are intentional project branding and take precedence over generic monochrome defaults. Every other layout, copy, and interaction rule strictly follows the 30 anti-slop UI rules below.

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
- `--gold-ring: rgba(212, 175, 55, 0.3)` — subtle gold borders & underlines
- `--status-ok: #34d399` — semantic success / available state

## 2. Strict 2-Font System (Zero Banned or Cinema Poster Fonts)
- **Editorial Sans & Headings:** `Bricolage Grotesque` (`--font-sans`) — relaxed, modern, tight-tracked headings and airy `15.5px–16px` prose.
- **Technical Accents, Numbers & Dates:** `IBM Plex Mono` (`--font-mono`, `tabular-nums`).
- **Banned:** Inter, Geist, Space Grotesk, Open Sans, Playfair Display, Big Shoulders Display, Roboto, Poppins.

## 3. The 30 Anti-Slop UI Rules (Adapted from `@gkurttech` / `deslop-ui`)

### Copy & Typography Discipline
1. **Write plain copy:** Speak like a sharp, approachable engineer—never a corporate brochure, AI-generated hype, or founder/competitor pitch.
2. **Delete AI buzzwords:** Ban "streamline", "elevate", "cutting-edge", "supercharge", "revolutionize", "seamless", "unlock".
3. **Delete extra text:** If a subtitle, helper note, or label repeats what the control or heading already says, delete it.
4. **Critique and delete more:** After the first pass, audit every block for redundant chrome and cut again.
5. **No uppercase eyebrow labels:** Use clean sentence-case headings (`Overview`, `What I built`, `Architecture & reliability`), never `OVERVIEW` / `KEY METRICS` uppercase eyebrows.
6. **Buttons name the exact action:** Use `Download PDF`, `Get in touch`, `Mark paid & issue receipt`—never vague `Submit` or `Proceed`.
7. **Fewer font sizes:** Stick to a tight typographic hierarchy instead of inventing bespoke pixel sizes per card.
8. **Avoid separator glyph clutter:** Do not spam `·` or `|` between metadata fragments when clean spacing aligns better.
9. **One consistent date and number format:** Always use `tabular-nums` for years, currency, and counts, and one consistent date format (`28 Dec 2026`).
10. **Never invent vanity metrics:** Only state real facts; never fabricate percentages, uptime numbers, or user counts.

### Visual Restraint & Borders
11. **Use fewer borders (zero nested boxes):** Never wrap a bordered card inside another bordered box or add redundant outer SVG frames inside a bordered container.
12. **No colored left borders:** Never use thick colored `border-l-4` callout stripes on cards or rows.
13. **No decorative glows or neon gradients:** Rely on clean contrast, hairlines, and Obsidian & Gold surface separation.
14. **Color only for meaning:** Reserve semantic greens/ambers/reds strictly for real states (e.g. `PAID`, `PART PAID`, validation errors).
15. **Badges only for exceptions:** Do not slap status pills on every row; show a badge only when a state is notable or exceptional.
16. **Emoji are not icons:** Always use `lucide-react` icons with `aria-hidden="true"` inside labeled controls.
17. **Never use sparkle icons:** Avoid `Sparkles` or AI-magic wand clichés.
18. **No fake pulsing live dots:** Static semantic indicators are honest; never animate `animate-pulse` / `animate-ping` on static availability copy.
19. **Don't draw fake photos:** Use real product captures or clean minimalist architectural diagrams—never hand-drawn cartoon UI mockups.

### Layout, Alignment & Interaction Hygiene
20. **Consistent container width:** Align sections and navigation to the same container (`max-w-[58rem]`) across `/` and `/invoices`.
21. **Align everything exactly:** Left edges, baselines, and right-aligned `tabular-nums` columns must line up cleanly with zero awkward ellipsis collisions.
22. **One filled primary button per view:** Use one sovereign gold primary CTA per focal view; keep secondary actions quiet/outlined.
23. **No layout shift on hover or selection:** Never change `font-weight` (e.g., `font-normal` → `font-medium`/`font-semibold`) when hovering or selecting tabs/rows. Keep font weight constant!
24. **Make the entire row clickable with a pre-hover affordance:** Project and history rows must be full-width buttons with a visible `ArrowUpRight` / chevron cue before hover.
25. **Highlight hovered rows cleanly (no sibling blur):** Use crisp surface highlight (`hover:bg-[var(--surface)]/75`) instead of blurring or dimming sibling rows into illegibility.
26. **Never nest modals or drawers:** Opening a secondary flow replaces or closes the current overlay; never stack dialogs on dialogs.
27. **Fix inner scrollbars:** Every scrollable drawer or panel must use thin, styled scrollbars and comfortable bottom padding so chips/controls never clip.
28. **One calm skeleton:** When async data loads, show a single understated skeleton or silent mount—never flashing multi-block spinners.
29. **Reuse components:** Share buttons, drawers, and form primitives instead of duplicating bespoke styles.
30. **Study real apps & verify in the browser:** Test desktop (`1440×900`), mobile (`390×844`), and print (`@media print` A4) for zero overflow and crisp ergonomics.

## 4. Motion, Ergonomics & Audio
- **GPU-only motion:** Animate `opacity` and `transform` only; never `transition-all`. Respect `@media (prefers-reduced-motion: reduce)`.
- **Touch targets:** `cursor-pointer`, `min-h-11` (`44×44px`) on primary mobile actions, clear `:focus-visible` rings, zero horizontal overflow at `390px`.
- **Audio opt-in:** Tactile Web Audio starts strictly OFF by default.
