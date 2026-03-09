-- Companies / Brand Profiles
create table if not exists companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  industry text,
  tagline text,
  tone text check (tone in ('professional', 'casual', 'inspirational', 'urgent', 'playful')),
  audience_description text,
  content_pillars jsonb,
  active_promotions text,
  brand_colors jsonb,
  brand_profile jsonb,
  created_at timestamptz default now()
);

-- Campaigns
create table if not exists campaigns (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references companies(id) on delete cascade,
  name text not null,
  objective text check (objective in ('awareness', 'lead_gen', 'enrollment', 'promo', 'retention')),
  status text check (status in ('active', 'paused', 'completed', 'draft')) default 'draft',
  budget numeric,
  start_date date,
  end_date date,
  notes text,
  created_at timestamptz default now()
);

-- Content Items
create table if not exists content_items (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references companies(id) on delete cascade,
  type text check (type in ('post', 'story', 'reel', 'ad', 'video_script', 'email')),
  platform text check (platform in ('instagram', 'facebook', 'tiktok', 'google_ads', 'email')),
  status text check (status in ('draft', 'approved', 'scheduled', 'published', 'archived')) default 'draft',
  copy jsonb,
  image_prompt text,
  image_url text,
  video_script jsonb,
  campaign_id uuid references campaigns(id),
  scheduled_at timestamptz,
  published_at timestamptz,
  meta_post_id text,
  performance jsonb,
  created_at timestamptz default now()
);

-- Brand Assets
create table if not exists brand_assets (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references companies(id) on delete cascade,
  asset_type text check (asset_type in ('logo', 'image', 'template', 'font', 'video')),
  name text,
  url text not null,
  metadata jsonb,
  created_at timestamptz default now()
);
