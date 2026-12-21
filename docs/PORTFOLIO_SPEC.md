# Sanjay T — Portfolio Website: Master Build Spec

> **How to use this file:** Put it in the root of your repo. In `CLAUDE.md`, add one line: `Read PORTFOLIO_SPEC.md before any task. It is the source of truth.` Then build phase by phase (Section 14). Fill in Section 2 (Content Intake) first. Without real content, the site will look like every other template.

---

## 0. Project snapshot

| Item | Decision |
|---|---|
| Owner | Sanjay T: final-year B.E. CSE, MITE (Moodabidri). Backend developer. Also does video editing and photography. |
| Goal | Get shortlisted for SDE, backend and full-stack roles at startups and product companies. Freelance video/photo enquiries come second. |
| Primary audience | Recruiters (30–60 sec scan), engineering managers (5–10 min deep dive), startup founders |
| Secondary audience | Clients who want video editing or photography |
| **Main reference (structure + design system)** | **joseadrianbuctuanon.dev (JAB.DEV).** Its page structure, nav with subtitles, hero, capabilities accordions, work grid with filter tabs, labs cards, contact block and design tokens are the backbone of the whole site. |
| Secondary reference (one section) | **josesentis.com.** Used only for the **"Selected work" numbered list with the cursor-following preview**, placed on the Home page a short scroll below the hero (Section 3.3, row 4). Its overlay menu and uppercase statement footer are optional extras. |
| Later references | Video animation, project animation and a hero signature animation (Section 7.6) |
| Domain (suggestion) | `sanjayt.dev` or `sanjaytech.in`. Check availability before you buy. |
| GitHub | `sanjayt2706` |

---

## 1. What a student / IT portfolio must contain

### 1.1 Must-have (recruiters look for these)
1. **Hero with positioning.** Name, role (for example "Backend Engineer · Node / Java / SQL"), one line on what you build, plus links to Resume, GitHub and Contact.
2. **Selected projects (3–6 strong ones).** Each project needs: the problem, your role, the stack, the architecture, one hard challenge and how you solved it, measurable results, and live demo and GitHub links.
3. **Skills / tech stack.** Grouped, honest, with proficiency signals (Section 3.4). No skill bars with percentages.
4. **Experience.** Internships, freelance work, paid projects and family-business tech work, if real.
5. **Education timeline.** School (10th) → PUC/12th → B.E. CSE, with years, scores (only if they are strong) and highlights.
6. **Resume.** A one-page PDF download, plus a web version.
7. **Contact.** Email with a copy button, a working form, LinkedIn, GitHub, and your location and timezone.

### 1.2 Strong differentiators (most students skip these)
8. **Case-study pages** for the top 2–3 projects: architecture diagram, DB schema, API design, trade-offs.
9. **Proof of work.** GitHub activity, open-source PRs, LeetCode/GFG stats, hackathon results.
10. **Certifications and achievements.** Only credible ones (AWS, Oracle, NPTEL Elite, hackathon wins).
11. **Creative work.** Separate **Video Editing** and **Photography** pages. This shows range and taste, and recruiters remember it.
12. **Now / Currently learning.** One line, kept up to date (for example "Docker, Redis, RAG pipelines").
13. **Labs / experiments.** Small open-source tools, templates and scripts.
14. **Writing (optional).** 2–3 technical blog posts. This is a strong signal for backend roles.

15. **GitHub section.** Live pinned repos, contribution graph, language breakdown, link to `sanjayt2706`.
16. **Project reports.** The final-year major project report and other project reports (mini projects, internship reports), each viewable in the browser and downloadable as PDF.
17. **Live websites.** Real sites built and deployed, for example aarnavstructura.in and other client or personal sites, shown with live previews and "Visit site" links.

### 1.3 Leave these out
- "Passionate, hardworking, quick learner" filler
- Skill progress bars, 5-star self-ratings
- Tutorial clones (todo app, weather app) listed as main projects
- Copying a template's lorem layout
- A photo of every certificate

---

## 2. Content intake: Sanjay fills this in

> Paste the answers into `/content/*.json` or `.mdx` (schemas in Section 9). Everything in `[ ]` is required.

### 2.1 Personal
- [ ] Full name as it should appear
- [ ] Role headline (max 6 words)
- [ ] One-line intro (max 20 words, first person, specific)
- [ ] Short bio (60–90 words) + long bio (200–300 words)
- [ ] Location + timezone (Moodabidri / Bengaluru, IST, GMT+5:30)
- [ ] Availability status: `Open to SDE roles from <month year>` / `Open to internships` / `Taking freelance edits`
- [ ] Professional photo (1 portrait, 1 candid). Real photos, not AI-generated.
- [ ] Email, phone (optional), LinkedIn, GitHub, Instagram (creative), YouTube/Vimeo (if any), LeetCode/GFG

### 2.2 Education (from school onward)
| Level | Institution | Board/University | Years | Score | Highlights |
|---|---|---|---|---|---|
| 10th / SSLC | [ ] | [ ] | [ ] | [ ] | [ ] |
| PUC / 12th | [ ] | [ ] | [ ] | [ ] | [ ] |
| B.E. CSE | MITE, Moodabidri | VTU | [ ]–2027 | CGPA [ ] | Clubs, roles, events |

Also list coursework (DSA, DBMS, OS, CN, Deep Learning, …), clubs, positions of responsibility, and events organised.

### 2.3 Projects (one block per project, first year to now)
```
Title:
Year / Semester:
Type: Academic | Personal | Freelance | Hackathon | Internship
One-liner (max 15 words):
Problem:
My role (solo / team of N, what I owned):
Stack:
Architecture (services, DB, queues, cache, deployment):
Hardest challenge + how I solved it:
Results (numbers: users, latency, accuracy, rank, stars):
Links: Live | GitHub | Video demo | Case study
Media: cover image (16:10), 3–6 screenshots, optional 10s screen-recording loop
Featured? yes/no
```

### 2.4 Experience
Company, role, dates, 3 bullet points (each with an action verb and a result), and the stack used.

### 2.5 Skills (Section 3.4 has the structure)

### 2.6 Achievements and certifications
Name, issuer, date, credential link.

### 2.7 Video editing
Per video: title, client/personal, category (Reel / Short film / Ad / Music video / Event / YouTube), role (edit, colour, sound, motion), software, duration, aspect ratio (16:9 / 9:16 / 1:1), original master file, year.

### 2.8 Photography
Per photo: title (optional), category (Portrait / Street / Event / Nature / Product / Architecture), location, camera + lens + settings (optional EXIF), year, original high-res file.

