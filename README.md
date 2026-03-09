# MarketingAI
# AI Marketing Autopilot — Claude Code Build Prompt

Paste everything below this line directly into Claude Code.

---

## PROJECT: AI Marketing Autopilot

Build a full-stack AI-powered marketing platform that autonomously generates, manages, approves, schedules, and publishes marketing content across social and ad channels. This is a production-grade SaaS-style internal tool — not a prototype.

---

## TECH STACK

| Layer | Tool |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express |
| Database | Supabase (Postgres + Storage + Auth) |
| AI Text | Anthropic Claude API (`claude-sonnet-4-20250514`) |
| AI Images | fal.ai (FLUX model) |
| Queue | Bull + Redis (for scheduled publishing jobs) |
| Publishing | Meta Graph API (Instagram + Facebook) |
| Export | CSV export for Google Ads |
| Auth | Supabase Auth (email/password) |

---

## PROJECT STRUCTURE

```
/marketing-autopilot
  /client          ← React frontend (Vite)
    /src
      /components
      /pages
      /hooks
      /lib
      /styles
  /server          ← Node.js + Express backend
    /routes
    /services
    /jobs
    /middleware
  /shared          ← Shared types/constants
  .env.example
  README.md
```

---

## ENVIRONMENT VARIABLES

Create `.env.example` with:

```
ANTHROPIC_API_KEY=
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
FAL_API_KEY=
META_ACCESS_TOKEN=
META_APP_ID=
META_APP_SECRET=
REDIS_URL=
PORT=3001
```

---

## DATABASE SCHEMA (Supabase)

Create these tables via Supabase SQL editor or migration files:

```sql
-- Companies / Brand Profiles
create table companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  industry text,
  tagline text,
  tone text check (tone in ('professional', 'casual', 'inspirational', 'urgent', 'playful')),
  audience_description text,
  content_pillars jsonb,   -- array of strings
  active_promotions text,
  brand_colors jsonb,      -- { primary, secondary, accent }
  brand_profile jsonb,     -- full serialized profile for Claude prompts
  created_at timestamptz default now()
);

-- Content Items
create table content_items (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references companies(id) on delete cascade,
  type text check (type in ('post', 'story', 'reel', 'ad', 'video_script', 'email')),
  platform text check (platform in ('instagram', 'facebook', 'tiktok', 'google_ads', 'email')),
  status text check (status in ('draft', 'approved', 'scheduled', 'published', 'archived')) default 'draft',
  copy jsonb,              -- { caption, headline, primary_text, description, hashtags, cta }
  image_prompt text,
  image_url text,
  video_script jsonb,      -- { hook, value_prop, cta, broll_notes }
  campaign_id uuid references campaigns(id),
  scheduled_at timestamptz,
  published_at timestamptz,
  meta_post_id text,
  performance jsonb,       -- { reach, impressions, clicks, cpl, ctr }
  created_at timestamptz default now()
);

-- Campaigns
create table campaigns (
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

-- Brand Assets
create table brand_assets (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references companies(id) on delete cascade,
  asset_type text check (asset_type in ('logo', 'image', 'template', 'font', 'video')),
  name text,
  url text not null,
  metadata jsonb,
  created_at timestamptz default now()
);
```

---

## BACKEND: API ROUTES

### `/api/generate` — POST
Accepts: `{ company_id, content_type, platform, campaign_goal, topic }`

1. Fetch company's `brand_profile` from Supabase
2. Build a rich system prompt using brand profile
3. Call Claude API (`claude-sonnet-4-20250514`) with the system prompt
4. Return structured JSON with:
   - `caption` — full social post copy
   - `hashtags` — array of 5–10 relevant hashtags
   - `cta` — call to action line
   - `ad_variations` — array of 3 objects: `{ headline, primary_text, description }`
   - `image_prompt` — detailed FLUX-ready image generation prompt
   - `video_script` — `{ hook, value_prop, cta, broll_notes }`

**Claude system prompt structure:**
```
You are a senior marketing strategist and copywriter for [company name], a [industry] company.

Brand Profile:
- Tone: [tone]
- Target Audience: [audience_description]
- Content Pillars: [content_pillars]
- Active Promotions: [active_promotions]
- Brand Voice: [additional voice notes]

Your job is to generate high-converting, on-brand marketing content that sounds human, not AI-generated.
Always write with specificity, clarity, and urgency where appropriate.
Output ONLY valid JSON matching the requested schema. No preamble.
```

