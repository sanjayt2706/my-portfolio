# Sanjay T: Portfolio + Admin

Next.js 15 · Tailwind v4 · Motion · Lenis · MongoDB · Cloudflare R2 · Resend

## 1. Run it (5 minutes)
```bash
npm install
copy .env.example .env.local      # Windows (mac/linux: cp)
npm run dev
```
Open http://localhost:3000 for the site and http://localhost:3000/admin for the admin.

The site works immediately using `content/seed/*.json`. To **edit from the admin**, connect MongoDB (step 2).

## 2. MongoDB Atlas (free) setup
1. Go to https://www.mongodb.com/cloud/atlas/register and sign up (Google login is fine).
2. **Create a cluster** → choose **M0 Free** → provider AWS → region **Mumbai (ap-south-1)** → Create.
3. **Database Access** → Add new database user → username `portfolio` → *Autogenerate secure password* → copy it → role "Read and write to any database" → Add.
4. **Network Access** → Add IP address → **Allow access from anywhere (0.0.0.0/0)** (required for Vercel) → Confirm.
5. **Database → Connect → Drivers** → copy the connection string. It looks like:
   `mongodb+srv://portfolio:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`
6. Put the password in, add the database name `portfolio` before the `?`, and paste it into `.env.local`:
   ```
   MONGODB_URI="mongodb+srv://portfolio:YOURPASS@cluster0.xxxxx.mongodb.net/portfolio?retryWrites=true&w=majority"
   ```
7. Set the admin login in `.env.local`:
   ```
   ADMIN_EMAIL="sanjaykundakar16@gmail.com"
   ADMIN_PASSWORD="a-long-password-you-choose"
   AUTH_SECRET="(run: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")"
   ```
8. Restart `npm run dev` → open `/admin` → sign in → click **Import seed data** on the dashboard.
   All your current content (resume, projects, 11 certifications, 7 videos, skills, education) is now in MongoDB and editable.

## 3. Uploads
- **Local dev:** uploads from the admin are saved to `public/uploads/` (gitignored).
- **Production:** set up Cloudflare R2 (free 10 GB):
  1. Cloudflare dashboard → R2 → Create bucket `sanjay-portfolio`.
  2. Bucket → Settings → **Public access → enable r2.dev subdomain** (or connect your domain) → copy the public URL → `R2_PUBLIC_URL`.
  3. Bucket → Settings → **CORS policy**:
     ```json
     [{ "AllowedOrigins": ["http://localhost:3000", "https://YOUR-DOMAIN"], "AllowedMethods": ["PUT", "GET"], "AllowedHeaders": ["*"] }]
     ```
  4. R2 → **Manage API tokens** → Create token (Object Read & Write, this bucket) → copy Account ID, Access Key ID, Secret → `.env.local`.

## 4. Enquiry emails (optional)
Create a free key at https://resend.com → `RESEND_API_KEY`. Enquiries are always saved in MongoDB and shown in **Admin → Enquiries**; email is a bonus.

## 5. Deploy (Vercel, free)
1. Push to GitHub (`git init`, commit, push). `Sanjay-Portfolio-Assets/` is gitignored on purpose.
2. https://vercel.com → Import the repo → add every variable from `.env.local` in **Environment Variables** → Deploy.
3. Add your domain in Vercel → Domains.

## Where things live
| What | Where |
|---|---|
| Editable fields for every section | `lib/collections.ts` |
| Seed content (from resume + certificates) | `content/seed/*.json` |
| Design tokens | `app/globals.css` |
| Home page sections | `app/(site)/page.tsx` |
| josesentis-style project list | `components/site/ProjectList.tsx` |
| Scroll + hover video previews | `components/site/VideoGallery.tsx` |
| Admin form / uploads | `components/admin/AdminForm.tsx` |
| Full spec | `docs/PORTFOLIO_SPEC.md` |