### 2.9 Asset checklist (files to send)
**Images**
- [ ] 2–4 portraits: 1 clean headshot, 1 candid, optional 2–3 expressions for the intro panel. JPG/PNG, ≥2000px long side, plain or blurred background
- [ ] Per project: 1 cover (16:10, ≥1920px wide) + 3–6 screenshots (desktop and mobile), plus an architecture diagram if you have one
- [ ] Per live website: the URL is enough (screenshots are auto-captured). Add a client logo if allowed
- [ ] Logos of clients or organisations for the "worked with" row (SVG or transparent PNG) and written permission where needed
- [ ] Photography: 30–60 best photos, original full-res JPG/TIFF/RAW exports, with category + location noted (EXIF kept)
- [ ] Certificates: only 4–6 strong ones, as PDF or image, with credential links

**Videos**
- [ ] Video editing: 10–25 best edits, **original master exports** (MP4/MOV, highest quality), each with title, category, client, role, software, year
- [ ] Per project: an optional 10–20s screen recording of the working app (1080p, no audio needed)
- [ ] Optional 30–60s intro video of Sanjay for the About page

**Documents**
- [ ] Resume (latest, 1 page, PDF + DOCX source)
- [ ] Major project report (PDF), plus slides (PPT/PDF), abstract and team/guide names
- [ ] Other reports: mini project, internship, seminar, papers (PDF)
- [ ] Mark sheets/scores only if you want scores shown (the numbers are enough; the files won't be published)
- [ ] Internship / offer letters (for verifying dates only, not published)

**Text and links**
- [ ] Everything in 2.1–2.8 (bio, education from school, projects, experience, skills, achievements)
- [ ] All URLs: GitHub, LinkedIn, Instagram, YouTube/Vimeo, LeetCode/GFG, every live website
- [ ] Email address for receiving enquiries + the domain name you want

**Accounts to create (free tiers)**
- [ ] Vercel, MongoDB Atlas, Resend, Upstash, Cloudflare (Turnstile), Bunny.net (video + storage), domain registrar

**Folder layout to send it in:**
```
assets/
  profile/      portraits
  projects/<project-name>/   cover, screenshots, recording.mp4
  sites/        list.txt (URLs) + logos
  video/<video-name>/        master.mp4 + info.txt
  photos/<category>/         originals
  docs/         resume.pdf, reports/*.pdf, slides/
  logos/        client/org logos
```

---

## 3. Information architecture

### 3.1 Sitemap
```
/                      Home
/work                  All projects (filterable list)
/work/[slug]           Project case study
/about                 Bio, education timeline, experience, achievements
/stack                 Skills and tools (or a section on /about; decide in Phase 1)
/video                 Video editing portfolio (hover-play grid)
/video/[slug]          Optional deep page for big projects (short film, ad)
/photography           Photography portfolio (masonry grid + lightbox)
/labs                  Open-source / experiments (optional, Phase 2)
/sites                 Live websites built and deployed (Section 8.4)
/reports               Project reports: major project + others (Section 8.5)
/reports/[slug]        In-browser report viewer + download
/github                GitHub activity (or a section on Home; Section 8.6)
/resume                Web resume + PDF download
/contact               Form + direct links
/404                   Custom, on-brand
```

### 3.2 Primary navigation (overlay menu, as on josesentis.com)
`Work · Sites · Reports · About · Video · Photography · Contact`, plus a persistent `Resume ↓` and a `Let's talk` CTA.
Each menu item gets a small mono subtitle, JAB.DEV style: `Work — 08 projects`, `Video — 24 edits`, `Photography — 60 frames`.

### 3.3 Home page: section order
The structure follows **JAB.DEV**. Only row 4 is **josesentis**.

| # | Section | Content | Source |
|---|---|---|---|
| 0 | **Header** | `sanjay.dev` wordmark, `Let's build it` pill button (opens the enquiry form), menu where each link has a mono subtitle (`Work — 08 projects`) | JAB.DEV |
| 1 | **Hero** | Large H1 (e.g. "Real systems. Real backends."), 1 supporting line, CTAs `View selected work` (primary) + `Send an enquiry` (text link), availability badge `● Mangaluru · GMT+5:30` | JAB.DEV |
| 2 | **"Hey, I'm Sanjay" intro panel** | Real portrait (or 3–4 expression photos that swap on hover/click, a lightweight version of JAB.DEV's avatar), short bio, `More about me →` | JAB.DEV |
| 3 | **Stats + "worked with" row** | `4 years · 12 projects shipped · 50+ edits`, then a row of client/org names (Aarnav Structura, RGX Studio, hackathons, internships) | JAB.DEV |
| 4 | **Selected work: numbered list** | `01 — Project — Stack — Year` rows, with a preview image or video that follows the cursor on hover. Appears after a short scroll | **josesentis.com** |
| 4b | **Loader (optional)** | A name counter on the first visit only, ≤1.2s | — |
| 5a | **Live websites strip** | 3 featured live sites (aarnavstructura.in first) with browser-frame screenshots, `Visit site ↗` + `All sites →` | Real deployed work is the strongest proof |
| 5b | **GitHub snapshot** | Contribution heatmap, 3 pinned repos, total repos/stars, top languages | Data from `/api/stats` (cached) |
| 5c | **Major project report** | Cover, title, abstract (2 lines), `Read report` + `Download PDF` | Links to /reports |
| 6 | **Capabilities** | 4–6 accordions: Backend & APIs · Databases · DevOps & Cloud · AI/ML · Frontend · Creative (Video + Photo) | JAB.DEV "Capabilities" with tag chips |
| 7 | **Creative teaser: Video** | 3–4 tile strip, hover-play, `See all edits →` links to /video | |
| 8 | **Creative teaser: Photography** | 5–6 photo strip, horizontal drag or scroll, `See all frames →` | |
| 9 | **Education timeline (compact)** | School → PUC → B.E., 3 nodes | Full version on /about |
| 10 | **Currently** | Learning / Building / Reading, 1 line each | Shows the site is maintained |
| 10b | **Work grid** | JAB.DEV "My works" cards with filter tabs (All, Backend, Full-stack, AI, Websites, Creative) and a `See every project` link | JAB.DEV |
| 10c | **Labs** | Open-source cards: number, tech chips, Read / Live demo / GitHub | JAB.DEV |
| 11 | **Contact ("let's talk")** | Email with copy button, enquiry types offered, `Send enquiry` button (opens the form from Section 8.7), socials | JAB.DEV |
| 12 | **Footer** | `SANJAY T / BACKEND ENGINEER / BASED IN KARNATAKA, INDIA` statement line, socials, `Back to top`, local time clock | |

### 3.4 Skills structure (on /about or /stack)
Group it like this. No percentages.

| Group | Example items | Signal type |
|---|---|---|
| **Languages** | Java, JavaScript/TypeScript, Python, SQL, C | `Daily` / `Comfortable` / `Familiar` |
| **Backend** | Node.js, Express, Spring Boot, REST, JWT/OAuth, WebSockets | |
| **Databases** | MongoDB, PostgreSQL, MySQL, Redis | |
| **DevOps & Cloud** | Docker, Git/GitHub Actions, Linux, AWS basics, Vercel/Render | |
| **AI / ML** | PyTorch/TensorFlow, LLM APIs, RAG, LangChain | |
| **Frontend** | React, Next.js, Tailwind | |
| **CS fundamentals** | DSA, OS, DBMS, CN, System Design basics | |
| **Creative: Video** | Premiere Pro, After Effects, DaVinci Resolve, CapCut | Links to /video |
| **Creative: Photo** | Lightroom, Photoshop, camera body/lens | Links to /photography |

Each item can link to the project where it was used. That is proof, not just a claim.

---

## 4. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 15 (App Router) + TypeScript** | SSG for speed and SEO, and it shows modern skills |
| Styling | **Tailwind CSS v4** with CSS variables from the design tokens | Token-first, matches the JAB.DEV rules |
| Animation | **GSAP + ScrollTrigger** (scroll and text), **Motion (Framer Motion)** (component and page transitions) | Industry standard for this style of site |
| Smooth scroll | **Lenis** | The buttery feel josesentis-style sites have |
| Content | **MongoDB Atlas (M0 free)**, edited through the custom **Admin CMS** (Section 17). JSON in `/content` is only seed data | Everything editable without touching code |
| Auth (admin) | **Auth.js (NextAuth v5)** with GitHub login, allow-listed to Sanjay's account + email magic link as backup | No passwords stored |
| Media storage | **Cloudflare R2** (10 GB free, zero egress) for images, PDFs, video previews and video masters | Uploads go direct from the admin to R2 via presigned URLs |
| Video hosting | **Bunny Stream** (cheap, HLS adaptive, original kept) or **Cloudflare Stream** / **Mux**. Fallback: YouTube unlisted embeds | See 8.1. Never commit video files to git |
| Images | `next/image` + **Cloudinary** or Bunny Storage (AVIF/WebP auto) | Fast photography grid with the originals preserved |
| Contact form | Next.js Route Handler → **Resend** email + Zod validation + honeypot + rate limit (Upstash Redis) | Shows real backend skill on a "frontend" site |
| Analytics | **Umami** or Vercel Analytics | Privacy-friendly, same as josesentis |
| Deploy | **Vercel** | Free tier, preview URLs per branch |
| Quality | ESLint, Prettier, Lighthouse CI, Playwright smoke tests | |

**Backend showcase idea (optional, Phase 3):** a small `/api/stats` endpoint that pulls live GitHub contribution count and LeetCode solved count, cached in Redis for 6h. It's a real backend feature that recruiters can see working.

---

## 5. Design system: JAB.DEV adapted for this portfolio

### 5.1 Fixes to the extracted JAB.DEV file (apply these, don't copy it blindly)
| Issue in extract | Fix |
|---|---|
| `--bg` defined twice (`#10110F` and `#F2F0E8`) | Split into `--color-ink` (dark) and `--color-paper` (light) |
| Font stack includes `Apple Color Emoji`, `Times New Roman` (scraper noise) | Use the 3-family stack in 5.3 |
| `text-xs: 9px` fails readability | Raise to **12px** minimum |
| 21-step spacing scale with odd values (13px, 247px) | Normalise to a 4px base scale (5.4) |
| 12 random line heights | Use 3 ratios: 1.0 (display), 1.2 (headings), 1.55 (body) |
| `duration-fast: none` | Define a motion scale (5.6) |
| E-commerce principles ("Trust signals first") | Re-read for a portfolio: proof before claims, one CTA per view, perceived speed |

### 5.2 Colour tokens
```css
:root {
  --color-ink:        #10110F;  /* primary dark background */
  --color-paper:      #F2F0E8;  /* light background / text on dark */
  --color-accent:     #C7FF3E;  /* lime: CTAs, active states, cursor, highlights ONLY */
  --color-muted:      #9B9D95;  /* secondary text, metadata */
  --color-white:      #FFFFFF;  /* rare, on-video text */
  --color-line:       rgb(242 240 232 / 0.25);  /* from shadow-sm, used for hairlines */
  --color-error:      #FF5A4E;  /* form errors ONLY (JAB.DEV: no red elsewhere) */
}
```
- **Default theme: dark** (ink background, paper text). Optional light toggle that swaps ink and paper.
- Accent lime covers **at most ~5% of any screen**: CTA, focus ring, active nav dot, cursor, the availability dot.
- Contrast: paper on ink is about 16:1, muted on ink about 6.9:1 (passes AA), and ink on lime passes AAA. **Never put lime text on paper** (it fails).

### 5.3 Typography
| Role | Font | Free source | Usage |
|---|---|---|---|
| Display | **Clash Display** (600/700) | Fontshare | Uppercase hero, section titles, project names in the list |
| Body | **Satoshi** (400/500) | Fontshare | Paragraphs, UI |
| Mono | **IBM Plex Mono** (400/500) | Google Fonts (from the JAB.DEV stack) | Numbers `01`, metadata, tags, dates, nav subtitles |

Self-host with `next/font/local`. Use `font-display: swap`.

| Token | Size (mobile → desktop, `clamp`) | Line height |
|---|---|---|
| text-xs | 12px | 1.4 |
| text-sm | 14px | 1.5 |
| text-base | 16px → 17px | 1.55 |
| text-lg | 20px | 1.4 |
| text-xl | 22px → 28px | 1.25 |
| text-2xl | 32px → 38px | 1.15 |
| text-3xl | 40px → 50px | 1.1 |
| text-display | 56px → 160px (`clamp(3.5rem, 11vw, 10rem)`) | 0.92 |

Weights: 400 · 500 · 600 · 700 only. Sentence case everywhere **except** display headings and footer statement (uppercase, like josesentis).

### 5.4 Spacing (4px base)
`space-1:4 · space-2:8 · space-3:12 · space-4:16 · space-5:20 · space-6:24 · space-8:32 · space-10:40 · space-12:48 · space-16:64 · space-20:80 · space-26:104 · space-32:128 · space-40:160`
Section vertical padding: `space-20` mobile, `space-32` desktop. Page gutter: 20px mobile, 40px desktop. Grid: 12 columns, 24px gap.

### 5.5 Shape and elevation
- `radius-bubble: 22px 22px 22px 5px` → tooltips, the "copy email" toast, chat-style notes
- `radius-pill: 999px` → buttons, tags, availability badge
- `radius-full: 50%` → cursor, avatar, icon buttons
- Cards and media: **0 radius** (sharp, editorial). No other radius values.
- `shadow-sm` / `shadow-md` = hairline rings for cards and inputs; `shadow-lg` = lightbox/modal only.

### 5.6 Motion tokens
```css
--ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
--ease-in-out:   cubic-bezier(0.65, 0, 0.35, 1);
--dur-fast: 150ms;   /* hover colour, focus */
--dur-base: 400ms;   /* UI transitions */
--dur-slow: 800ms;   /* reveals, menu */
--dur-page: 1000ms;  /* page transitions */
```
Respect `prefers-reduced-motion`: turn off smooth scroll, cursor follow, text splitting and parallax. Keep opacity fades at 150ms.

---

## 6. Design rules: "should not look like AI"

**Do**
- Use real photos of Sanjay, real screenshots, real numbers.
- Write specific copy: "Cut API p95 from 800ms to 120ms with Redis caching", not "Built scalable solutions".
- Use asymmetric editorial layouts, large type, lots of empty space, hairline dividers, mono metadata.
- Keep one accent colour, and use it sparingly.
- Add small human details: local time clock, "currently listening", hand-picked favourite photo, a 404 joke.
- Write copy in your own voice. Read it aloud. If it sounds like a LinkedIn post, rewrite it.

**Don't**
- Purple/blue gradient blobs, glassmorphism cards, glowing orbs, particle backgrounds
- Generic 3-column "feature cards" with emoji or Lucide icons
- "Hi 👋 I'm a passionate full-stack developer" heroes
- Typewriter effect cycling through job titles
- AI-generated avatars or stock illustrations
- Centered-everything layouts with identical section rhythm
- Rounded-2xl everything with drop shadows
- Using every animation at once. Motion should guide the eye, not decorate.

---

## 7. Motion and interaction spec (josesentis.com reference)

### 7.1 Global
- **Smooth scroll:** Lenis, `lerp: 0.1`, disabled on touch devices.
- **Custom cursor (desktop only):** 12px paper dot. It grows to 80px on project rows / media tiles, shows a label (`VIEW`, `PLAY`, `OPEN`) and uses `mix-blend-mode: difference`. Hidden on touch, reduced-motion and keyboard nav.
- **Page transitions:** an ink panel wipes up (`--dur-page`, `--ease-in-out`), the new page title fades in, the panel wipes away. Use Motion `AnimatePresence` in the App Router template.
- **Overlay menu:** full-screen ink panel. Links stagger in from `y: 100%` with clipped masks (60ms stagger). Socials go in the bottom row. `Close` sits top-right. Esc closes it and focus is trapped.

### 7.2 Loader (first visit only)
A mono counter from `000` to `100` and the wordmark `SANJAY T` revealing letter by letter, then the panel slides up into the hero. Max 1.2s. Skip if there is a `sessionStorage` flag.

### 7.3 Text reveals
- Display headings split into lines (GSAP SplitText or a CSS-mask approach). Each line slides from `y: 110%` inside an `overflow: hidden` wrapper, with a 80ms stagger, triggered at 85% viewport.
- Paragraph "statement" sections: word opacity scrubs from 0.15 to 1 as you scroll.

### 7.4 Numbered project list (the signature element)
```
01   PROJECT NAME ........................ NODE · REDIS · DOCKER    2026
02   PROJECT NAME ........................ SPRING · POSTGRES        2025
```
- Each row is a full-width link with a hairline divider. Number and metadata are in mono, the name is in display uppercase.
- **Hover:** row text goes `muted → paper` and the other rows dim to 30%. A **floating 16:10 preview** (image or muted video loop) follows the cursor with lerp smoothing (0.12). The preview crossfades between projects without blinking.
- **Click:** the preview expands to fill the screen (shared-layout transition) and the case study page opens.
- **Mobile:** no floating preview. Each row expands an inline 16:10 thumbnail on tap. A second tap navigates.

### 7.5 Micro-interactions
- Buttons: the label rolls up and is replaced by a duplicate (text roll), and the pill fills with lime from the bottom.
- Links: the underline draws in from the left on hover and out to the right on leave.
- Copy email: click → toast in `radius-bubble` "Copied ✓", auto-dismiss after 2s, `aria-live="polite"`.
- Magnetic effect (8px max) only on the primary CTA and menu button. Don't put it on everything.

### 7.6 Placeholders for the extra references to come
> More reference sites for **video animation**, **project animation** and an **"animated best"** reference will be added here. Until then, use 7.1–7.5. When the references arrive, add sections **7.7 Video page motion**, **7.8 Project page motion** and **7.9 Hero signature animation**, and update the affected components only.

---

## 8. Creative pages: technical spec

### 8.1 Video editing page (`/video`)

**Layout**
- Filter tabs (JAB.DEV style): `All · Reels · Short films · Ads · Music videos · Events · YouTube`
- Grid: desktop 3 columns (16:9 tiles), with 9:16 reels spanning 2 rows (a bento-style mixed grid). Tablet 2 columns, mobile 1 column.
- Each tile shows a poster image, title (display), category + duration (mono), and a role chip (`Edit · Colour · Sound`).

**Hover behaviour (desktop)**
1. Hover → a **separate preview file** plays **muted** and loops (browsers block autoplay with sound; muted is required).
2. Leave → pause and reset to the poster with a 300ms fade.
3. The cursor changes to a `PLAY` label.

**Open behaviour (click / Enter)**
1. A full-screen lightbox opens (`shadow-lg`, ink at 95% opacity backdrop).
2. The full video plays **with sound** (allowed because the click is a user gesture), in **original quality** through adaptive HLS. The highest rendition equals the uploaded master. Add a quality selector including "Original".
3. Controls: play/pause, scrub, volume, mute, fullscreen, quality, Esc to close, ←/→ for previous/next video, Space to play/pause.
4. Credits panel: client, role, software, year.
5. The URL updates to `/video?v=slug` so any video can be shared directly.

**Mobile**
- No hover. The preview autoplays muted when the tile is ≥60% in view (IntersectionObserver), and only one plays at a time. Tap opens the lightbox with sound.

**Media pipeline per video (3 files)**
| File | Spec | Purpose |
|---|---|---|
| `poster.avif` | 1280px wide, first good frame | Instant display, LCP-safe |
| `preview.mp4` | 4–6 s best moment, 480p–720p, H.264, no audio, ~300–800 KB, `-movflags +faststart` | Hover loop |
| Master | Upload the original export to Bunny Stream / Cloudflare Stream | Full playback, HLS adaptive up to original resolution |

FFmpeg to make a preview:
```bash
ffmpeg -ss 00:00:05 -t 5 -i master.mp4 -vf "scale=-2:720" -an -c:v libx264 -crf 28 -preset veryfast -movflags +faststart preview.mp4
```
- **Never put masters in git or `/public`.** That makes the repo too heavy and Vercel bandwidth limits will hit.
- `preload="none"` on all previews; load on first `pointerenter` or when in view.

### 8.2 Photography page (`/photography`)
- Filter tabs: `All · Portrait · Street · Event · Nature · Product · Architecture`
- **Masonry grid** that keeps each image's original aspect ratio (no cropping). 3 columns desktop, 2 tablet, 1–2 mobile.
- Hover: the image scales to 1.03 over 600ms, and an EXIF strip in mono slides up (`35mm · f/1.8 · 1/250 · ISO 200`).
- Click → lightbox with the **full-resolution original** (progressive: blur placeholder → 2560px AVIF → original on zoom). Pinch and scroll zoom, ←/→, swipe on mobile, Esc.
- Optional "Download original" toggle per photo (off by default).
- Images served through Cloudinary/Bunny with auto format and width. Blur data URLs are generated at build time.
- Right-click is not blocked (it's hostile and pointless). Add a subtle © watermark only in the lightbox, if wanted.

### 8.3 Home page teasers
- Video strip: 3–4 featured tiles, with the same hover-play component reused.
- Photo strip: a horizontal drag carousel of 6 featured frames, with a `See all frames →` link.
- Both link to their own pages. The nav also links to both pages directly.

### 8.4 Live websites page (`/sites`)
- One row or card per site: browser-frame screenshot (desktop + mobile view), site name, client/personal, year, role (design, frontend, backend, deployment), stack chips, status badge (`● Live` in lime / `Archived` in muted).
- **Hover (desktop):** the screenshot scrolls slowly from top to bottom inside the frame (a tall full-page screenshot animated with `object-position`). The cursor label becomes `VISIT`.
- **Click:** opens the site in a new tab (`rel="noopener"`). A secondary `Case study →` link opens if one exists.
- Don't embed live sites in iframes on the listing page. It's slow, and many sites block iframes. Use screenshots, regenerated at build time with Playwright (`scripts/capture-sites.ts`) so they stay current.
- A monthly GitHub Action pings each URL and flags any site that's down, so no dead links reach a recruiter.
- Starter list: aarnavstructura.in (Aarnav Structura), plus the others Sanjay adds in `sites.json`.

### 8.5 Project reports page (`/reports`)
- **Major project first**, shown as a featured block: cover page, title, team, guide, year, abstract, keywords, `Read online` + `Download PDF` + `Slides` + `GitHub` + `Demo video`.
- Other reports below as a list: mini project, internship report, seminar report, technical papers. Each row has type, year, page count, size.
- **Viewer (`/reports/[slug]`):** in-browser PDF viewer (`react-pdf` / pdf.js) with page thumbnails, search, zoom, and keyboard ←/→ for pages. A table of contents comes from the PDF outline.
- PDFs are stored on Bunny/Cloudinary storage, not in git if over 5 MB. Compress first (`ghostscript -dPDFSETTINGS=/ebook`), keep the original for download.
- Remove personal data before upload: phone numbers, USNs, signatures, and anything the college marks confidential.
- Link each report to its project page in `/work`, and each project to its report.

### 8.6 GitHub section
- `/api/stats` pulls from the GitHub GraphQL API (token in env only): contribution calendar, pinned repos, stars, top languages. Cache in Upstash Redis for 6 hours.
- Render the contribution heatmap in the brand palette: ink → muted → lime. Don't use the third-party stats card images (generic look, slow).
- Pinned repo cards: name, description, language, stars, last updated, `View repo ↗`.
- The repo README for this portfolio itself should be clean, since recruiters will open it.

### 8.7 Enquiry form + contact backend
Two entry points share one backend: a **Contact** form (general messages) and an **Enquiry** form (work or hiring requests).

**Enquiry form fields**
| Field | Type | Rule |
|---|---|---|
| Name | text | required, 2–80 chars |
| Email | email | required, valid |
| Phone / WhatsApp | tel | optional, Indian format |
| Enquiry type | select | `Hiring / Job role` · `Internship` · `Freelance web/backend project` · `Video editing` · `Photography` · `Collaboration` · `Other` |
| Company / Organisation | text | optional |
| Budget (for freelance) | select | `< ₹10k` · `₹10k–25k` · `₹25k–50k` · `₹50k+` · `Not sure`. Shown only for freelance, video and photo types |
| Timeline | select | `ASAP` · `2–4 weeks` · `1–3 months` · `Flexible` |
| Message | textarea | required, 20–2000 chars |
| Attachment | file | optional: JD/brief, PDF/DOCX, ≤5 MB, uploaded to storage (not email) |
| Consent | checkbox | required: "OK to contact me about this enquiry" |
| Honeypot | hidden | must stay empty |

**Backend (shows Sanjay's backend skills, so build it properly)**
- `POST /api/enquiry` and `POST /api/contact` as Next.js Route Handlers. Optionally split them into a small **Express + MongoDB** service on Render to show MERN.
- **Validation:** Zod schema shared by the client and server.
- **Storage:** MongoDB Atlas (free tier) `enquiries` collection: `{ _id, type, name, email, phone, company, budget, timeline, message, attachmentUrl, status: 'new'|'replied'|'closed', ip_hash, userAgent, createdAt }`. Hash the IP, never store it raw.
- **Email:** Resend sends (1) a notification to Sanjay with all fields and (2) an auto-reply to the sender: "Got it. I reply within 24–48 hours." Sent from a verified domain (`hello@sanjay.dev`).
- **Spam protection:** honeypot + Cloudflare Turnstile (free, no annoying puzzles) + Upstash rate limit (5/hour/IP) + minimum time-to-submit check (≥3s).
- **Optional admin:** `/admin/enquiries`, protected by an env-based password or GitHub OAuth (NextAuth). It shows a table with a status filter and lets you mark enquiries replied. Mark it `noindex`.
- **Optional:** a WhatsApp click-to-chat button (`wa.me` link) next to the email.

**UX states:** idle → validating (inline errors in `--color-error`) → submitting (button spinner, disabled) → success (form replaced by a confirmation panel in `radius-bubble`) → server error (keep the data, show a retry button and the email as fallback). Every state is announced through `aria-live`.

---

## 9. Content schemas (TypeScript)

```ts
// /content/types.ts
export type Project = {
  slug: string; title: string; year: number; semester?: string;
  type: 'academic' | 'personal' | 'freelance' | 'hackathon' | 'internship';
  oneLiner: string; problem: string; role: string;
  stack: string[]; architecture?: string; challenge: string;
  results: string[]; featured: boolean; order: number;
  links: { live?: string; github?: string; video?: string };
  cover: string; previewVideo?: string; gallery: string[];
  categories: ('backend' | 'fullstack' | 'ai' | 'devops' | 'frontend')[];
};

export type Education = {
  level: 'school' | 'puc' | 'degree'; institution: string; board: string;
  start: number; end: number; score?: string; highlights: string[];
};

export type Experience = {
  company: string; role: string; start: string; end: string | 'Present';
  bullets: string[]; stack: string[]; link?: string;
};

export type Skill = {
  name: string; group: 'languages'|'backend'|'databases'|'devops'|'ai'|'frontend'|'fundamentals'|'video'|'photo';
  level: 'daily' | 'comfortable' | 'familiar'; usedIn?: string[]; // project slugs
};

export type VideoWork = {
  slug: string; title: string; client?: string; year: number;
  category: 'reel'|'short-film'|'ad'|'music-video'|'event'|'youtube';
  roles: ('edit'|'colour'|'sound'|'motion')[]; software: string[];
  duration: string; aspect: '16:9'|'9:16'|'1:1'|'4:5';
  poster: string; preview: string; streamId: string; featured: boolean;
};

export type Photo = {
  id: string; title?: string; category: string; src: string;
  width: number; height: number; blurDataURL: string;
  exif?: { camera?: string; lens?: string; focal?: string; aperture?: string; shutter?: string; iso?: number };
  location?: string; year: number; featured: boolean; downloadable?: boolean;
};

export type LiveSite = {
  slug: string; name: string; url: string; client?: string; year: number;
  roles: ('design'|'frontend'|'backend'|'deployment'|'seo')[]; stack: string[];
  status: 'live' | 'archived'; screenshotDesktop: string; screenshotMobile: string;
  projectSlug?: string; featured: boolean;
};

export type Report = {
  slug: string; title: string; kind: 'major-project'|'mini-project'|'internship'|'seminar'|'paper';
  year: number; team?: string[]; guide?: string; abstract: string; keywords: string[];
  pdf: string; pages: number; sizeMB: number; cover: string;
  slides?: string; demoVideo?: string; github?: string; projectSlug?: string;
};

export type Achievement = { title: string; issuer: string; date: string; link?: string; kind: 'cert'|'hackathon'|'award'|'publication' };
```

---

## 10. Folder structure
```
/app
  layout.tsx            fonts, Lenis provider, cursor, menu, analytics
  template.tsx          page transition wrapper
  page.tsx              Home
  work/page.tsx  work/[slug]/page.tsx
  about/page.tsx  video/page.tsx  photography/page.tsx
  resume/page.tsx  contact/page.tsx  not-found.tsx
  api/contact/route.ts  api/stats/route.ts
  admin/                (protected) layout.tsx, page.tsx (dashboard), settings/, home/, nav/, about/,
                        education/, experience/, skills/, projects/, sites/, reports/, videos/,
                        photos/, achievements/, labs/, resume/, media/, enquiries/, seo/, account/
  api/admin/*           CRUD + upload-url + revalidate (all session-checked)
  api/auth/[...nextauth]/route.ts
/models                 Mongoose models (Section 17.5)
/components
  /admin     Sidebar, DataTable, EditPanel, MediaPicker, Uploader, SortableList, RichText, StatusBadge
  /ui        Button, Tag, Badge, Link, Toast, Tabs, Accordion
  /layout    Header, Menu, Footer, Cursor, Loader, PageTransition, SmoothScroll
  /sections  Hero, Statement, Stats, ProjectList, Capabilities, Timeline, Currently, ContactCTA
  /media     HoverVideo, VideoLightbox, PhotoMasonry, PhotoLightbox, FloatingPreview
/content     profile.json projects/*.mdx education.json experience.json skills.json videos.json photos.json achievements.json
/lib         motion.ts (GSAP setup), tokens.ts, seo.ts, utils.ts
/styles      globals.css (tokens as CSS variables)
/public      fonts/, og/, resume/Sanjay-T-Resume.pdf, favicon
```

---

## 11. Component guideline template (JAB.DEV authoring workflow)
Use this for every component in `/components/ui` and `/components/media`:
1. **Overview.** Purpose, when to use it, when not to use it.
2. **Tokens.** Every colour, space, type and radius token it uses. No raw values.
3. **Anatomy and variants.** Named parts, variant matrix, behaviour at 360px and 1920px.
4. **States.** Default, hover, focus-visible, active, disabled, loading, error, empty.
5. **Interactions.** Keyboard (Tab, Enter, Esc, arrows), pointer, touch, and long content / overflow / truncation.
6. **Accessibility.** ARIA, contrast, focus management, screen reader output.
7. **Content.** Copy length, tone, capitalisation.
8. **Anti-patterns.** At least one concrete misuse example.

Example for **HoverVideo** states: `idle (poster)` → `loading (poster + 1px lime progress line)` → `playing (muted loop)` → `error (poster + "Preview unavailable" mono)` → `reduced-motion (poster only, no autoplay)`.

---

## 12. Non-functional requirements

### 12.1 Performance budget
| Metric | Target |
|---|---|
| Lighthouse Performance (mobile) | ≥ 90 |
| LCP | < 2.0 s |
| CLS | < 0.05 |
| INP | < 200 ms |
| Home JS (gzipped) | < 180 KB |
| Initial page weight (excluding lazy media) | < 1 MB |

Load GSAP plugins dynamically per page. Lazy-load all media below the fold. Use AVIF images with explicit width/height.

### 12.2 Accessibility (pass/fail)
- [ ] All interactive elements are reachable and usable by keyboard. Focus ring: 2px lime, 2px offset, ≥3:1 contrast
- [ ] Skip-to-content link
- [ ] Lightboxes: `role="dialog"`, `aria-modal`, focus trap, return focus on close, Esc closes
- [ ] Videos: captions where there is dialogue. Every hover preview also works on focus
- [ ] All images have meaningful alt text. Decorative images use `alt=""`
- [ ] `prefers-reduced-motion` honoured (5.6)
- [ ] Text contrast ≥ 4.5:1 (body), ≥ 3:1 (display ≥ 24px)

### 12.3 SEO
- Metadata per page. OG images generated with `next/og` in the brand style.
- JSON-LD: `Person` (name, jobTitle, alumniOf MITE, sameAs socials), `CreativeWork` for projects, `VideoObject` for videos.
- `sitemap.xml`, `robots.txt`, canonical URLs.
- Title format: `Sanjay T — Backend Engineer | Project Name`.

### 12.4 Security (contact API)
Zod validation, honeypot field, Upstash rate limit (5/hour/IP), Resend API key kept only in env, no PII in URLs.

---

## 13. Writing tone (JAB.DEV "persuasive, benefit-driven" adapted)
- Confident, specific, first person, active voice.
- Show impact first, then the stack: "Built a ticket-booking API handling 1k concurrent users (Node, Redis, Postgres)."
- Headlines: max 6 words. Body paragraphs: max 3 sentences.
- Sentence case for UI. UPPERCASE only for display headings and the footer statement.

---

## 14. Build plan for Claude in VS Code (phase by phase)

> Run each phase as a separate prompt. Review in the browser before moving to the next one. Commit after every phase.

**Phase 0: Setup**
> "Read PORTFOLIO_SPEC.md. Scaffold Next.js 15 + TypeScript + Tailwind v4 + ESLint/Prettier. Add the tokens from Section 5 to globals.css as CSS variables mapped into the Tailwind theme. Self-host Clash Display, Satoshi and IBM Plex Mono. Build a /styleguide page that shows every token. No content yet."

**Phase 1: Content layer**
> "Create /content with the schemas from Section 9 and typed loaders in /lib. Fill it with my real data from the content files (no lorem ipsum)."

**Phase 2: Layout shell and motion foundation**
> "Build Header, overlay Menu, Footer, Cursor, Lenis SmoothScroll, PageTransition and Loader per Section 7.1–7.2. Respect reduced motion. Keyboard-test the menu."

**Phase 3: Home page**
> "Build the Home sections in the order of Section 3.3. The ProjectList with FloatingPreview (Section 7.4) is the priority. Make it feel premium and editorial, not like a template."

**Phase 4: Work and case studies**
> "Build /work with filter tabs and /work/[slug] case study pages: hero media, problem, role, architecture diagram slot, challenge, results, gallery, next-project link."

**Phase 5: Video page**
> "Build HoverVideo and VideoLightbox per Section 8.1: muted hover previews, full playback with sound and original-quality HLS (Bunny Stream / hls.js), keyboard controls, mobile in-view autoplay, URL sharing."

**Phase 6: Photography page**
> "Build PhotoMasonry and PhotoLightbox per Section 8.2: blur placeholders, EXIF hover strip, zoom, swipe, keyboard."

**Phase 7: About, Resume, Contact**
> "Build /about (bio, education timeline from school, experience, skills per 3.4, achievements), /resume (web version + PDF), and /contact plus the Enquiry form and backend per 8.7 (MongoDB, Resend, Turnstile, rate limit, optional admin)."

**Phase 7b: Sites, Reports, GitHub**
> "Build /sites with the screenshot-capture script and hover-scroll frames (8.4), /reports with the PDF viewer and the major project featured (8.5), and the GitHub snapshot via /api/stats with Redis caching (8.6)."

**Phase 7c: Admin CMS (do this BEFORE filling content)**
> "Build the admin per Section 17: Auth.js GitHub login allow-listed to one account, the dashboard, CRUD for every collection, the media library with R2 presigned and multipart uploads, ffmpeg.wasm poster/preview generation, drag-to-reorder, draft/publish, and on-demand revalidation. Then switch every public page to read from MongoDB."

> Recommended order: Phase 0 → 1 → **7c (admin)** → 2 → 3 … so all content is entered through the admin from day one.

**Phase 8: Polish and QA**
> "Run through the Definition of Done in Section 15. Fix every Lighthouse and a11y issue. Test at 360px and 1920px. Add SEO and JSON-LD (12.3)."

**Phase 9: Extra animation references**
> "Here are the new references for video/project/hero animation: [links]. Add Sections 7.7–7.9 to the spec, then update only the affected components."

---

## 15. Definition of Done
- [ ] Every page renders with real content. Zero lorem ipsum.
- [ ] All visual values use tokens. Zero hardcoded hex/px in components.
- [ ] All states are defined for every interactive component (hover, focus-visible, active, disabled, loading, error, empty).
- [ ] The whole site is navigable by keyboard alone.
- [ ] Hover video previews work on desktop, the in-view fallback works on mobile, and the lightbox plays with sound in original quality.
- [ ] The photography lightbox serves full-resolution originals.
- [ ] Every live site link works, and screenshots are current.
- [ ] Every report opens in the viewer and downloads, with personal data removed.
- [ ] GitHub data loads from the cache, with a graceful fallback if the API fails.
- [ ] Tested on Chrome, Safari (iOS) and Firefox at 360px, 768px, 1440px and 1920px.
- [ ] Lighthouse ≥ 90 on all four categories (mobile).
- [ ] Reduced-motion mode is checked manually.
- [ ] The enquiry and contact forms save to MongoDB, send the notification and the auto-reply, and block spam (honeypot, Turnstile, rate limit).
- [ ] The resume PDF is current and the download works.
- [ ] OG image, favicon and a custom 404 are in place.
- [ ] Deployed on Vercel/Cloudflare with the custom domain and HTTPS.
- [ ] Every public text, image, video, PDF and link is editable from /admin, and changes go live within a minute.
- [ ] /admin rejects every account except Sanjay's (tested with a second GitHub account), and every admin API route checks the session.
- [ ] Uploads: a 1 GB video uploads with resumable progress, and the poster + preview are auto-generated.
- [ ] Copy reviewed: no filler phrases from Section 6 "Don't".

---

## 17. Admin CMS (`/admin`): everything editable

### 17.1 Rules
- **Every word, image, video, PDF, link and section shown on the public site is editable from the admin.** Nothing content-related is hard-coded.
- Only Sanjay can log in (GitHub OAuth, allow-list of 1 user ID + email). `/admin` is `noindex`, rate-limited, and checks the session on every API call (server-side, not just the UI).
- Saving content triggers `revalidatePath()` / `revalidateTag()`, so the public site updates in seconds while staying static and fast.
- Every item has **Draft / Published** status, a **Featured** toggle, **drag-to-reorder**, **Preview** (opens the public page in draft mode) and **soft delete** (30-day trash).

### 17.2 Dashboard home
| Widget | Data |
|---|---|
| Enquiries | New / this week / total, latest 5 with status |
| Content counts | Projects, videos, photos, sites, reports (published vs draft) |
| Storage | R2 used vs 10 GB free limit (warn at 80%) |
| Site health | Last deploy, broken live-site links (from the monthly check), last GitHub sync |
| Traffic | Visits, top pages, top referrers (Umami / Vercel Analytics embed) |
| Quick actions | `+ Project` `+ Video` `+ Photos` `+ Report` `Upload resume` |

### 17.3 Admin sections (sidebar)
| Section | What's editable |
|---|---|
| **Dashboard** | 17.2 |
| **Site settings** | Name, wordmark, role headline, availability status + location badge, email, phone, WhatsApp, social links, domain, favicon, OG default image, analytics ID, maintenance mode |
| **Home page builder** | Toggle each Home section on/off, reorder sections, edit hero H1/subline/CTA labels and links, stats numbers, "worked with" logos, "Currently" lines, footer statement |
| **Navigation** | Menu items, order, mono subtitles (auto-counts or custom text) |
| **About** | Short bio, long bio, portraits (+ expression photos), intro video |
| **Education** | School → PUC → B.E. entries (CRUD, reorder) |
| **Experience** | Roles, dates, bullets, stack |
| **Skills** | Groups, items, level (daily/comfortable/familiar), "used in" project links |
| **Projects** | All project fields (Section 9), cover, gallery, preview video, case-study rich-text editor (TipTap) with images and code blocks, linked report and live site |
| **Live sites** | URL, client, roles, stack, status, "Recapture screenshot" button |
| **Reports** | PDF upload, cover (auto from page 1), abstract, team, guide, slides, linked project |
| **Video editing** | Upload master → auto poster + 5s preview (ffmpeg.wasm in the browser) or upload your own; title, category, roles, software, aspect, client, featured |
| **Photography** | Bulk upload (drag 50 files at once), auto-read EXIF + dimensions + blur placeholder, category, location, downloadable toggle, reorder grid |
| **Achievements** | Certs, hackathons, awards, with credential links and files |
| **Labs** | Open-source cards |
| **Resume** | Upload new PDF (old versions kept), toggle which version is live |
| **Media library** | All uploaded files: search, filter by type, see usage ("used in 2 projects"), replace a file everywhere, delete unused |
| **Enquiries inbox** | Table with filters (type, status, date), open detail, attachments, mark New/Replied/Closed, notes, reply via mailto, export CSV |
| **SEO** | Per-page title/description/OG image, sitemap toggle per item |
| **Account / security** | Active sessions, sign out everywhere, audit log of edits |

### 17.4 Upload pipeline (free route)
1. The admin asks `/api/admin/upload-url` for a presigned R2 URL (checks the session, type and size).
2. The browser uploads **directly to R2** (multipart for files over 100 MB, with resumable progress bar). Large videos never pass through the server.
3. Images: the server creates AVIF/WebP sizes (sharp) + blur placeholder + EXIF, and stores metadata in MongoDB.
4. Videos: the browser makes `poster.avif` + `preview.mp4` (5s, 720p, muted) with ffmpeg.wasm before upload. The master is stored untouched in R2 and played as **original-quality progressive MP4** in the lightbox (no transcoding cost).
5. PDFs: page-1 thumbnail generated, page count and size saved.
6. Limits: images ≤ 50 MB, PDFs ≤ 50 MB, video masters ≤ 2 GB each (configurable).

> **Storage maths:** R2 free = 10 GB. 60 photos (~0.6 GB as optimised originals) + PDFs (~0.2 GB) + previews (~0.1 GB) leaves ~9 GB for video masters, roughly 15–25 edits at 1080p. Beyond that, R2 costs about ₹1.3 per GB per month, or switch video playback to Bunny Stream / YouTube unlisted for the long ones.

### 17.5 Data models (MongoDB collections)
`settings` (single document) · `homeSections` · `navItems` · `profile` · `education` · `experience` · `skills` · `projects` · `sites` · `reports` · `videos` · `photos` · `achievements` · `labs` · `resumes` · `media` · `enquiries` · `auditLog` · `users` (admin allow-list)

Every collection gets: `status: 'draft'|'published'`, `order: number`, `featured: boolean`, `createdAt`, `updatedAt`, `deletedAt?`. The TypeScript types in Section 9 become Zod schemas shared by the admin forms, the API and the public pages.

### 17.6 Admin UI
- Same tokens as the public site, but in a calmer dense layout: left sidebar, data tables, slide-over edit panels.
- Built with shadcn/ui components restyled to the tokens, TanStack Table, React Hook Form + Zod, dnd-kit for reordering, TipTap for rich text.
- Autosave drafts every 10s, an unsaved-changes warning, undo on delete (toast).
- Works on mobile, so Sanjay can upload photos straight from his phone.

---

## 18. Free domain + free hosting setup

### 18.1 Domain options
| Option | Cost | Notes |
|---|---|---|
| **GitHub Student Developer Pack** (Sanjay qualifies with his MITE email) | Free for year 1 | Partner offers include a free .TECH domain, and Name.com/Namecheap domain offers. Renewal is paid after year 1 (~₹800–2,500/year depending on TLD). Best for a professional look: `sanjayt.tech` |
| **is-a.dev** subdomain | Free forever | `sanjay.is-a.dev`, registered via a GitHub pull request. Fine for developers, less premium than your own domain |
| Platform subdomain | Free forever | `sanjayt.pages.dev` (Cloudflare) or `sanjayt.vercel.app` |
| Paid `.dev` / `.in` | ~₹800–1,500/year | Buy at Cloudflare Registrar (sells at cost, no markup) for the cheapest renewals |

**Recommendation:** claim the free student domain now (`sanjayt.tech` or similar), put its DNS on Cloudflare, and before year 1 ends, decide whether to renew or move to a `.dev`. Avoid "free .tk/.ml" style domains. That service (Freenom) has shut down and those domains look like spam.

### 18.2 Free hosting stack (₹0/month to start)
| Need | Free service | Free limit (check current) |
|---|---|---|
| Website hosting | **Vercel Hobby** (easiest for Next.js) **or Cloudflare Workers/Pages** with the OpenNext adapter | Plenty for a portfolio. Vercel Hobby is for personal, non-commercial use, which a portfolio is |
| DNS + CDN + SSL | **Cloudflare** (free plan) | Unlimited |
| File storage (images, PDFs, videos) | **Cloudflare R2** | 10 GB storage, zero egress fees |
| Database | **MongoDB Atlas M0** | 512 MB (thousands of entries) |
| Emails (enquiries) | **Resend** | ~3,000 emails/month |
| Rate limit / cache | **Upstash Redis** | Free tier |
| Spam protection | **Cloudflare Turnstile** | Free |
| Business email (`hello@sanjayt.tech`) | **Cloudflare Email Routing** (receive, forwards to Gmail) + Gmail "Send as" through Resend SMTP | Free |
| Analytics | **Umami Cloud** free tier or Vercel Analytics | Free tier |
| Uptime check | **UptimeRobot** / GitHub Actions cron | Free |

**Pick one host:**
- **Vercel** = zero-config Next.js, best developer experience. **Recommended to start.**
- **Cloudflare** = everything (DNS, R2, hosting) in one dashboard, no bandwidth worries, but Next.js needs the OpenNext adapter and a little more setup.

---

## 16. Cost snapshot (monthly, INR, approximate)
| Item | Cost |
|---|---|
| Vercel Hobby or Cloudflare | ₹0 |
| Domain (student pack, year 1) | ₹0 (then ~₹800–2,500/year) |
| Cloudflare R2 (≤10 GB) | ₹0. Beyond that ~₹1.3/GB/month |
| MongoDB Atlas M0, Resend, Upstash, Turnstile, Email Routing | ₹0 |
| **Total, year 1** | **₹0/month** |
| Optional: Bunny Stream for long videos | ~₹100–400/month |

Check current pricing before signing up. Rates change.
