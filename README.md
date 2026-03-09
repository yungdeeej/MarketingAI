# AI Marketing Autopilot

A full-stack AI-powered marketing platform that autonomously generates, manages, approves, schedules, and publishes marketing content across social and ad channels. Built as a production-grade SaaS-style internal tool.

## Tech Stack

| Layer | Tool |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express |
| Database | Supabase (Postgres + Storage + Auth) |
| AI Text | Anthropic Claude API (`claude-sonnet-4-20250514`) |
| AI Images | fal.ai (FLUX model) |
| Queue | BullMQ + Redis (for scheduled publishing jobs) |
| Publishing | Meta Graph API (Instagram + Facebook) |
| Export | CSV export for Google Ads |
| Auth | Supabase Auth (email/password) |

## Prerequisites

- **Node.js** 18+ and npm
- **Redis** (optional, for scheduled publishing queue)
- **Supabase** project (free tier works for development)
- **API Keys**: Anthropic, fal.ai (optional), Meta (optional)

## Installation

```bash
# Clone the repo
git clone <repo-url>
cd marketing-autopilot

# Install root dependencies
npm install

# Install server dependencies
cd server && npm install && cd ..

# Install client dependencies
cd client && npm install && cd ..
```

## Environment Variables

Copy `.env.example` to `.env` and fill in your keys:

```bash
cp .env.example .env
```

| Variable | Required | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | No* | Claude API key for AI content generation |
| `SUPABASE_URL` | Yes | Your Supabase project URL |
| `SUPABASE_ANON_KEY` | Yes | Supabase anonymous/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Supabase service role key (backend only) |
| `FAL_API_KEY` | No* | fal.ai API key for image generation |
| `META_ACCESS_TOKEN` | No* | Meta Graph API access token |
| `META_APP_ID` | No | Meta App ID |
| `META_APP_SECRET` | No | Meta App Secret |
| `REDIS_URL` | No* | Redis connection URL for job queue |
| `PORT` | No | Server port (default: 3001) |

*The app works without these keys using mock data fallbacks.

## Database Migration

Run the SQL migration in your Supabase SQL Editor:

1. Go to your Supabase Dashboard → SQL Editor
2. Copy and paste the contents of `server/migrations/001_initial_schema.sql`
3. Execute the query

This creates the `companies`, `campaigns`, `content_items`, and `brand_assets` tables.

## Seeding Demo Data

After running the migration, seed the database with a demo company and sample content:

```bash
npm run seed
```

## Running Locally (Development)

```bash
# Run both client and server concurrently
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

## Building for Production

```bash
# Build the React client
npm run build

# Start the production server
npm start
```

The built client files are served from `client/dist/`.

## API Key Setup Guides

### Anthropic (Claude API)
1. Sign up at [console.anthropic.com](https://console.anthropic.com)
2. Navigate to API Keys and create a new key
3. Add it as `ANTHROPIC_API_KEY` in your `.env`

### fal.ai (Image Generation)
1. Sign up at [fal.ai](https://fal.ai)
2. Generate an API key from your dashboard
3. Add it as `FAL_API_KEY` in your `.env`

### Meta (Facebook/Instagram Publishing)
1. Create a Meta Developer account at [developers.facebook.com](https://developers.facebook.com)
2. Create a new app and add the Instagram Graph API and Pages API
3. Generate a long-lived Page Access Token
4. Add `META_ACCESS_TOKEN`, `META_APP_ID`, and `META_APP_SECRET` to your `.env`

### Supabase
1. Create a project at [supabase.com](https://supabase.com)
2. Go to Settings → API to find your URL and keys
3. Add `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to your `.env`

## Project Structure

```
/marketing-autopilot
  /client              ← React frontend (Vite)
    /src
      /components      ← Reusable UI components
      /pages           ← Route pages
      /hooks           ← Custom React hooks
      /lib             ← API client, Supabase client
      /styles          ← Global CSS
  /server              ← Node.js + Express backend
    /routes            ← API route handlers
    /services          ← Business logic (Claude, fal.ai, Meta, Supabase)
    /jobs              ← BullMQ job processors
    /middleware         ← Request validation
    /migrations        ← SQL migration files
  /shared              ← Shared constants
  .env.example
  README.md
```

## Features

- **AI Content Generation**: Generate social posts, ads, video scripts, and more using Claude
- **AI Image Generation**: Create on-brand visuals with fal.ai FLUX
- **Content Calendar**: Visual weekly/monthly calendar with drag-and-drop scheduling
- **Campaign Management**: Organize content around marketing objectives
- **Brand Profiles**: Multi-step brand setup that feeds all AI generation
- **Analytics Dashboard**: Performance tracking with AI-powered insights
- **Meta Publishing**: Direct publishing to Instagram and Facebook
- **Scheduled Publishing**: Queue-based publishing with BullMQ + Redis
- **Asset Management**: Upload and organize brand assets
- **Dark Mode UI**: Premium dark theme inspired by Linear, Vercel, and Notion
