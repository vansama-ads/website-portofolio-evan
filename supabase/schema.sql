-- ============================================================
-- Portfolio PostgreSQL Schema for Supabase
-- Jalankan file ini di SQL Editor Supabase (pertama kali)
-- ============================================================

create extension if not exists pgcrypto;

-- 1. Site Profile & Contact Settings (single row id = 1)
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  brand_badge text not null default 'EVANSM.',
  display_name text not null default 'EVANSM.',
  full_name text not null default 'EVAN SATRIA MAHARDIKA',
  role text not null default 'Digital Designer',
  tagline text not null default '',
  about_bio text not null default '',
  location text not null default '',
  about_image_caption text not null default '',
  about_image_url text not null default '',
  works_intro text not null default '',
  certificates_intro text not null default '',
  timeline_heading text not null default 'Education & Experience',
  tools_heading text not null default 'Tools',
  contact_intro text not null default '',
  email text not null default '',
  phone_display text not null default '',
  whatsapp_url text not null default '',
  channels jsonb not null default '[]'::jsonb,
  cv_title text not null default 'Curriculum Vitae',
  cv_description text not null default '',
  cv_backdrop_image text not null default '/images/contact-visual.svg',
  cv_files jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- 2. Series / Filter Categories
create table if not exists public.series_options (
  id uuid primary key default gen_random_uuid(),
  scope text not null check (scope in ('work', 'certificate')),
  name text not null,
  sort_order integer not null default 0,
  unique (scope, name)
);

-- 3. Works / Projects
create table if not exists public.works (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  no text not null default '01',
  title text not null,
  subtitle text not null default '',
  file_label text not null default '',
  series text not null,
  role text not null default '',
  year text not null,
  type text not null default '',
  team text not null default '',
  status text not null default '',
  tools text[] not null default '{}',
  short_description text not null default '',
  description text not null default '',
  background text not null default '',
  result text not null default '',
  demo_url text not null default '',
  featured_on_home boolean not null default true,
  cover_image text not null default '',
  cover_caption text not null default '',
  created_at timestamptz not null default now()
);

-- 4. Work Gallery Images
create table if not exists public.work_gallery (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works(id) on delete cascade,
  image text not null,
  caption text not null default '',
  sort_order integer not null default 0
);

-- 5. Certificates
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  no text not null default '01',
  title text not null,
  subtitle text not null default '',
  series text not null,
  issuer text not null default '',
  year text not null,
  preview_image text not null default '',
  pdf_file text not null default '',
  download_file_name text not null default '',
  created_at timestamptz not null default now()
);

-- 6. Education & Work Timeline
create table if not exists public.timeline (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  type text not null check (type in ('EDUCATION', 'WORK')),
  skill_description text not null default '',
  year text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 7. Tools (About Page)
create table if not exists public.tools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  icon text not null default 'default',
  category text not null default 'DESIGN_ART' check (category in ('DESIGN_ART', 'DEVELOPMENT')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.tools
  add column if not exists category text not null default 'DESIGN_ART'
  check (category in ('DESIGN_ART', 'DEVELOPMENT'));

-- ============================================================
-- Table Privileges (GRANT untuk anon & authenticated)
-- ============================================================

grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon;
grant all on all tables in schema public to authenticated;
grant all on all sequences in schema public to authenticated;

-- ============================================================
-- Row Level Security (RLS)
-- Publik hanya bisa membaca; hanya admin login yang bisa edit.
-- ============================================================

alter table public.site_settings enable row level security;
alter table public.series_options enable row level security;
alter table public.works enable row level security;
alter table public.work_gallery enable row level security;
alter table public.certificates enable row level security;
alter table public.timeline enable row level security;
alter table public.tools enable row level security;

-- Public Read Policies
drop policy if exists "Public read site_settings" on public.site_settings;
create policy "Public read site_settings" on public.site_settings for select to anon, authenticated using (true);

drop policy if exists "Public read series_options" on public.series_options;
create policy "Public read series_options" on public.series_options for select to anon, authenticated using (true);

drop policy if exists "Public read works" on public.works;
create policy "Public read works" on public.works for select to anon, authenticated using (true);

drop policy if exists "Public read work_gallery" on public.work_gallery;
create policy "Public read work_gallery" on public.work_gallery for select to anon, authenticated using (true);

drop policy if exists "Public read certificates" on public.certificates;
create policy "Public read certificates" on public.certificates for select to anon, authenticated using (true);

drop policy if exists "Public read timeline" on public.timeline;
create policy "Public read timeline" on public.timeline for select to anon, authenticated using (true);

drop policy if exists "Public read tools" on public.tools;
create policy "Public read tools" on public.tools for select to anon, authenticated using (true);

-- Authenticated Admin Write Policies
drop policy if exists "Admin write site_settings" on public.site_settings;
create policy "Admin write site_settings" on public.site_settings for all to authenticated using (true) with check (true);

drop policy if exists "Admin write series_options" on public.series_options;
create policy "Admin write series_options" on public.series_options for all to authenticated using (true) with check (true);

drop policy if exists "Admin write works" on public.works;
create policy "Admin write works" on public.works for all to authenticated using (true) with check (true);

drop policy if exists "Admin write work_gallery" on public.work_gallery;
create policy "Admin write work_gallery" on public.work_gallery for all to authenticated using (true) with check (true);

drop policy if exists "Admin write certificates" on public.certificates;
create policy "Admin write certificates" on public.certificates for all to authenticated using (true) with check (true);

drop policy if exists "Admin write timeline" on public.timeline;
create policy "Admin write timeline" on public.timeline for all to authenticated using (true) with check (true);

drop policy if exists "Admin write tools" on public.tools;
create policy "Admin write tools" on public.tools for all to authenticated using (true) with check (true);

-- ============================================================
-- Storage Bucket untuk Gambar & PDF
-- ============================================================

insert into storage.buckets (id, name, public)
values ('portfolio-assets', 'portfolio-assets', true)
on conflict (id) do nothing;

drop policy if exists "Public read portfolio-assets" on storage.objects;
create policy "Public read portfolio-assets"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'portfolio-assets');

drop policy if exists "Admin insert portfolio-assets" on storage.objects;
create policy "Admin insert portfolio-assets"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'portfolio-assets');

drop policy if exists "Admin update portfolio-assets" on storage.objects;
create policy "Admin update portfolio-assets"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'portfolio-assets');

drop policy if exists "Admin delete portfolio-assets" on storage.objects;
create policy "Admin delete portfolio-assets"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'portfolio-assets');