### `/api/content` — POST
Save a content item to Supabase after approval.

### `/api/content/:company_id` — GET
Return all content items for the calendar, sorted by `scheduled_at`.

### `/api/content/:id` — PATCH
Update a content item (status, scheduled_at, copy edits).

### `/api/generate-image` — POST
Accepts: `{ prompt, style }`
Calls fal.ai FLUX model and returns `{ image_url }`.

### `/api/publish/:id` — POST
Publishes an approved content item to Meta via Graph API.
Updates `status = 'published'` and stores `meta_post_id`.

### `/api/companies` — GET / POST
List companies or create a new brand profile.

### `/api/campaigns` — GET / POST
CRUD for campaigns.

### `/api/analytics/:company_id` — GET
Fetches performance data from Meta Insights API for all published posts.
Also calls Claude to generate a plain-text "Weekly Performance Summary."

---

## FRONTEND: PAGES & COMPONENTS

### Global Layout
- Fixed left sidebar navigation (64px collapsed / 240px expanded)
- Top bar with company switcher dropdown, notifications bell, user avatar
- Main content area with consistent padding and max-width container
- Toast notification system (success / error / info)

---

### Page 1: Dashboard (`/`)

**Stat Cards Row (4 cards):**
- Posts This Month
- Avg. Reach
- Active Campaigns
- Top Platform

**Content Pipeline Board:**
Kanban-style columns: Draft → Approved → Scheduled → Published
Each card shows: platform icon, content type badge, creation date, thumbnail if image exists

**AI Weekly Summary Block:**
A distinct card with an AI-generated performance summary and recommendations.
Label it clearly as "AI Insights" with a subtle indicator.

**Upcoming Schedule Strip:**
Horizontal timeline of the next 7 days showing scheduled posts per day.

---

### Page 2: Generate Content (`/generate`)

**Left Panel — Brief Builder:**
- Company selector (dropdown)
- Content type selector: Post / Story / Reel / Ad / Video Script
- Platform: Instagram / Facebook / TikTok / Google Ads
- Goal: Awareness / Lead Gen / Enrollment / Promo
- Topic/offer (optional free text input)
- "Generate" button — full width, prominent

**Right Panel — Results:**
Appears after generation. Sections:

1. **Caption & Copy** — editable textarea with character count
2. **Hashtags** — pill-style tags, individually removable
3. **Ad Variations** — 3 cards side by side (Headline / Primary / Description), each with a "Copy" button
4. **Image Prompt** — displays the generated FLUX prompt with "Generate Image" button
5. **Generated Image** — displays inline once returned from fal.ai
6. **Video Script** — collapsible section with Hook / Value Prop / CTA / B-Roll Notes in separate labeled blocks

**Action Bar (bottom, sticky):**
- "Save as Draft" button
- "Approve & Schedule" button (opens scheduling modal)
- "Regenerate" button

**Scheduling Modal:**
- Date + time picker
- Platform selector (pre-filled)
- Confirm button

---

### Page 3: Content Calendar (`/calendar`)

**View Toggle:** Month / Week (default to Week)

**Weekly Grid:**
- 7 columns (Mon–Sun), rows per platform (IG, FB, TikTok, Ads)
- Each cell shows a post card: thumbnail or content type icon, status badge, time
- Click a card to open a right-side drawer with full content detail + edit options + status change

**Bulk Actions Toolbar:**
- Select multiple → Bulk approve / bulk reschedule / bulk archive

---

### Page 4: Campaigns (`/campaigns`)

**Campaign List:**
Table with: Name, Objective, Status, Date Range, Budget, # of Content Items
Row actions: View, Edit, Archive

**Create Campaign:**
Slide-over panel (not a separate page) with form fields matching the DB schema.

**Campaign Detail:**
On click: shows all content items tied to that campaign in a grid view.

---

### Page 5: Assets (`/assets`)

**Upload Zone:**
Drag-and-drop area for uploading brand assets to Supabase Storage.

**Asset Grid:**
Filterable by type (Logo / Image / Template / Video).
Each card: thumbnail, asset name, type badge, "Copy URL" button, delete.

---

### Page 6: Analytics (`/analytics`)

**Metric Cards:** Total Reach, Total Impressions, Avg CTR, Avg CPL

**Performance Chart:**
Line chart (recharts) showing reach + impressions over past 30 days.

**Top Performing Content:**
Table: Thumbnail | Type | Platform | Reach | CTR | Published Date

