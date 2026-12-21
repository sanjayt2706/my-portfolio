# CLAUDE.md: Sanjay T Portfolio

## Source of truth
1. Read `docs/PORTFOLIO_SPEC.md` fully before any task. Follow it exactly. If something is unclear, ask. Don't guess.
2. Read `docs/PORTFOLIO_SPEC.md` §5 for tokens and component rules.
3. Visual references (match layout, spacing, rhythm, motion and feel. **Don't copy their text, images, logos or code**):
   - **Main reference (structure + design):** https://www.joseadrianbuctuanon.dev/ and screenshots in `references/jab/`
   - **Secondary (Home "Selected work" numbered list with cursor-following preview only):** https://josesentis.com/ and screenshots/recordings in `references/josesentis/`
4. Before building any section, open the matching reference screenshots (and the live site with Playwright if available) and describe what you will replicate: layout, grid, type scale, spacing, hover/motion. Then build it.
5. After building, screenshot your result at 1440px and 390px and compare it side by side with the reference. List the differences and fix them before you say it's done.

## Rules
- Work **one phase at a time** (spec Section 14). Never start the next phase without my OK.
- Use Plan mode first for every phase: show the plan and files to create, wait for approval, then code.
- Use only design tokens (spec Section 5). No hardcoded hex/px in components.
- No AI-looking patterns (spec Section 6): no gradients, glassmorphism, emoji icons, typewriter text or generic feature cards.
- All content comes from MongoDB via the admin (spec Section 17). Never hard-code content in components.
- TypeScript strict mode. Zod for every input. Server-side session check on every /api/admin route.
- Respect `prefers-reduced-motion`. Keyboard-accessible everything.
- Commit after each completed phase with a clear message.
- Never commit `.env*`, secrets, or media files. Media goes to Cloudflare R2.

## Stack
Next.js 15 (App Router) · TypeScript · Tailwind v4 · GSAP + ScrollTrigger · Motion · Lenis · MongoDB Atlas + Mongoose · Auth.js (GitHub) · Cloudflare R2 · Resend · Upstash · Turnstile · Vercel

## Commands
- `npm run dev`: local dev at http://localhost:3000
- `npm run build`: production build (must pass before every commit)
- `npm run lint`: lint

## Current state (built Dec 2026)
- Public site: app/(site)/*. Admin: app/admin/*. APIs: app/api/*.
- All editable fields are defined in lib/collections.ts. Add a field there and it appears in the admin automatically.
- Content loads from MongoDB (lib/content.ts) and falls back to content/seed/*.json when MONGODB_URI is missing.
- Media for local dev lives in public/media. Production uploads go to Cloudflare R2 via presigned URLs (lib/storage.ts).
- Fonts are self-hosted via @fontsource (Archivo display, Inter Tight body, IBM Plex Mono).
- Next for Phase 2: add /sites and /reports pages, GitHub stats API, Upstash rate limit, Turnstile, extra animation references.
