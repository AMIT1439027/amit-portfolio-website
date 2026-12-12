-- =============================================================================
-- AMIT KUMAR PORTFOLIO & GROWTH ANALYTICS PLATFORM - SUPABASE SCHEMA
-- Run this SQL in your Supabase Project > SQL Editor
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. Profile & Personal Branding (single row id = 'main')
create table if not exists public.profile (
  id text primary key default 'main',
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- 2. Work Experience Timeline
create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  job_title text not null,
  duration text not null,
  location text default '',
  responsibilities jsonb not null default '[]'::jsonb,
  platforms_managed jsonb not null default '[]'::jsonb,
  key_achievements jsonb not null default '[]'::jsonb,
  performance_metrics jsonb not null default '[]'::jsonb,
  company_logo_url text default '',
  sort_order integer not null default 0,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

-- 3. Skills & Expertise
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  proficiency integer not null default 85,
  description text default '',
  sort_order integer not null default 0,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

-- 4. Projects & Portfolio
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  category text not null,
  description text not null,
  cover_image text default '',
  objective text default '',
  strategy text default '',
  execution text default '',
  tools_used jsonb not null default '[]'::jsonb,
  results text default '',
  key_learnings text default '',
  supporting_media jsonb not null default '[]'::jsonb,
  featured boolean not null default false,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Campaign Performance Metrics
create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  campaign_name text not null,
  platform text not null,
  duration text not null,
  month text not null,
  ad_spend numeric not null default 0,
  revenue numeric not null default 0,
  roas numeric not null default 0,
  acos numeric not null default 0,
  tacos numeric not null default 0,
  impressions bigint not null default 0,
  clicks bigint not null default 0,
  ctr numeric not null default 0,
  cpc numeric not null default 0,
  orders integer not null default 0,
  conversion_rate numeric not null default 0,
  currency text not null default 'INR',
  notes text default '',
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

-- 6. Detailed Case Studies
create table if not exists public.case_studies (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  subtitle text default '',
  client_or_brand text default '',
  platform text default '',
  duration text default '',
  cover_image text default '',
  business_challenge text default '',
  initial_situation text default '',
  marketing_objective text default '',
  strategy_developed text default '',
  execution_process text default '',
  campaign_optimization text default '',
  performance_results text default '',
  key_learnings text default '',
  metrics_highlight jsonb not null default '[]'::jsonb,
  supporting_assets jsonb not null default '[]'::jsonb,
  is_demo boolean not null default false,
  published_at timestamptz not null default now()
);

-- 7. Achievements & Verified Impact Stats
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  numeric_value numeric not null default 0,
  prefix text default '',
  suffix text default '',
  subtitle text default '',
  icon text default 'TrendingUp',
  verified boolean not null default false,
  is_demo boolean not null default false,
  sort_order integer not null default 0
);

-- 8. Marketing Insights & Blog Posts
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  excerpt text default '',
  content text not null,
  featured_image text default '',
  category text not null,
  tags jsonb not null default '[]'::jsonb,
  seo_title text default '',
  seo_description text default '',
  published_at timestamptz not null default now(),
  status text not null default 'published',
  reading_time text default '5 min read',
  is_demo boolean not null default false
);

-- 9. Contact Inquiries
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  company text default '',
  inquiry_type text not null default 'General',
  message text not null,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

-- =============================================================================
-- ROW LEVEL SECURITY (RLS)
-- Public read access for portfolio content; authenticated admin write access
-- Public insert access for contact inquiries
-- =============================================================================
alter table public.profile enable row level security;
alter table public.experiences enable row level security;
alter table public.skills enable row level security;
alter table public.projects enable row level security;
alter table public.campaigns enable row level security;
alter table public.case_studies enable row level security;
alter table public.achievements enable row level security;
alter table public.posts enable row level security;
alter table public.inquiries enable row level security;

-- Public Read Policies
drop policy if exists "Public read profile" on public.profile;
create policy "Public read profile" on public.profile for select using (true);
drop policy if exists "Public read experiences" on public.experiences;
create policy "Public read experiences" on public.experiences for select using (true);
drop policy if exists "Public read skills" on public.skills;
create policy "Public read skills" on public.skills for select using (true);
drop policy if exists "Public read projects" on public.projects;
create policy "Public read projects" on public.projects for select using (true);
drop policy if exists "Public read campaigns" on public.campaigns;
create policy "Public read campaigns" on public.campaigns for select using (true);
drop policy if exists "Public read case_studies" on public.case_studies;
create policy "Public read case_studies" on public.case_studies for select using (true);
drop policy if exists "Public read achievements" on public.achievements;
create policy "Public read achievements" on public.achievements for select using (true);
drop policy if exists "Public read published posts" on public.posts;
create policy "Public read published posts" on public.posts for select using (status = 'published' or auth.role() = 'authenticated');

-- Authenticated Admin Full Access Policies
drop policy if exists "Admin manage profile" on public.profile;
create policy "Admin manage profile" on public.profile for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
drop policy if exists "Admin manage experiences" on public.experiences;
create policy "Admin manage experiences" on public.experiences for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
drop policy if exists "Admin manage skills" on public.skills;
create policy "Admin manage skills" on public.skills for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
drop policy if exists "Admin manage projects" on public.projects;
create policy "Admin manage projects" on public.projects for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
drop policy if exists "Admin manage campaigns" on public.campaigns;
create policy "Admin manage campaigns" on public.campaigns for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
drop policy if exists "Admin manage case_studies" on public.case_studies;
create policy "Admin manage case_studies" on public.case_studies for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
drop policy if exists "Admin manage achievements" on public.achievements;
create policy "Admin manage achievements" on public.achievements for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
drop policy if exists "Admin manage posts" on public.posts;
create policy "Admin manage posts" on public.posts for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- Inquiries: anyone can submit; only authenticated admin can read/update/delete
drop policy if exists "Public insert inquiry" on public.inquiries;
create policy "Public insert inquiry" on public.inquiries for insert with check (true);
drop policy if exists "Admin manage inquiries" on public.inquiries;
create policy "Admin manage inquiries" on public.inquiries for select using (auth.role() = 'authenticated');
drop policy if exists "Admin update inquiries" on public.inquiries;
create policy "Admin update inquiries" on public.inquiries for update using (auth.role() = 'authenticated');
drop policy if exists "Admin delete inquiries" on public.inquiries;
create policy "Admin delete inquiries" on public.inquiries for delete using (auth.role() = 'authenticated');

-- =============================================================================
-- SUPABASE STORAGE BUCKET
-- =============================================================================
insert into storage.buckets (id, name, public)
values ('portfolio-media', 'portfolio-media', true)
on conflict (id) do nothing;

drop policy if exists "Public read portfolio-media" on storage.objects;
create policy "Public read portfolio-media"
on storage.objects for select
using (bucket_id = 'portfolio-media');

drop policy if exists "Authenticated upload portfolio-media" on storage.objects;
create policy "Authenticated upload portfolio-media"
on storage.objects for insert
with check (bucket_id = 'portfolio-media' and auth.role() = 'authenticated');

drop policy if exists "Authenticated update portfolio-media" on storage.objects;
create policy "Authenticated update portfolio-media"
on storage.objects for update
using (bucket_id = 'portfolio-media' and auth.role() = 'authenticated');

drop policy if exists "Authenticated delete portfolio-media" on storage.objects;
create policy "Authenticated delete portfolio-media"
on storage.objects for delete
using (bucket_id = 'portfolio-media' and auth.role() = 'authenticated');