**AI Insights Panel:**
Claude-generated weekly summary with actionable recommendations.
Shows a "Regenerate Insights" button.

---

### Page 7: Brand Setup (`/brand`)

**Multi-step onboarding form** (also used for editing):

Step 1: Company Basics — Name, Industry, Tagline
Step 2: Audience — Target demographics, pain points, desired outcome
Step 3: Voice & Tone — Tone dropdown + freeform brand voice description
Step 4: Content Pillars — Up to 5 pillars (add/remove dynamically)
Step 5: Active Promotions — Current offers, seasonal campaigns, key messages
Step 6: Brand Colors — Color pickers for Primary / Secondary / Accent

On complete: serialize full profile to `brand_profile` JSON and save to Supabase.

---

## UI DESIGN SYSTEM

This is a **tier-1 SaaS product UI**. The aesthetic benchmark is: Linear, Vercel Dashboard, Notion, Loom, and Arc Browser. Every element must feel intentional and polished.

### Design Principles
- Dark mode first. Background: `#0A0A0F`. Surface: `#111118`. Elevated: `#18181F`
- No white backgrounds anywhere in the app
- No generic card shadows — use subtle border glow and background differentiation
- Spacing is generous and consistent. Use an 8px base grid
- Interactions must feel responsive — every clickable element has a hover + active state

### Typography
- Import from Google Fonts:
  - Display/Headings: **"Syne"** — geometric, strong, modern
  - Body/UI: **"DM Sans"** — clean, readable, not generic
- Heading scale: 32px / 24px / 20px / 16px
- Body: 14px standard, 13px secondary/meta text
- Letter spacing: -0.02em on headings, normal on body

### Color Palette (CSS Variables)
```css
:root {
  --bg-base: #0A0A0F;
  --bg-surface: #111118;
  --bg-elevated: #18181F;
  --bg-hover: #1E1E28;

  --border: rgba(255,255,255,0.07);
  --border-strong: rgba(255,255,255,0.12);

  --accent: #6C63FF;           /* electric violet */
  --accent-hover: #7D75FF;
  --accent-muted: rgba(108,99,255,0.15);

  --text-primary: #F0F0F5;
  --text-secondary: #8B8B9E;
  --text-muted: #5A5A70;

  --success: #22C55E;
  --warning: #F59E0B;
  --error: #EF4444;
  --info: #3B82F6;

  --status-draft: #5A5A70;
  --status-approved: #3B82F6;
  --status-scheduled: #F59E0B;
  --status-published: #22C55E;
}
```

### Component Standards

**Buttons:**
- Primary: `bg-accent` with 6px border-radius, `font-medium`, `tracking-wide`
- Secondary: transparent with `border-border` and hover `bg-elevated`
- Destructive: `bg-error/10 text-error border-error/20`
- All buttons: 36px height standard, 44px for CTAs
- No box shadows — use glow: `box-shadow: 0 0 20px rgba(108,99,255,0.3)` on primary hover

**Cards:**
- Background: `var(--bg-surface)`
- Border: `1px solid var(--border)`
- Border-radius: 12px
- Hover: border brightens to `var(--border-strong)`, background shifts to `var(--bg-elevated)`
- No drop shadows

**Sidebar:**
- Background: `var(--bg-base)` with `border-right: 1px solid var(--border)`
- Active nav item: `bg-accent-muted` with `text-accent` and left accent bar `3px solid var(--accent)`
- Nav icons: 18px, consistent stroke icons (use lucide-react)
- Transition: smooth 200ms width collapse/expand

**Status Badges:**
- Pill shape, 5px border-radius
- Uses status color variables with 15% opacity background + full opacity text
- Example: `background: rgba(34,197,94,0.12); color: #22C55E; border: 1px solid rgba(34,197,94,0.2)`

**Inputs / Selects / Textareas:**
- Background: `var(--bg-elevated)`
- Border: `1px solid var(--border)`
- Focus: border color transitions to `var(--accent)` with subtle glow
- No white/light backgrounds
- Placeholder: `var(--text-muted)`

**Tables:**
- Header: `var(--bg-elevated)` with `var(--text-secondary)`
- Row hover: `var(--bg-hover)`
- Row border: `1px solid var(--border)` bottom only
- No outer table border

**Loading States:**
- Skeleton loaders (animated shimmer) for all data-fetching states
- Shimmer: gradient sweep from `var(--bg-elevated)` to `var(--bg-hover)`
- Full-page loader: centered logo + subtle pulse animation
- AI generation: animated gradient border on the result container while loading

