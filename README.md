# ⚡ VentureConnect AI

> AI-powered platform connecting startup founders with investors.

## 🚀 Quick Deploy (Under 15 minutes)

### Step 1: Supabase Setup
1. Go to [app.supabase.com](https://app.supabase.com) → New Project
2. Go to **SQL Editor** → paste contents of `supabase-schema.sql` → Run
3. Go to **Settings → API** → copy `URL` and `anon key`

### Step 2: Clone & Configure
```bash
git clone <your-repo>
cd ventureconnect
cp .env.example .env.local
# Fill in your SUPABASE_URL, SUPABASE_ANON_KEY, OPENAI_API_KEY
```

### Step 3: Run Locally
```bash
npm install
npm run dev
# Open http://localhost:3000
```

### Step 4: Deploy to Vercel
```bash
npm i -g vercel
vercel
# Add env vars in Vercel dashboard
```

## 🏗️ Architecture

```
app/
├── auth/           → Login + Signup (role selection)
├── dashboard/      → Founder & Investor dashboards
│   ├── FounderDashboard.tsx  → Create startups, generate AI pitch
│   └── InvestorDashboard.tsx → Browse & filter startups
├── startup/[id]/   → Startup detail + AI analysis
└── api/
    └── generate-pitch/  → Single OpenAI call → GPT-4o Mini
lib/
├── supabase.ts         → Browser client
└── supabase-server.ts  → Server client (for API routes)
supabase-schema.sql     → Run this in Supabase SQL Editor
```

## 🤖 AI Features
- **Elevator Pitch** — 2-3 sentence compelling pitch
- **Investor Summary** — Market opportunity & why-now analysis  
- **Strengths & Risks** — Honest VC-style assessment
- **Investment Score** — 1-10 attractiveness rating
- **Single API call** — GPT-4o Mini for cost efficiency

## 👥 User Roles
| Founder | Investor |
|---------|----------|
| Create startup profiles | Browse all startups |
| Generate AI pitch | Filter by industry |
| View AI analysis | Sort by AI score |
| — | Contact founders via email |

## 🔑 Environment Variables
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
OPENAI_API_KEY=
```
