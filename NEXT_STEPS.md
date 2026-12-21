# NEXT STEPS: go live with MongoDB + Admin + Hosting

Do these in order. Each part has a ready prompt you can paste into Claude Code.

---

## 0. Run it locally (5 min)
```bash
cd portfolio-main
npm install
copy .env.example .env.local
npm run dev            # http://localhost:3000  ·  admin: http://localhost:3000/admin
```
Before your first Git commit, move or delete these yourself: `_certs_preview.png` and `Sanjay-Portfolio-Assets/*.tgz`. The assets folder is already git-ignored.

---

## 1. MongoDB Atlas (free, 10 min)
1. https://www.mongodb.com/cloud/atlas/register → sign up with Google.
2. **Create cluster** → **M0 Free** → AWS → **Mumbai (ap-south-1)** → name `portfolio` → Create.
3. **Database Access** → Add user → username `portfolio` → *Autogenerate password* → **copy it** → role *Read and write to any database*.
4. **Network Access** → Add IP → **Allow access from anywhere `0.0.0.0/0`** (Vercel needs this).
5. **Connect → Drivers** → copy the string, insert the password, and add `/portfolio` before `?`:
   ```
   MONGODB_URI="mongodb+srv://portfolio:PASSWORD@cluster0.xxxxx.mongodb.net/portfolio?retryWrites=true&w=majority"
   ```
6. In `.env.local` also set:
   ```
   ADMIN_EMAIL="sanjaykundakar16@gmail.com"
   ADMIN_PASSWORD="a-long-password-only-you-know"
   AUTH_SECRET="<run: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))">"
   ```
7. Restart `npm run dev` → open `/admin` → sign in → **Dashboard → Import seed data**.
   All content (settings, projects + GitHub repos, 11 certificates in your order, videos, skills, capabilities, education, experience, sites, report) is now in MongoDB and editable.

From here on, the **database is the source of truth**. `content/seed/*.json` is only the starting copy.

---

