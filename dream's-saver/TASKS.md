# Dream's Saver – Full-Stack Implementation Tasks

Task list to complete the full-stack app. Stack: **React 18, TypeScript, Vite, Supabase, TanStack React Query, Zustand, Zod, Framer Motion, React Router, Lucide React, react-hot-toast.**

---

## Phase 1: Project foundation

- [ ] **1.1** Set up Supabase project: create project in Supabase dashboard, copy `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` into `.env`.
- [ ] **1.2** Add Supabase client: create `src/lib/supabase.ts` (createClient from `@supabase/supabase-js`), export typed client.
- [ ] **1.3** Add env types: create `src/vite-env.d.ts` (or extend) with `ImportMeta.env.VITE_SUPABASE_*` types.
- [ ] **1.4** Configure React Router: wrap app in `BrowserRouter`, add `Routes`/`Route` structure and a simple layout (e.g. `src/layouts/MainLayout.tsx`).
- [ ] **1.5** Add path aliases: configure `@/` (or `~/`) in `vite.config.ts` and `tsconfig.json` for `src/`.

---

## Phase 2: Database & backend (Supabase)

- [ ] **2.1** Design `dreams` table: columns e.g. `id` (uuid), `user_id` (uuid, FK to auth.users), `title` (text), `content` (text), `dream_date` (date), `mood` (text or enum), `tags` (text[] or jsonb), `created_at`, `updated_at`.
- [ ] **2.2** Create migration: SQL migration in Supabase for `dreams` table and indexes (e.g. on `user_id`, `dream_date`).
- [ ] **2.3** Enable Row Level Security (RLS): policies so users can only read/write their own dreams (e.g. `auth.uid() = user_id`).
- [ ] **2.4** (Optional) Add `profiles` table: extend auth with profile (display_name, avatar_url) and RLS; trigger to create profile on signup.
- [ ] **2.5** Generate TypeScript types: use Supabase CLI or dashboard to export DB types; create `src/types/database.ts` (or `supabase.ts`) for tables.

---

## Phase 3: Auth (Supabase Auth)

- [ ] **3.1** Auth context/store: create `src/contexts/AuthContext.tsx` (or Zustand store) that uses `supabase.auth.getSession()` and `onAuthStateChange`, exposes `user`, `session`, `signIn`, `signUp`, `signOut`, `loading`.
- [ ] **3.2** Sign-up page: `src/pages/SignUp.tsx` – form (email, password, optional display name), validation with Zod, call `signUp`, redirect or show confirmation.
- [ ] **3.3** Sign-in page: `src/pages/SignIn.tsx` – email/password form, Zod validation, `signIn`, redirect to app home.
- [ ] **3.4** Protected routes: create `ProtectedRoute` (or wrapper) that redirects to sign-in when not authenticated; wrap dashboard/home routes.
- [ ] **3.5** Auth UI in layout: in `MainLayout`, show “Sign in” / “Sign up” when logged out, and user menu (or avatar) + “Sign out” when logged in; use Lucide icons.

---

## Phase 4: Core data layer (React Query + Supabase)

- [ ] **4.1** QueryClient setup: wrap app with `QueryClientProvider` in `main.tsx` (or App), default options (staleTime, retry).
- [ ] **4.2** Dreams API helpers: create `src/api/dreams.ts` – functions that use `supabase.from('dreams')` for `listDreams(userId, filters?)`, `getDream(id)`, `createDream(dream)`, `updateDream(id, dream)`, `deleteDream(id)`.
- [ ] **4.3** Zod schemas: define `DreamSchema`, `CreateDreamSchema` (and optionally `UpdateDreamSchema`) in `src/schemas/dream.ts` for validation.
- [ ] **4.4** React Query hooks: create `src/hooks/useDreams.ts` – `useDreams(filters)`, `useDream(id)`, `useCreateDream()`, `useUpdateDream()`, `useDeleteDream()` with proper cache keys and invalidation.
- [ ] **4.5** (Optional) Zustand store: if using Zustand for UI state (e.g. filters, selected dream), add a small store in `src/stores/` and keep server state in React Query.

---

## Phase 5: Dreams UI – list & detail

