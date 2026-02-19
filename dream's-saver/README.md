# Dream's Saver 🌙

**AI-powered dream journaling app** — Track, analyze, and uncover the hidden meanings in your subconscious mind with Gemini AI.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite 6 |
| Routing | React Router v7 |
| State | Zustand v5 |
| Server State | TanStack React Query v5 |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth (Email + Google OAuth) |
| AI | Google Gemini 1.5 Flash via Supabase Edge Function |
| Animations | Framer Motion v11 |
| Validation | Zod v3 |
| Styling | Pure CSS (custom design system) |
| Toasts | react-hot-toast |
| Dates | date-fns v4 |

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_APP_URL=http://localhost:5173
```

### 3. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the contents of `supabase/schema.sql`
3. Enable **Google OAuth** in Authentication → Providers → Google (add your Google OAuth credentials)
4. In **Authentication → URL Configuration**, add `http://localhost:5173/**` to allowed redirect URLs

### 4. Deploy the Edge Function

```bash
# Install Supabase CLI
npm install -g supabase

# Login and link project
supabase login
supabase link --project-ref your-project-ref

# Set Gemini API key as a secret (NEVER put this in .env)
supabase secrets set GEMINI_API_KEY=your_gemini_api_key

# Deploy the function
supabase functions deploy analyze-dream
```

### 5. Run the app

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## Project Structure

```
dreamsaver/
├── src/
│   ├── components/
│   │   ├── auth/
│   │   │   ├── AuthModal.jsx        # Login/Signup/ForgotPassword modal
│   │   │   └── ProtectedRoute.jsx   # Route guard for authenticated pages
│   │   ├── dream/
│   │   │   ├── DreamCard.jsx        # Dream card with skeleton loader
│   │   │   ├── NewDreamModal.jsx    # Create new dream modal
│   │   │   └── AIInsightPanel.jsx   # Gemini AI insight display
│   │   └── layout/
│   │       └── Navbar.jsx           # Sticky navigation
│   ├── hooks/
│   │   └── useDreams.js             # React Query hooks for all dream operations
│   ├── lib/
│   │   └── utils.js                 # Zod schemas, date helpers, mood config
│   ├── pages/
│   │   ├── LandingPage.jsx          # Hero + particles + feature cards
│   │   ├── DashboardPage.jsx        # Dream grid with search/filter/sort
│   │   ├── DreamDetailPage.jsx      # Full dream + AI insight + edit/delete
│   │   └── UpgradePage.jsx          # Plan comparison + waitlist
│   ├── store/
│   │   ├── authStore.js             # Zustand auth + profile state
│   │   └── uiStore.js               # Zustand modal/UI state
│   ├── supabase/
│   │   └── client.js                # Supabase client instance
│   ├── App.jsx                      # Router + QueryClient + global modals
│   ├── main.jsx                     # React entry point
│   └── index.css                    # Global design system CSS
├── supabase/
│   ├── schema.sql                   # Database schema + RLS + triggers
│   └── functions/
│       └── analyze-dream/
│           └── index.ts             # Gemini AI Edge Function (Deno)
├── .env.local                       # Local secrets (gitignored)
├── .env.example                     # Template for secrets
├── vite.config.js
└── package.json
```

---

## Features

### ✅ Phase 1 (Implemented)

- 🌙 **Landing Page** — Animated floating particles, quick dream input, feature cards
- 🔐 **Auth** — Email/password + Google OAuth via Supabase, Zod validation
- 📝 **Dream Journal** — Create, read, update, delete dreams with mood tagging
- 🤖 **AI Insights** — Gemini 1.5 Flash analysis (symbols, themes, reflection questions)
- 📊 **Dashboard** — Stats bar, search, mood filter, sort, responsive grid
- 🎯 **Freemium Limit** — 5 free AI insights, upgrade gate
- 🔒 **Row-Level Security** — Users can only access their own data
- 💫 **Animations** — Framer Motion page transitions and card entrances

### 🔮 Phase 2 (Roadmap)

- 💳 Stripe subscription billing for Premium
- 📈 Pattern visualization charts (Recharts)
- 🔔 Dream journaling reminders
- 📤 Export journal as PDF
- 🌐 Dream symbol database

---

## Environment Variables

| Variable | Description | Where |
|----------|-------------|-------|
| `VITE_SUPABASE_URL` | Your Supabase project URL | `.env.local` |
| `VITE_SUPABASE_ANON_KEY` | Supabase anonymous key (safe for client) | `.env.local` |
| `VITE_APP_URL` | App base URL for OAuth redirects | `.env.local` |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Stripe key (Phase 2) | `.env.local` |
| `GEMINI_API_KEY` | Google Gemini API key | **Supabase Secrets only** |
| `SUPABASE_SERVICE_ROLE_KEY` | Auto-available in Edge Functions | Supabase runtime |

> ⚠️ **Never** put `GEMINI_API_KEY` or `SUPABASE_SERVICE_ROLE_KEY` in `.env.local` — they are set as Supabase secrets and only available server-side in Edge Functions.

---

## Acceptance Criteria Status

- [x] Responsive layout (375px / 768px / 1280px / 1920px)
- [x] Supabase RLS policies prevent cross-user access
- [x] AI insight generation end-to-end (dream → Edge Function → insight)
- [x] Free tier limit enforced (6th request shows upgrade modal)
- [x] Google OAuth login + profile row creation via DB trigger
- [x] All forms have Zod validation with inline error messages
- [x] Loading and error states handled for all async operations
- [x] Framer Motion page transitions without layout shift
- [ ] Stripe integration (Phase 2)
- [ ] Core Web Vitals audit on Vercel deployment

---

## Deployment

### Vercel (recommended)

```bash
npm run build
# Deploy dist/ to Vercel
```

Set all `VITE_*` environment variables in your Vercel project settings.

---

## License

MIT — Dream freely. 🌙
