# Abdul Samad — Personal Professional Portfolio & Research Platform

Premium, responsive portfolio + research platform with a secure Admin Dashboard / CMS.
Built with **Next.js (App Router) + React + TypeScript + Tailwind CSS + Framer Motion + Lucide icons**,
**Supabase** (PostgreSQL, Auth, Storage) and ready to deploy on **Vercel**.

You manage everything — profile, publications, projects, experience, education,
courses, certifications, events, social links, skills, achievements, CV and
contact messages — from `/admin`, without editing code.

> The seed data is Abdul Samad's real LinkedIn data: BS-CS Student at CECOS
> University (Peshawar), LinkedIn profile, three research skills, four
> certifications, three experience entries, three education entries, his
> published paper with full details (authors, *Revista de Senología y
> Patología Mamaria* 39(4), article 100806, Elsevier Doyma, 1 October 2026,
> DOI [10.1016/j.senol.2026.100806](https://doi.org/10.1016/j.senol.2026.100806)),
> and his phone number (+92 333 9596024, shown on the contact page with his
> permission). The profile photo is an initials placeholder until you upload
> your real photograph in **Admin → Profile**.

---

## 1. Run locally

```bash
npm install
cp .env.example .env.local   # then fill in your Supabase keys (step 2)
npm run dev                  # http://localhost:3000
```

The public pages require Supabase data to display profile and portfolio content.
Configure Supabase and run `supabase/schema.sql` to load the seed data. The admin CMS
also requires Supabase.

## 2. Create the Supabase project

1. Go to <https://supabase.com> → **New project** (free tier is fine).
2. **SQL Editor → New query** → paste the whole of `supabase/schema.sql` → **Run**.
   This creates all tables, enums, indexes, Row Level Security policies and the
   five storage buckets (`profile-photos`, `certificates`, `publication-pdfs`,
   `project-images`, `cv`) with public-read / admin-only-write policies.
3. **Project Settings → API**: copy the **Project URL** and **publishable key**
   into `.env.local`:

   ```env
   SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   SUPABASE_SECRET_KEY=your-secret-key   # server only; this app does not use it
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

   `next.config.mjs` maps the URL and publishable key to the `NEXT_PUBLIC_`
   variables expected by the Supabase clients. The secret key must never be
   placed in client code or prefixed with `NEXT_PUBLIC_`.

## 3. Create your admin account

1. Supabase Dashboard → **Authentication → Users → Add user** → your email + a strong password.
2. SQL Editor → run (replace the email):

   ```sql
   insert into public.admin_users (id, email, role)
   select id, email, 'admin' from auth.users where email = 'you@example.com'
   on conflict (id) do nothing;
   ```

3. Optional but recommended: **Authentication → Providers → Email** → turn off
   "Allow new users to sign up", so nobody else can register.
4. Visit `http://localhost:3000/admin` and sign in.

Password reset is built into the login page ("Forgot password?").

## 4. Using the Admin Dashboard

`/admin` shows live statistics (publications by status, projects, courses,
events, certificates, inquiries) and one module per content type:

Profile · Publications · Research Interests · Projects · Experience · Courses ·
Certifications · Events · Social Links · Skills · Achievements ·
Contact Messages · Website Settings

Every module supports **create / read / update / delete**, search, pagination,
draft ↔ published visibility (eye icon), delete confirmation and success/error
toasts. Image and PDF fields upload straight to Supabase Storage and store the
public URL.

**Publications:** status is exactly one of *Published, Accepted, Under Review,
Submitted, In Preparation* and is displayed as-is — an accepted paper is never
shown as published. Add your published paper with its DOI, abstract, keywords,
indexing info and PDF; visitors can filter by status/year and search, and each
paper gets its own page at `/research/<slug>`.

**First things to fill in**

1. Admin → Profile: check the seeded biography, email and phone, and upload
   your photo and CV PDF.
2. Admin → Publications: the published paper is already seeded with authors,
   journal, volume/issue/article number, publisher, date, DOI and abstract —
   add keywords, indexing info and the paper PDF if you wish.
3. Admin → Social Links: LinkedIn is seeded; add GitHub, ORCID, ResearchGate,
   Google Scholar… as needed.
4. Admin → Projects / Courses / Events / Achievements: add your real entries
   (Experience, Education, Skills and Certifications are already seeded).

## 5. Deploy to Vercel

1. Push this folder to a GitHub repository.
2. <https://vercel.com> → **Add New → Project** → import the repo (Next.js is auto-detected).
3. **Environment Variables**: add `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`
   and `NEXT_PUBLIC_SITE_URL`; set the site URL to your production domain
   (e.g. `https://abdulsamad.dev`). Do not expose `SUPABASE_SECRET_KEY`.
4. **Deploy.** Every push to the main branch redeploys automatically.
5. In Supabase → **Authentication → URL Configuration**, set the Site URL to your
   production domain so password-reset emails link correctly.

## 6. Project structure

```
supabase/schema.sql          Database schema, RLS + storage policies, seed data
src/app/                     Public pages (home, about, research, projects, …)
src/app/(admin-auth)/admin/login/ Admin sign-in (+ password reset)
src/app/admin/(panel)/       Protected CMS: dashboard + one page per module
src/components/              Navbar, footer, typing effect, cards, forms
src/components/admin/        Reusable CRUD manager used by every module
src/lib/modules.ts           Field definitions driving every admin module
src/lib/data.ts              Server-side data fetching (with honest fallbacks)
src/lib/supabase/            Browser + server Supabase clients
middleware.ts                Protects /admin routes, refreshes sessions
```

To add a field to a module: add the column in `supabase/schema.sql` (and run the
`alter table` in Supabase), then add one line to that module in `src/lib/modules.ts`.

## 7. Security model

- Row Level Security is enabled on every table.
- Public visitors can only read `visibility = 'published'` content
  (publications must also be non-archived; social links must be enabled).
- Only users listed in `admin_users` can insert/update/delete content or upload files.
- Anyone may submit the contact form; only admins can read messages.
- `/admin` is protected by middleware + a server-side admin-role check.
- No secret keys in frontend code; the publishable key is safe to expose because RLS
  enforces access.

## 8. SEO & accessibility

Dynamic metadata, Open Graph tags, `sitemap.xml`, `robots.txt` (admin excluded),
semantic HTML, Schema.org `Person` and `ScholarlyArticle` structured data,
dark/light mode, reduced-motion support, keyboard-friendly navigation and a
custom 404 page are included.

## 9. Editing the design

- Colours: `tailwind.config.ts` (`navy`, `electric`) and `src/app/globals.css`.
- Hero roles (typing animation): `src/components/TypingText.tsx`.
- Live animated background (aurora, blueprint grid, stars, neural-network
  nodes with energy pulses, pointer glow/attraction, click spark bursts):
  `src/components/LiveBackground.tsx`, wired in `src/app/layout.tsx`. It
  adapts to dark/light mode, pauses when the tab is hidden, and renders a
  static frame for `prefers-reduced-motion` users. Tune node count, link
  distance and colours at the top of that file.
- Navigation links: `src/components/Navbar.tsx`.

## License

Personal project for Abdul Samad. Edit freely.