## 2. Cloudflare R2: storage for every upload (free 10 GB, 15 min)
1. https://dash.cloudflare.com → sign up → **R2** → Create bucket `sanjay-portfolio` (location: Asia-Pacific).
2. Bucket → **Settings → Public access → Allow** (r2.dev subdomain) → copy the URL → `R2_PUBLIC_URL`.
   (Later, connect `media.yourdomain` as a custom domain instead. It's faster and cached.)
3. Bucket → **Settings → CORS policy**:
   ```json
   [{ "AllowedOrigins": ["http://localhost:3000", "https://YOUR-DOMAIN", "https://*.vercel.app"],
      "AllowedMethods": ["PUT", "GET", "HEAD"], "AllowedHeaders": ["*"], "MaxAgeSeconds": 3600 }]
   ```
4. **R2 → Manage API tokens → Create** (Object Read & Write, this bucket) → put the values in `.env.local`:
   ```
   R2_ACCOUNT_ID=""  R2_ACCESS_KEY_ID=""  R2_SECRET_ACCESS_KEY=""  R2_BUCKET="sanjay-portfolio"  R2_PUBLIC_URL="https://pub-xxxx.r2.dev"
   ```
5. Restart. Every upload in /admin now goes straight to R2, and its URL is saved in MongoDB.

---

## 3. Make EVERYTHING admin + DB driven (Claude Code prompts)

Paste these one at a time into Claude Code (it reads CLAUDE.md + docs/PORTFOLIO_SPEC.md).

**3a. Move existing media to R2 and rewrite DB links**
> Write `scripts/migrate-media.mjs`: upload every file in `public/media/**` to Cloudflare R2 (same folder structure, correct Content-Type, Cache-Control `public, max-age=31536000, immutable`). Then go through every MongoDB collection and replace any `/media/...` string (including inside arrays) with `${R2_PUBLIC_URL}/media/...`. Add a dry-run flag. Keep `public/media/avatars/mark.webp` and the hero avatar local (they're tiny and load first).

**3b. Fast images (the main site loads quicker)**
> Make images fast:
> 1. In `/api/admin/upload`, when an image is uploaded, use `sharp` to also create AVIF + WebP versions at 640/1280/1920 wide (max quality 78) and a 24px blur placeholder. Save `{src, srcset, width, height, blur}` in the document.
> 2. Replace `<img>` with `next/image` for project covers, certificates, photos, about images and the capability characters. Use `sizes`, `placeholder="blur"`, and `priority` only on the hero character.
> 3. Add R2 / custom-domain hosts to `next.config.ts` `images.remotePatterns`.
> 4. Preload the hero avatar + header avatar in `app/layout.tsx`.
> 5. Lazy-load the Three.js laptop and the video tunnel only when near the viewport, and keep video previews ≤ 1 MB (`preload="none"` until visible).
> Target: Lighthouse mobile Performance ≥ 90, LCP < 2.5s.

**3c. Admin completeness**
> Upgrade the admin so everything is managed there:
> - **Media library** page: list all R2 files, upload many at once (drag & drop), copy URL, see where each file is used, delete unused.
> - **Drag-to-reorder** (dnd-kit) in every list instead of ▲▼.
> - **Home page builder** in Site settings: toggle and reorder home sections (hero, wave, statement, about, orgs, capabilities, skills, works, report, certifications, edits).
> - **Video upload**: auto-generate the poster from the video in the browser (canvas), plus an optional 5-second muted preview clip with ffmpeg.wasm.
> - **Reports**: upload the project report PDF → it appears in the flip-book automatically.
> - **Photos**: bulk upload with EXIF read (camera, lens, settings) automatically.
> - **SEO** fields per project + an OG image generated with `next/og`.
> - **Activity log** collection: who changed what, when.
> - Every save calls `revalidatePath` so the live site updates in seconds.

**3d. Security + spam**
> Harden for production: add Upstash Redis rate limiting to `/api/enquiry` and `/api/admin/login` (replace the in-memory maps), add Cloudflare Turnstile to the enquiry form (verify server-side), add security headers (CSP, X-Frame-Options, Referrer-Policy) in `next.config.ts`, and make admin sessions httpOnly + secure + 7-day expiry with a "sign out everywhere" button.

**3e. Missing pages**
> Build `/sites` (live websites with tall screenshots that scroll on hover) and `/reports` (list + the flip-book viewer per report), both from MongoDB, styled like the rest of the site.

---

## 4. Enquiry emails: Resend (free, 10 min)
1. https://resend.com → sign up → **API Keys** → create → `RESEND_API_KEY`.
2. After you own a domain: **Domains → Add** → add the DNS records it shows (in Cloudflare) → verify.
3. `.env.local`:
   ```
   RESEND_API_KEY="re_..."
   ENQUIRY_TO_EMAIL="sanjaykundakar16@gmail.com"
   ENQUIRY_FROM_EMAIL="Sanjay T <hello@yourdomain.tech>"
   ```
   Until the domain is verified, keep `onboarding@resend.dev` as the sender.

---

## 5. Domain (free for year 1)
- **GitHub Student Developer Pack** (apply with the MITE email, takes 1–7 days): https://education.github.com/pack
  → claim a free **.TECH** domain (e.g. `sanjayt.tech`) or a Name.com / Namecheap offer.
- Or free forever: `sanjay.is-a.dev` (register via a pull request at github.com/is-a-dev/register).
- Put the domain's DNS on **Cloudflare** (free): Add site → change the nameservers at the registrar.

---

## 6. Hosting: Vercel (free, 10 min)
1. Push to GitHub:
   ```bash
   git init && git add . && git commit -m "Portfolio v1"
   git branch -M main
   git remote add origin https://github.com/sanjayt2706/portfolio.git
   git push -u origin main
   ```
2. https://vercel.com → sign in with GitHub → **Add New → Project** → import `portfolio`.
3. **Environment Variables** → add every line from `.env.local` (MONGODB_URI, ADMIN_*, AUTH_SECRET, R2_*, RESEND_*).
4. **Deploy.** You get `portfolio-xxx.vercel.app`.
5. **Settings → Domains** → add `sanjayt.tech` → add the CNAME / A records Vercel shows in Cloudflare (proxy **off**, grey cloud, for the Vercel records).
6. Add the final domain to the R2 CORS list (step 2.3).

Every `git push` redeploys automatically. Content changes in /admin need no redeploy.

---

## 7. Final checklist
- [ ] /admin works on the live site, and editing a project shows up within seconds
- [ ] Uploading a video and a photo from the admin lands in R2 and appears on the site
- [ ] Enquiry form → appears in Admin → Enquiries + email arrives
- [ ] Lighthouse (mobile) ≥ 90 on Home
- [ ] Test on a real phone: hero, menu, tunnel, flip-book, footer
- [ ] Google Search Console → add domain → submit `/sitemap.xml` (ask Claude Code to generate `app/sitemap.ts`)
- [ ] Update resume + LinkedIn + GitHub profile with the new link

---

### Monthly cost
Vercel ₹0 · MongoDB Atlas M0 ₹0 · R2 (≤10 GB) ₹0 · Resend ₹0 · Cloudflare ₹0 · Domain ₹0 for year 1 → **₹0/month**
