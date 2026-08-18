-- ConsoleTimeline — schéma Supabase
-- À exécuter dans l'éditeur SQL de votre projet Supabase, avant seed.sql

create table if not exists brands (
  id text primary key,
  name text not null,
  color text not null
);

create table if not exists consoles (
  id text primary key,
  brand_id text not null references brands(id) on delete cascade,
  gamme text not null,                 -- famille : "PlayStation", "Xbox", "Switch", "Mega Drive"...
  name text not null,
  tagline text not null,
  release_date date not null,
  announcement_date date,
  price numeric,
  status text not null default 'released', -- 'released' | 'announced' | 'discontinued'
  marquant boolean not null default false,  -- modèle iconique / tournant de la gamme
  generation integer,                  -- génération de consoles (4, 5, 6, 7, 8, 9...)
  cpu text not null default '—',
  gpu text not null default '—',
  storage_gb numeric,
  max_resolution text not null default '—',  -- "480p", "1080p", "4K", "8K"
  ray_tracing boolean not null default false,
  backward_compat boolean not null default false,
  media_format text not null default '—',    -- "Cartouche", "CD-ROM", "DVD", "Blu-ray", "Digital"
  online_service text not null default '—',  -- "PSN", "Xbox Live", "Nintendo Switch Online"...
  units_sold_million numeric,
  weight_g numeric,
  dimensions text,
  chip text not null default '—',
  wifi text not null default '—',
  image_url text,
  buy_url text,
  quality_score integer not null default 0,
  qa_status text not null default 'NEEDS_RESEARCH',
  source_primary text,
  source_checked_at date
);

create table if not exists articles (
  id text primary key,
  locale text not null default 'fr',
  translation_of text references articles(id) on delete set null,
  title text not null,
  excerpt text,
  content text,
  cover_image_url text,
  reading_minutes integer,
  status text not null default 'draft', -- 'draft' | 'published'
  published_at timestamptz,
  updated_at timestamptz
);

-- Migrations si les tables existent déjà :
-- alter table consoles add column if not exists buy_url text;
-- alter table consoles add column if not exists quality_score integer not null default 0;

create index if not exists consoles_brand_idx on consoles (brand_id);
create index if not exists consoles_gamme_idx on consoles (brand_id, gamme);
create index if not exists consoles_date_idx on consoles (release_date);
create index if not exists articles_locale_status_idx on articles (locale, status);

alter table brands enable row level security;
alter table consoles enable row level security;
alter table articles enable row level security;

drop policy if exists "Public read brands" on brands;
create policy "Public read brands" on brands for select using (true);

drop policy if exists "Public read consoles" on consoles;
create policy "Public read consoles" on consoles for select using (true);

drop policy if exists "Public read published articles" on articles;
create policy "Public read published articles" on articles for select using (status = 'published');