- [ ] **5.1** Home/Dashboard page: `src/pages/Home.tsx` or `Dashboard.tsx` – list of user’s dreams (cards or table), use `useDreams()`, show title, date, mood, excerpt; empty state when no dreams.
- [ ] **5.2** Dream list component: `src/components/dreams/DreamList.tsx` – map over dreams, link to detail, optional filters (date range, mood, search).
- [ ] **5.3** Dream detail page: `src/pages/DreamDetail.tsx` – route `/:id`, `useDream(id)`, show full dream (title, content, date, mood, tags); edit/delete buttons.
- [ ] **5.4** Loading and error states: skeletons or spinners for list/detail; toast (react-hot-toast) or inline error messages on mutation failure.

---

## Phase 6: Create & edit dream

- [ ] **6.1** New dream page/form: `src/pages/NewDream.tsx` (or `CreateDream.tsx`) – form with title, content (textarea or rich text), dream_date, mood, tags; validate with Zod, submit via `useCreateDream()`.
- [ ] **6.2** Edit dream page: `src/pages/EditDream.tsx` – same form prefilled with `useDream(id)`, submit via `useUpdateDream()`.
- [ ] **6.3** Reusable form component: `src/components/dreams/DreamForm.tsx` – shared fields and validation, used by both create and edit; Framer Motion for subtle transitions if desired.
- [ ] **6.4** Date picker: use native `type="date"` or a small library for `dream_date`; default to today for new dreams.

---

## Phase 7: UX polish & navigation

- [ ] **7.1** Navigation: in `MainLayout`, add nav links – Home, New Dream, and (optional) Stats or Calendar; highlight active route (React Router `NavLink`).
- [ ] **7.2** Animations: use Framer Motion for list items (stagger), page transitions, or modal open/close.
- [ ] **7.3** Toasts: on create/update/delete success and on errors, use react-hot-toast with clear messages.
- [ ] **7.4** Responsive layout: ensure layout and forms work on mobile (e.g. single column, touch-friendly buttons).

---

## Phase 8: Optional enhancements

- [ ] **8.1** Search/filter: filter dreams by keyword (title/content), date range, mood; persist in URL (search params) or Zustand.
- [ ] **8.2** Tags: allow adding/editing tags (e.g. chip input); filter by tag in list.
- [ ] **8.3** Stats or calendar view: simple stats (e.g. dreams per week) or calendar showing days with dreams (optional).
- [ ] **8.4** Export: export dreams as JSON or Markdown (client-side or simple API).
- [ ] **8.5** Profile/settings: edit display name or avatar if `profiles` exists; change password via Supabase Auth.

---

## Phase 9: Quality & deploy

- [ ] **9.1** Error boundaries: add at least one error boundary so uncaught errors don’t blank the app.
- [ ] **9.2** ESLint: fix any lint errors; ensure React hooks and TypeScript rules pass.
- [ ] **9.3** Build: run `npm run build`, fix build errors and env for production (`VITE_SUPABASE_*` in deploy env).
- [ ] **9.4** Deploy: deploy frontend (e.g. Vercel, Netlify) with env vars; Supabase is already hosted.

---

## Suggested route structure

```text
/                 → Home (dream list) or redirect to /dreams
/sign-in          → SignIn
/sign-up          → SignUp
/dreams           → Dream list (or Home)
/dreams/new       → New dream form
/dreams/:id       → Dream detail
/dreams/:id/edit  → Edit dream form
```

---

## File/folder sketch

```text
src/
  api/           → dreams.ts (Supabase calls)
  components/    → shared (Button, Input, Layout) + dreams/ (DreamList, DreamForm, DreamCard)
  contexts/      → AuthContext
  hooks/         → useDreams, useAuth (if not in context)
  layouts/       → MainLayout
  lib/           → supabase.ts
  pages/         → SignIn, SignUp, Home, DreamDetail, NewDream, EditDream
  schemas/       → dream.ts (Zod)
  stores/        → (optional) UI store
  types/         → database.ts, dream.ts
  App.tsx
  main.tsx
```

---

*If your PRD has different features (e.g. sharing, themes, reminders), add or adjust tasks in this list and we can refine implementation steps.*
