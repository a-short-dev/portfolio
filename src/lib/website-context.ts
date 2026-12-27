/**
 * Website Content Context for AI
 *
 * Aggregates Oluwaleke Abiodun's engineering profile, flagship projects,
 * and infrastructure capabilities for the AI Briefing Assistant.
 */

export const WEBSITE_CONTEXT = `
# OLUWALEKE ABIODUN - ENGINEERING PROFILE

## IDENTITY & POSITIONING
- Name: Oluwaleke Abiodun (a_short_dev)
- Role: Full-Stack Software Engineer (Web, Mobile & Infrastructure)
- Location: Lagos, Nigeria — Open to Remote & Relocation
- Tagline: "Fast interfaces · Reliable systems"

## CORE ENGINEERING CAPABILITIES
- **Frontend & Motion:** React 19, Next.js 16, TypeScript, Tailwind CSS, Three.js (custom GLSL shaders), GSAP (ScrollTrigger), Framer Motion, accessible UI systems.
- **Backend & Data:** Go (orchestration & Infrastructure as Code), Node.js, NestJS, Python, PHP / Laravel, Rust, PostgreSQL, Prisma 7, MySQL, Upstash Redis, Supabase, REST & streaming SSE APIs.
- **Mobile:** Native iOS/macOS (Swift, SwiftUI), Native Android (Kotlin, Jetpack Compose), React Native.
- **Infrastructure & Security:** Custom IaC control planes, OpenResty (Nginx + Lua) dynamic Redis routing, WireGuard VPN meshes, Docker / rootless Podman, Linux VPS, AWS, GitHub Actions CI/CD, Vercel, nonce-based CSP, rate limiting, AES-256-GCM encryption, PostgreSQL RLS.

## FLAGSHIP PROJECTS
1. **OpenPaaS** (In active development — Infrastructure as Code & Cloud Control Plane)
   - Declarative, cloud-agnostic IaC platform built with a Go reconciliation engine & node agent, OpenResty (Lua) + Redis zero-reload dynamic routing (WebSocket & SSE safe), WireGuard VPN mesh, sub-20s auto-detecting buildpacks (Node.js/Next.js/PHP), and sandboxed container/microVM runtimes.
2. **Doings** (https://usedoings.com — formerly launched as Dear Santa)
   - Nigerian wishlist and zero-custody gifting platform.
   - Built with Next.js 16, React 19, Prisma 7, PostgreSQL RLS, Better Auth, AES-256-GCM field encryption, and a custom anti-slop design system.
2. **Magic Media Studios** (https://magic-mediatv.vercel.app/)
   - Interactive film, TV, and stage studio platform in Lagos.
   - Built with Three.js custom GLSL volumetric lighting, GSAP ScrollTrigger pinned 3D gallery, opt-in Web Audio foley, and Better Auth studio portal.
3. **Businessfront / Techpoint Africa** (https://businessfront.com)
   - High-traffic media infrastructure and custom PHP/WordPress plugin architecture.
   - Served 6 months as Full-Stack PHP Developer and continues as an active technical contract partner.
4. **Flexiti** (https://flexiti.com.ng)
   - Licensed consumer and business finance lending platform in Lagos.
   - Built with Next.js, TypeScript, Prisma, PostgreSQL, and validated loan workflows.
5. **Oyo State Crime Alert & NCC Tracking** (Internal government/telecom systems)
   - Mission-critical state security reporting dashboard (PHP/Laravel, MySQL, React) and high-throughput real-time phone number lookup infrastructure (Python).
6. **Agbafomate** (https://laundry-saas.vercel.app/)
   - Multi-tenant AI-assisted SaaS platform for laundry and dry-cleaning operations, order tracking, subscriptions, and role-based access control.

## BEYOND CODE
- Writes poetry on Substack (@devweaver: https://devweaver.substack.com).
- Enjoys cooking as an offline creative outlet.

## CONTACT
- Email: lakessyde@gmail.com
- WhatsApp: +234 916 591 3234 (https://wa.me/2349165913234)
- GitHub: https://github.com/a-short-dev
- LinkedIn: https://www.linkedin.com/in/ashortdev/
- X / Twitter: https://x.com/a_short_dev
`;

export default WEBSITE_CONTEXT;
