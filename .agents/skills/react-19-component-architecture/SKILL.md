---
name: react-19-component-architecture
description: React 19 component architecture, Server Component defaults, and surface selection matrix.
---

# React 19 Component Architecture

1. **Server Components by Default:** Keep `src/app/**/page.tsx` free of `"use client"`. Push `"use client"` down to the smallest interactive boundary.
2. **No `forwardRef`:** Pass `ref` directly as a regular prop in React 19.
3. **Dynamic Heavy Media:** Load WebGL (`SystemCanvas`) with `next/dynamic(..., { ssr: false })`.
4. **Surface Selection:**
   - Project deep-dives → **Widescreen Split Dossier Drawer** (`Escape`, `←`/`→` keyboard nav)
   - Contact (Email / WhatsApp) & AI Briefing → **Focused Dialog / Drawer**
   - Core narrative → **4-Act Landing Flow**