**Toasts:**
- Bottom-right position
- Slide up + fade in
- Same surface card style with status left border

### Motion & Micro-Interactions
- Page transitions: 150ms fade-in
- Sidebar toggle: 200ms width transition, content reflows smoothly
- Cards: `transform: translateY(-2px)` on hover, 150ms ease
- Buttons: scale(0.97) on active, 100ms
- Modal/drawer open: 200ms slide from right + backdrop fade
- Generated content reveal: staggered fade-in per section, 100ms apart
- Loading shimmer: 1.5s infinite gradient sweep animation

### Icons
- Use `lucide-react` exclusively
- Size: 16px in nav, 18px in buttons, 20px for feature icons
- Stroke-width: 1.5 consistently

---

## AI CONTENT GENERATION — IMPLEMENTATION DETAIL

### Claude API Call Structure

```javascript
const systemPrompt = `
You are a world-class marketing strategist and copywriter working exclusively for ${company.name}.

BRAND BRIEFING:
- Industry: ${company.industry}
- Tagline: "${company.tagline}"
- Tone: ${company.tone}
- Target Audience: ${company.audience_description}
- Content Pillars: ${company.content_pillars.join(', ')}
- Active Promotions: ${company.active_promotions}

WRITING RULES:
- Never sound like AI. Sound like a real marketing team.
- Use active voice. Be specific. Avoid clichés.
- Match tone perfectly: ${company.tone}
- Always include a clear, direct call to action.
- For ads: lead with the benefit, not the feature.
- For social: hook within the first 5 words.

OUTPUT: Return ONLY a valid JSON object. No markdown. No preamble.
Schema: { caption, hashtags[], cta, ad_variations[{headline, primary_text, description}], image_prompt, video_script{hook, value_prop, cta, broll_notes} }
`;
```

### Image Generation (fal.ai FLUX)

```javascript
const result = await fal.subscribe("fal-ai/flux/dev", {
  input: {
    prompt: imagePrompt,
    image_size: "landscape_16_9",
    num_inference_steps: 28,
    guidance_scale: 3.5,
    num_images: 1,
    enable_safety_checker: true
  }
});
return result.images[0].url;
```

---

## SCHEDULING & PUBLISHING

### Bull Queue Setup (server/jobs/publishJob.js)
- Queue name: `content-publish`
- On job: fetch content item by ID, call Meta Graph API, update status + store meta_post_id
- Retry: 3 attempts with exponential backoff
- On failure: update status to `'failed'`, log error

### Meta Graph API Publishing
```javascript
// Instagram
POST /{ig-user-id}/media  → creates container
POST /{ig-user-id}/media_publish  → publishes

// Facebook
POST /{page-id}/photos  or  /feed
```

---

## ERROR HANDLING

- All API routes: wrap in try/catch, return `{ error: message, code }` with appropriate HTTP status
- Frontend: global error boundary in React
- Failed AI generation: show inline error with "Retry" button
- Failed publish: toast error + flag the content item with `status: 'failed'`
- Supabase errors: handle auth expiry, row-level security violations explicitly

---

## README.md

Generate a complete README with:
1. Project overview
2. Prerequisites (Node 18+, Redis, Supabase project, API keys)
3. Installation steps
4. Environment variable setup
5. Database migration instructions
6. Running locally (dev mode)
7. Building for production
8. API key setup guides (Anthropic, fal.ai, Meta, Supabase)

---

## DEVELOPMENT PRIORITIES

Build in this order:
1. Supabase schema + backend scaffolding + env setup
2. Auth flow (login/logout with Supabase Auth)
3. Brand Setup page (this feeds all AI generation)
4. Generate Content page + Claude API integration
5. Content Calendar with Supabase data
6. Dashboard with live data
7. Campaigns + Assets pages
8. Analytics page + Claude insights
9. Meta publishing integration
10. Bull queue for scheduling
11. Polish: animations, loading states, empty states, error states

---

## FINAL NOTES FOR CLAUDE CODE

- Write production-quality code. No TODO comments left in place.
- Every page must have a proper empty state (no blank white boxes).
- All forms must have validation with inline error messages.
- The app must be fully functional end-to-end with mock data fallbacks where API keys are missing.
- Include a seed script (`/server/seed.js`) that populates a demo company with sample content items so the UI is never empty on first load.
- Code must be modular and maintainable — no 500-line files.
- Use React Query (TanStack Query) for all data fetching on the frontend.
- Use Zod for request validation on the backend.
