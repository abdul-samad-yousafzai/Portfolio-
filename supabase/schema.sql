-- ============================================================================
-- Abdul Samad — Portfolio & Research Platform
-- Supabase / PostgreSQL schema. Run this whole file in:
-- Supabase Dashboard > SQL Editor > New query > Run
-- Safe to re-run: uses IF NOT EXISTS / DROP POLICY IF EXISTS.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ---------- enums ----------
do $$ begin
  create type publication_status as enum
    ('Published','Accepted','Under Review','Submitted','In Preparation');
exception when duplicate_object then null; end $$;

do $$ begin
  create type visibility as enum ('draft','published');
exception when duplicate_object then null; end $$;

-- ---------- helpers ----------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ---------- tables ----------
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  full_name text not null default 'Abdul Samad',
  headline text default 'Computer Science Student | Researcher | Software Developer',
  short_bio text,
  about text,
  academic_background text,
  career_objectives text,
  professional_journey text,
  email text,
  phone text,
  location text,
  photo_url text,               -- uploaded via Admin > Profile (bucket: profile-photos)
  cv_url text,                  -- uploaded via Admin > CV (bucket: cv)
  visibility visibility not null default 'published',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.publications (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  title text not null,
  authors text not null,               -- full author list, comma separated
  author_position int,                 -- Abdul Samad's position in the author list
  journal text,
  volume int,
  issue int,
  pages text,                          -- page range or article number
  publisher text,
  status publication_status not null default 'In Preparation',
  publication_date date,
  acceptance_date date,
  submission_date date,
  doi text,
  abstract text,
  keywords text,                       -- comma separated
  category text,
  indexing_info text,                  -- e.g. SCIE, Scopus, PubMed
  pdf_url text,                        -- bucket: publication-pdfs
  external_url text,
  archived boolean not null default false,
  visibility visibility not null default 'draft',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.research_interests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  icon text,
  visibility visibility not null default 'published',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  name text not null,
  description text,
  image_url text,                      -- bucket: project-images
  tech_stack text,                     -- comma separated
  github_url text,
  live_url text,
  category text,
  status text default 'Completed',     -- Completed | In Progress | Planned
  featured boolean not null default false,
  visibility visibility not null default 'draft',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  organization text not null,
  position text not null,
  description text,
  location text,
  start_date date,
  end_date date,                       -- null = present
  logo_url text,
  document_url text,                   -- supporting document / recommendation letter
  visibility visibility not null default 'draft',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  institution text not null,
  degree text,
  field text,
  period text,                         -- e.g. 2024 - 2031 (as shown on LinkedIn)
  location text,
  description text,
  visibility visibility not null default 'published',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  provider text,
  description text,
  completion_date date,
  certificate_url text,                -- bucket: certificates
  credential_url text,
  visibility visibility not null default 'draft',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text,
  issue_date date,
  expiry_date date,
  file_url text,                       -- bucket: certificates (image or PDF)
  credential_url text,
  visibility visibility not null default 'draft',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  event_date date,
  organizer text,
  role text default 'Participant',     -- Organizer | Volunteer | Speaker | Participant
  description text,
  photo_url text,
  certificate_url text,
  link_url text,
  visibility visibility not null default 'draft',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.social_links (
  id uuid primary key default gen_random_uuid(),
  platform text not null,              -- LinkedIn, GitHub, ORCID, ResearchGate,
                                       -- Google Scholar, Instagram, X, YouTube, Email, Website
  url text not null,
  icon_url text,                       -- optional custom icon
  enabled boolean not null default true,
  visibility visibility not null default 'published',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'Programming Languages',
  -- Programming Languages | Frameworks | Databases | Research Tools | AI/ML Tools | Soft Skills
  level int check (level between 0 and 100),
  visibility visibility not null default 'published',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  achievement_date date,
  issuer text,
  file_url text,
  visibility visibility not null default 'draft',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null default 'admin' constraint admin_users_role_check check (role = 'admin'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value text,
  visibility visibility not null default 'published',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.experiences add column if not exists location text;
alter table public.profiles add column if not exists phone text;
alter table public.publications add column if not exists volume int;
alter table public.publications add column if not exists issue int;
alter table public.publications add column if not exists pages text;
alter table public.publications add column if not exists publisher text;

-- ---------- updated_at triggers ----------
do $$
declare t text;
begin
  foreach t in array array['profiles','publications','research_interests','projects',
    'experiences','education','courses','certificates','events','social_links','skills',
    'achievements','contact_messages','admin_users','site_settings']
  loop
    execute format('drop trigger if exists trg_%s_updated on public.%I', t, t);
    execute format('create trigger trg_%s_updated before update on public.%I
                    for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

-- ---------- indexes ----------
create index if not exists idx_publications_status on public.publications(status);
create index if not exists idx_publications_visibility on public.publications(visibility, archived);
create index if not exists idx_publications_year on public.publications(publication_date);
create index if not exists idx_projects_visibility on public.projects(visibility);
create index if not exists idx_contact_created on public.contact_messages(created_at desc);
create index if not exists idx_social_sort on public.social_links(sort_order);

-- ---------- Row Level Security ----------
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.admin_users where id = auth.uid() and role = 'admin'
  );
$$;

do $$
declare t text;
begin
  foreach t in array array['profiles','publications','research_interests','projects',
    'experiences','education','courses','certificates','events','social_links','skills',
    'achievements','contact_messages','admin_users','site_settings']
  loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- Public read: only published/visible content. Admin: full access.
do $$
declare t text;
begin
  foreach t in array array['profiles','research_interests','projects','experiences',
    'education','courses','certificates','events','social_links','skills','achievements','site_settings']
  loop
    execute format('drop policy if exists "public read published" on public.%I', t);
    execute format('create policy "public read published" on public.%I
                    for select using (visibility = ''published'' or public.is_admin())', t);
    execute format('drop policy if exists "admin write" on public.%I', t);
    execute format('create policy "admin write" on public.%I
                    for all using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- Publications: public sees published-visibility, non-archived rows only.
drop policy if exists "public read publications" on public.publications;
create policy "public read publications" on public.publications
  for select using ((visibility = 'published' and archived = false) or public.is_admin());
drop policy if exists "admin write publications" on public.publications;
create policy "admin write publications" on public.publications
  for all using (public.is_admin()) with check (public.is_admin());

-- Social links: public sees enabled rows.
drop policy if exists "public read published" on public.social_links;
create policy "public read published" on public.social_links
  for select using ((visibility = 'published' and enabled = true) or public.is_admin());

-- Contact messages: anyone may insert; only admins may read/update/delete.
drop policy if exists "public insert contact" on public.contact_messages;
create policy "public insert contact" on public.contact_messages
  for insert with check (true);
drop policy if exists "admin manage contact" on public.contact_messages;
create policy "admin manage contact" on public.contact_messages
  for select using (public.is_admin());
drop policy if exists "admin update contact" on public.contact_messages;
create policy "admin update contact" on public.contact_messages
  for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin delete contact" on public.contact_messages;
create policy "admin delete contact" on public.contact_messages
  for delete using (public.is_admin());

-- Admin users: a signed-in admin can read the list; writes via SQL/dashboard only.
drop policy if exists "admin read admins" on public.admin_users;
create policy "admin read admins" on public.admin_users
  for select using (public.is_admin());

-- ---------- Storage buckets ----------
insert into storage.buckets (id, name, public) values
  ('profile-photos','profile-photos',true),
  ('certificates','certificates',true),
  ('publication-pdfs','publication-pdfs',true),
  ('project-images','project-images',true),
  ('cv','cv',true)
on conflict (id) do nothing;

-- Public read for the five buckets; only admins upload/update/delete.
drop policy if exists "public read portfolio files" on storage.objects;
create policy "public read portfolio files" on storage.objects
  for select using (bucket_id in
    ('profile-photos','certificates','publication-pdfs','project-images','cv'));

drop policy if exists "admin upload portfolio files" on storage.objects;
create policy "admin upload portfolio files" on storage.objects
  for insert with check (bucket_id in
    ('profile-photos','certificates','publication-pdfs','project-images','cv')
    and public.is_admin());

drop policy if exists "admin update portfolio files" on storage.objects;
create policy "admin update portfolio files" on storage.objects
  for update using (bucket_id in
    ('profile-photos','certificates','publication-pdfs','project-images','cv')
    and public.is_admin());

drop policy if exists "admin delete portfolio files" on storage.objects;
create policy "admin delete portfolio files" on storage.objects
  for delete using (bucket_id in
    ('profile-photos','certificates','publication-pdfs','project-images','cv')
    and public.is_admin());

-- Anonymous visitors may submit contact messages, but cannot write CMS data or files.
revoke insert, update, delete, truncate, references, trigger on table
  public.profiles, public.publications, public.research_interests, public.projects,
  public.experiences, public.education, public.courses, public.certificates,
  public.events, public.social_links, public.skills, public.achievements,
  public.admin_users, public.site_settings
from anon, public;
revoke update, delete, truncate, references, trigger
  on table public.contact_messages from anon, public;
revoke insert, update, delete, truncate, references, trigger
  on table storage.objects from anon, public;

-- ---------- Seed: Abdul Samad's real LinkedIn data ----------
-- Idempotent: every insert is guarded by a natural-key NOT EXISTS check, so
-- re-running this file does not duplicate rows or overwrite Admin edits.
insert into public.profiles
  (full_name, headline, short_bio, about, academic_background, email, phone, location, visibility)
select 'Abdul Samad',
       'BS-CS Student',
       'BS Computer Science student at CECOS University of Information Technology and Emerging Sciences, Peshawar, with research experience at the university ORIC department and web development experience at Biosphere Healthtech.',
       'I am Abdul Samad, a BS Computer Science student at CECOS University of Information Technology and Emerging Sciences, Peshawar, Pakistan. I work as a Research Intern in the university ORIC department and as a Web Developer / Technical Lead at Biosphere Healthtech, and I have assisted in teaching AI fundamentals as a Visiting Assistant Instructor.',
       'Bachelor''s degree in Computer Science, CECOS University of Information Technology and Emerging Sciences (2024 - 2031). FSc in Computer Science, PEF Post Graduate College (May 2022 - May 2024). Matric (medical), Peshawar Model School.',
       'abdul.samad.bscs-2024b@cecosian.edu.pk',
       '+92 333 9596024',
       'Peshawar, Khyber Pakhtunkhwa, Pakistan',
       'published'
where not exists (select 1 from public.profiles);

-- Bring an earlier placeholder profile up to date without touching edited text.
update public.profiles set
  headline = case when headline = 'Computer Science Student | Researcher | Software Developer'
                  then 'BS-CS Student' else headline end,
  email = coalesce(email, 'abdul.samad.bscs-2024b@cecosian.edu.pk'),
  phone = coalesce(nullif(phone, ''), '+92 333 9596024'),
  location = coalesce(location, 'Peshawar, Khyber Pakhtunkhwa, Pakistan')
where full_name = 'Abdul Samad';

insert into public.social_links (platform, url, enabled, visibility, sort_order)
select 'LinkedIn', 'https://www.linkedin.com/in/abdulsamad-cs', true, 'published', 1
where not exists (select 1 from public.social_links where platform = 'LinkedIn');

insert into public.skills (name, category, visibility, sort_order)
select v.name, 'Research Tools', 'published', v.ord from (values
  ('Academic Research',1),('Research Paper Review',2),('Research Methods',3)
) as v(name, ord)
where not exists (select 1 from public.skills sk where sk.name = v.name);

insert into public.certificates (title, visibility, sort_order)
select v.title, 'published', v.ord from (values
  ('Research Instruments and Research Hypotheses',1),
  ('DIT',2),
  ('Get Started with Canva',3),
  ('Work Smarter with Microsoft PowerPoint',4)
) as v(title, ord)
where not exists (select 1 from public.certificates c where c.title = v.title);

-- Published paper, with the complete details confirmed by Abdul Samad.
insert into public.publications
  (slug, title, authors, author_position, journal, volume, issue, pages, publisher,
   status, publication_date, doi, abstract, external_url, visibility, sort_order)
select 'deep-learning-ultrasound-er-positive-breast-cancer',
       'Deep learning-based ultrasound imaging for early detection of estrogen receptor-positive (ER+) breast cancer: current advances and challenges',
       'Abdul Samad, Sana Haider, Talha Ahmad, Saad Salman', 1,
       'Revista de Senología y Patología Mamaria', 39, 4, '100806', 'Elsevier Doyma',
       'Published', date '2026-10-01', '10.1016/j.senol.2026.100806',
       'Estrogen receptor-positive (ER+) breast cancer is the most prevalent molecular subtype of breast cancer and represents a major global health burden among women. Early and accurate diagnosis is critical for improving treatment outcomes, reducing mortality, and enabling personalized therapeutic interventions. Breast ultrasound is widely used for lesion detection and characterization, particularly in women with dense breast tissue, where mammography may have reduced sensitivity. However, conventional ultrasound interpretation is often limited by operator dependency, inter-observer variability, and diagnostic uncertainty. Recent advances in artificial intelligence (AI), particularly deep learning, have significantly enhanced the capability of ultrasound-based breast cancer diagnosis. Convolutional neural networks (CNNs), transfer learning approaches, multi-task learning frameworks, and explainable AI …',
       'https://doi.org/10.1016/j.senol.2026.100806', 'published', 1
where not exists (select 1 from public.publications
                  where title like 'Deep learning-based ultrasound imaging%');

-- Fill any blank fields on an earlier seeded copy without overwriting Admin edits.
update public.publications set
  authors = coalesce(nullif(authors, ''),
    'Abdul Samad, Sana Haider, Talha Ahmad, Saad Salman'),
  author_position = coalesce(author_position, 1),
  journal = coalesce(nullif(journal, ''), 'Revista de Senología y Patología Mamaria'),
  volume = coalesce(volume, 39),
  issue = coalesce(issue, 4),
  pages = coalesce(nullif(pages, ''), '100806'),
  publisher = coalesce(nullif(publisher, ''), 'Elsevier Doyma'),
  publication_date = coalesce(publication_date, date '2026-10-01'),
  doi = coalesce(nullif(doi, ''), '10.1016/j.senol.2026.100806'),
  abstract = coalesce(nullif(abstract, ''),
    'Estrogen receptor-positive (ER+) breast cancer is the most prevalent molecular subtype of breast cancer and represents a major global health burden among women. Early and accurate diagnosis is critical for improving treatment outcomes, reducing mortality, and enabling personalized therapeutic interventions. Breast ultrasound is widely used for lesion detection and characterization, particularly in women with dense breast tissue, where mammography may have reduced sensitivity. However, conventional ultrasound interpretation is often limited by operator dependency, inter-observer variability, and diagnostic uncertainty. Recent advances in artificial intelligence (AI), particularly deep learning, have significantly enhanced the capability of ultrasound-based breast cancer diagnosis. Convolutional neural networks (CNNs), transfer learning approaches, multi-task learning frameworks, and explainable AI …'),
  external_url = coalesce(nullif(external_url, ''),
    'https://doi.org/10.1016/j.senol.2026.100806')
where title like 'Deep learning-based ultrasound imaging%';

insert into public.experiences
  (organization, position, description, location, start_date, end_date, visibility, sort_order)
select v.organization, v.position, v.description, v.location, v.start_date, v.end_date,
       'published', v.ord
from (values
  ('Biosphere Healthtech', 'Web Developer / Technical Lead',
   'Developed and maintained the official website, focusing on modern UI/UX, responsive design, functionality, and digital presence.',
   'Peshawar, Pakistan', date '2026-06-01', null::date, 1),
  ('CECOS University ORIC Department', 'Research Intern (ORIC)',
   E'• Reviewed and proofread research papers.\n• Supported research documentation and reference verification.\n• Maintained research records.\n• Assisted with administrative activities.\n• Strengthened analytical, organizational and documentation skills.\n• Collaborated with the ORIC team.',
   'Peshawar, Pakistan', date '2025-01-01', null::date, 2),
  ('AI for Everyone', 'Visiting Assistant Instructor (AI for Everyone)',
   E'• Assisted the lead trainer.\n• Supported and conducted AI training sessions.\n• Helped participants understand fundamental AI concepts.\n• Supported programme coordination.\n• Helped maintain an interactive learning environment.',
   'Peshawar, Pakistan', date '2026-09-01', date '2026-12-01', 3)
) as v(organization, position, description, location, start_date, end_date, ord)
where not exists (select 1 from public.experiences e
                  where e.organization = v.organization and e.position = v.position);

insert into public.education
  (institution, degree, field, period, visibility, sort_order)
select v.institution, v.degree, v.field, v.period, 'published', v.ord
from (values
  ('CECOS University of Information Technology and Emerging Sciences',
   'Bachelor''s degree', 'Computer Science', '2024 - 2031', 1),
  ('PEF Post Graduate College', 'FSc', 'Computer Science', 'May 2022 - May 2024', 2),
  ('Peshawar Model School', 'Matric', 'Medical', null, 3)
) as v(institution, degree, field, period, ord)
where not exists (select 1 from public.education e where e.institution = v.institution);

insert into public.research_interests (name, sort_order)
select v.name, v.ord from (values
  ('Artificial Intelligence',1),('Machine Learning',2),('Deep Learning',3),
  ('Healthcare AI',4),('Data Science',5),('Pharmaceutical Computing',6),
  ('Software Engineering',7)
) as v(name, ord)
where not exists (select 1 from public.research_interests r where r.name = v.name);

insert into public.site_settings (key, value) values
  ('site_title','Abdul Samad — Portfolio & Research'),
  ('site_description','Personal portfolio and research platform of Abdul Samad, BS Computer Science student at CECOS University, Peshawar.')
on conflict (key) do nothing;

-- ============================================================================
-- AFTER creating your login user in Authentication > Users, make yourself admin
-- (replace the email), then run:
--
-- insert into public.admin_users (id, email, role)
-- select id, email, 'admin' from auth.users where email = 'you@example.com'
-- on conflict (id) do nothing;
-- ============================================================================
