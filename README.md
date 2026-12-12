# Amit Kumar — Dynamic E-commerce, Performance Marketing & AI Growth Portfolio

A full-stack Next.js (App Router) portfolio, interactive marketing analytics dashboard, 8-stage case study library, blog platform, and Admin CMS built with Tailwind CSS, Framer Motion, Recharts, and Supabase.

## Features

- **Personal Brand & Hero**: Live availability indicator, animated role switcher, custom/placeholder portrait, dynamic PDF resume download (`/api/resume`), and social links.
- **Interactive Campaign Performance Dashboard**: Filter by platform (`Amazon Ads`, `Flipkart Ads`, `Google Ads`, `Meta Ads`, `Meesho Ads`), Revenue vs Ad Spend charts, ROAS comparison, Monthly scaling trends, sortable campaign table, and transparent Demo vs Verified data labeling.
- **8-Stage Case Studies (`/case-studies`)**: Challenge, Initial Situation, Objective, Strategy, Execution, Optimization, Results, Key Learnings, and supporting dashboard/creative screenshot galleries.
- **Projects & Category Filters**: Filterable across 7 disciplines with interactive detail modals and attached screenshots/files.
- **Marketing Insights & Blog (`/blog`)**: Category filters, tag search, SEO metadata, draft/publish workflow, and Markdown-formatted article rendering.
- **Secure Admin CMS (`/admin`)**: Full CRUD management for Profile, Resume, Experience, Skills, Achievements, Projects, Campaigns (including CSV report import), Case Studies, Blog Posts, File Uploads, and Contact Inquiries.

## Quick Start (Local Development)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open [http://localhost:3000](http://localhost:3000) and visit `/admin` to manage content.
   - When Supabase environment variables are not configured, the app runs automatically in **Local File Store mode** (`data/portfolio-db.json` + `public/uploads/`).
   - Default local admin login (override via `.env.local`):
     - Email: `admin@amitkumar.growth`
     - Password: `AmitGrowth@2026`

## Connecting Supabase & Deploying to Vercel

1. Create a new Supabase project and open the **SQL Editor**.
2. Paste and execute the contents of [`supabase/schema.sql`](supabase/schema.sql). This creates all 9 tables, Row Level Security (RLS) policies, and the `portfolio-media` Storage bucket.
3. In **Authentication > Users**, create your Admin user email & password.
4. Copy `.env.example` to `.env.local` (for local) and add the same variables in your **Vercel Project Settings > Environment Variables**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET=portfolio-media`
   - `ADMIN_EMAIL` (optional restrict admin email)
5. Deploy to Vercel (`vercel` or connect your Git repository).

## CSV Campaign Import Format

In **Admin > Campaigns & Data > Import CSV Report**, upload a `.csv` file with headers:
```csv
campaignName,platform,duration,month,adSpend,revenue,tacos,impressions,clicks,orders,currency,notes
```
ROAS, ACOS, CTR, CPC, and Conversion Rate are automatically computed if omitted.
