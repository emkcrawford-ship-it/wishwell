# Wishwell — Disney Vacation Trip Planner

An independent trip-planning web app for Disneyland Resort and Walt Disney World Resort. Not affiliated with,
endorsed by, or sponsored by The Walt Disney Company.

> **Where this stands:** this is a production-shaped MVP scaffold. The full user flow (homepage → questionnaire →
> dashboard → budget/hotels/itinerary/dining/packing/checklist/assistant → upgrade) is implemented and runnable
> today using a local-storage data layer, so you can try the whole product without any credentials. Wiring in real
> Supabase persistence, Stripe billing, and a live AI key is a matter of following the steps below — the schema,
> RLS policies, and API routes are already written to support it.

## 0. Production hardening log (Phase 1 & 2)

A full code audit was performed before any hardening work started; the findings and their Critical/High/Medium/Low
categorization are preserved in the project history. This section tracks what's been fixed since.

**Fixed — Critical:**
- Stripe webhook idempotency: unique index on `stripe_event_id`/`stripe_checkout_session_id` (migration 002) plus
  webhook logic that updates the existing `pending` payment row instead of inserting a new one on redelivery
- `/admin` now requires `profiles.role = 'admin'`, enforced in both middleware (defense-in-depth) and a real
  `is_admin()` RLS policy (migration 002) — previously any logged-in user could open it
- Closed the dead-end password-reset flow: `/account/reset-password` now exists and completes the flow started by
  `/forgot-password`
- Added a real logout control and made the nav bar session-aware (was static, always showed "Log in")
- `/api/assistant` now validates input with zod, rate-limits (20 msgs / 10 min per user or IP), and has a hard
  timeout + one retry against the Anthropic API — previously fully unprotected

**Fixed — High:**
- Added `/account` (was missing despite being a protected route in middleware)
- Added security headers (CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy) in `next.config.mjs`
- Added explicit indexes on every foreign-key column, since Postgres doesn't create these automatically
  (migration 002)
- Added `error.tsx`, `not-found.tsx`, and a root `loading.tsx` — previously none of the App Router convention
  files existed
- Added per-page metadata (title/description/OG/Twitter/canonical), `robots.ts`, and `sitemap.ts`
- `/api/checkout` now rate-limits and writes a `pending` payment row before redirecting, so abandoned checkouts
  are reconcilable

**Fixed — Medium:**
- Questionnaire option buttons now carry proper `role="radiogroup"`/`role="radio"`/`aria-checked` semantics instead
  of being unlabeled buttons
- Added `updated_at` triggers on `trips` and `budget_entries`
- Added a unique constraint preventing duplicate collaborator invites
- Added `/api/health` for uptime monitoring (checks the app process and a live Supabase query)

**Fixed — the Phase 1 launch blocker (trip persistence):**
- Trips, packing items, and planning tasks are now read from and written to real Supabase tables (`trips.answers`, `packing_items`, `planning_tasks`), not `localStorage`. A trip created on one device is now visible from any other device, for the same logged-in account, protected by the existing RLS policies.
- Deliberate scoping decision, made explicitly rather than by accident: `budget_entries` and `itinerary_days`/`itinerary_blocks` are **not** persisted as separate rows. The budget calculator and itinerary generator are pure functions of `trips.answers`, so persisting their computed output separately would create two sources of truth that can drift, for no correctness benefit — persisting the input is sufficient. Packing items and planning tasks are different: they hold genuinely user-editable state (checked, custom items, completion) that isn't a pure function of anything, so they get real tables.
- The account page now lists a user's trips, closing a real gap: previously, once someone navigated away from a trip's URL, there was no way back to it without a bookmark.
- The old localStorage demo-fallback (`FALLBACK_DEMO_ANSWERS`, shown whenever a trip ID wasn't found) is removed — it's dead weight now that `/trip/*` is already auth-gated by middleware, and a `notFound` state (with a link back to start a new trip) is the honest replacement for "this trip doesn't exist or isn't yours."

**Still open, unchanged from the prior audit:**
- Admin dashboard remains a static, honestly-labeled shell (Launch Plan explicitly cut this from V1 — direct SQL is the documented process for now).
- Itinerary lock state still doesn't survive a style switch.
- No analytics or error-monitoring vendor is wired in yet.
- The in-memory rate limiter is still per-instance only.

---



**Promise:** plan a Disney vacation in ~10 minutes instead of ~30 hours of research.

**Primary users:** first-time families, parents of young kids, multigenerational groups, couples, adult-only
travelers, budget-conscious travelers, guests with accessibility/sensory needs, and overwhelmed first-timers.

**Differentiators vs. a blog or spreadsheet:**
- A guided, one-question-at-a-time intake that produces a real budget, hotel shortlist, itinerary, and packing list
- Every recommendation shows its tradeoff, not just a ranking or a single number
- Estimates are always labeled as estimates, with a source date
- A real-time assistant for "plans changed" moments, honest about not having live park data

## 2. MVP scope

1. Account creation (Supabase Auth: email/password)
2. Guided trip questionnaire (25 questions, skippable, auto-saving)
3. Disneyland + Walt Disney World destination selection
4. Personalized trip dashboard (budget, hotel, itinerary, dining, packing, checklist links)
5. Budget calculator with category breakdown and a "Find Savings" tool
6. Basic best-time-to-go comparison (confidence-leveled, not guaranteed)
7. Hotel comparison with explicit tradeoffs
8. Personalized itinerary in 3 styles (Relaxed / Balanced / Maximize), with lockable blocks
9. Packing list generator with custom items
10. Planning checklist with due-date guidance
11. AI assistant (falls back to a clear demo response without an API key)
12. Stripe one-time "Trip Concierge Pass" checkout + webhook
13. Admin dashboard shell listing every content-management surface the schema supports

Deferred to v2 (see Roadmap): collaboration/voting UI, live crowd/weather data feeds, calendar export, printable
travel binder, additional destinations (Universal, Disney Cruise Line, international parks).

## 3. Sitemap

```
/                          Homepage
/login /signup /forgot-password
/onboarding
/trip/new                  Guided questionnaire
/trip/[id]                 Trip dashboard
/trip/[id]/budget
/trip/[id]/dates
/trip/[id]/hotels
/trip/[id]/itinerary
/trip/[id]/dining
/trip/[id]/packing
/trip/[id]/checklist
/trip/[id]/assistant
/upgrade
/admin
/privacy /terms /disclaimer /affiliate-disclosure
```

## 4. User flow

```
Homepage → "Plan My Trip" → Questionnaire (auto-saves each answer)
  → "Build my dashboard" → Trip Dashboard
      → Budget / Dates / Hotels / Itinerary / Dining / Packing / Checklist / Assistant
      → "Edit answers" returns to the questionnaire without losing the trip
      → "Upgrade" → Stripe Checkout → back to the dashboard with Trip Concierge features unlocked
```

## 5. Database schema

See [`supabase/schema.sql`](./supabase/schema.sql) for the full DDL, and
[`supabase/seed.sql`](./supabase/seed.sql) for illustrative sample data (clearly not official pricing).

Key tables: `destinations`, `parks`, `hotels` + `hotel_pricing`, `ticket_types` + `ticket_pricing`, `restaurants`,
`attractions`, `events`, `closures`, `planning_tips`, `subscription_plans`, `affiliate_links`, `source_records`
(reference/admin-managed, public read) and `profiles`, `trips`, `travelers`, `budget_entries`, `itinerary_days` +
`itinerary_blocks`, `reservations`, `packing_items`, `planning_tasks`, `ai_conversations`, `collaborators`, `votes`,
`notifications`, `payments`, `user_feedback`, `accuracy_reports` (user-owned, row-level security enforced via an
`is_trip_member()` helper function so owners and invited collaborators can both access a trip's data).

## 6. Technical architecture

- **Next.js 14 (App Router) + TypeScript + Tailwind CSS** — `src/app` for routes, `src/components` for UI,
  `src/lib` for business logic (budget calculator, itinerary generator, packing generator) kept independent of any
  specific data source so it's easy to test.
- **Supabase** — Postgres + Auth + Row Level Security. `src/lib/supabase/client.ts` for the browser, `server.ts` for
  Server Components/Route Handlers, plus a service-role helper for admin/webhook writes.
- **Stripe** — one-time Checkout Session for the Trip Concierge Pass (`/api/checkout`), with a webhook
  (`/api/webhooks/stripe`) that upgrades `profiles.plan_slug` on `checkout.session.completed`.
- **AI assistant** — `/api/assistant` calls the Anthropic Messages API with the user's trip context as input,
  explicitly instructed never to invent live park conditions. Falls back to a labeled demo response when no API key
  is configured, so the UI is fully testable offline.
- **Local-storage data layer (dev mode)** — `src/lib/hooks/useTripAnswers.ts` persists questionnaire answers and
  trip state client-side so the whole flow works without a live database. Swap this hook's internals for Supabase
  queries once you're ready to persist server-side; the shape of `QuestionnaireAnswers` in `src/lib/types.ts`
  matches the `trips` table's `answers` JSON column, so the migration is mostly a data-fetching swap, not a UI
  rewrite.

## 7. Monetization structure

| Plan | Price | Includes |
|---|---|---|
| Free | $0 | 1 saved trip, full questionnaire, basic budget/hotel/itinerary/packing, 10 AI messages |
| Trip Concierge Pass | $49 one-time | Unlimited trips, unlimited AI, all itinerary styles + regenerations, savings finder, multi-hotel comparison, collaboration, printable/calendar export |

Upgrade prompts are surfaced only when a free-tier limit is actually hit (e.g. saving a second trip), not as
interstitial popups.

## 8. Legal & data-accuracy considerations

- Footer and a dedicated `/disclaimer` page state clearly that this is an independent tool, not affiliated with
  Disney.
- All prices in the calculator and sample data are labeled as estimates; `source_updated_at` / `source_records`
  columns exist so the admin dashboard can show "last updated" dates per record.
- `accuracy_reports` and `user_feedback` tables let users flag outdated info without needing a support ticket.
- No Disney logos, character art, castle silhouettes, or proprietary fonts are used anywhere in this codebase —
  the visual identity (see Design notes below) is original.
- `/terms`, `/privacy`, and `/affiliate-disclosure` are scaffolded with placeholder legal language; **have counsel
  review before launch.**

## 9. Design notes

Palette: cream `#FAF6ED` background, deep navy `#14213D`, soft gold `#C9A24B`, coral `#FF7F66`, sky `#4FB6E8`, mint
`#4FD1A5`. Display face: Fraunces (warm, editorial). Body/UI face: Sora. Data/caption face: JetBrains Mono, used for
timestamps, prices, and countdowns to nod at ticket stubs and park maps without copying any Disney iconography.

Signature element: the **TicketStub** card (`src/components/ui/Card.tsx`) — a perforated, notched card used for
itinerary days, date comparisons, and savings suggestions, standing in for a park ticket or boarding pass.

## 10. Getting started

```bash
cp .env.example .env.local     # fill in values as you wire up each service
npm install
npm run dev
```

The app is fully click-through-able with zero configuration: the questionnaire, dashboard, budget calculator,
itinerary generator, and packing list all work against the local-storage data layer. Auth pages, Stripe checkout,
and the live AI assistant will show friendly "not configured yet" states until you add credentials.

### Managing content without the admin UI (current process, until the admin dashboard is re-enabled)

The admin dashboard is intentionally hidden for launch (see `src/lib/config.ts`'s `isAdminUiEnabled`). Until it's
turned back on, add or edit hotels, restaurants, attractions, and other reference data directly in the Supabase
SQL editor:

```sql
-- Example: add a hotel
insert into hotels (destination_id, name, category, walking_distance_minutes, has_shuttle, has_early_entry,
                     has_pool, parking_fee_per_night, resort_fee_per_night, luxury_level, best_for, notes, source_updated_at)
values (
  (select id from destinations where slug = 'walt-disney-world'),
  'Hotel Name', 'moderate', null, true, true, true, 0, 0, 3,
  array['families'], 'A short honest note about tradeoffs.', current_date
);
```

The same pattern applies to `restaurants` and `attractions` — see `supabase/seed.sql` for a working example of
each table's expected columns. Always set `source_updated_at` to the actual date you're entering the data, since
the product's confidence-labeling principle depends on that field being real, not a placeholder.

### Wiring up Supabase

1. Create a project at supabase.com.
2. In the SQL editor, run `supabase/schema.sql`, then `supabase/seed.sql`.
3. Copy your project URL and anon key into `.env.local`.
4. (Optional) Add the service role key for admin/webhook routes — **never expose this to the browser.**

### Wiring up Stripe

1. Create a one-time Price for the Trip Concierge Pass in the Stripe dashboard.
2. Add `STRIPE_SECRET_KEY` and `NEXT_PUBLIC_STRIPE_TRIP_PASS_PRICE_ID` to `.env.local`.
3. Add a webhook endpoint pointing at `/api/webhooks/stripe` for `checkout.session.completed`, and set
   `STRIPE_WEBHOOK_SECRET`.

### Wiring up the AI assistant

Add `ANTHROPIC_API_KEY` to `.env.local`. Without it, `/api/assistant` returns a clearly-labeled demo response so the
chat UI remains fully testable.

## 11. Deployment

Deploy to Vercel:

```bash
vercel
```

Set all variables from `.env.example` in the Vercel project's Environment Variables settings for both Preview and
Production. Point your Supabase and Stripe webhook URLs at the deployed domain once it's live.

## 12. Testing checklist

- [ ] Questionnaire: every question type (single-select, multi-select, boolean, number, text, child ages) renders
      and saves correctly, and skip works where allowed
- [ ] Questionnaire: conditional steps (child ages, accessibility notes) show/hide correctly
- [ ] Dashboard: budget health indicator reflects target vs. estimated totals correctly
- [ ] Budget page: category totals sum to the same total shown on the dashboard
- [ ] Savings finder: suggestions change sensibly when hotel category / Park Hopper / character meals toggle
- [ ] Itinerary: switching styles regenerates blocks without crashing; locking a block persists across style changes
      (note: current MVP regenerates all blocks on style change — locking persistence is a v2 itinerary-diff task)
- [ ] Packing list: category grouping, checking items, and adding a custom item all work
- [ ] Assistant: demo fallback message appears with no `ANTHROPIC_API_KEY` set; real key produces a live reply
- [ ] Auth: signup → email confirmation → login → protected `/trip/*` routes redirect to `/login` when signed out
- [ ] Stripe: checkout redirects correctly in test mode; webhook updates `profiles.plan_slug`
- [ ] Accessibility: keyboard-only pass through the questionnaire and dashboard; check color contrast on cream
      backgrounds; verify `prefers-reduced-motion` disables transitions
- [ ] Mobile: 375px viewport pass on homepage, questionnaire, and dashboard

## 14. Analytics & monitoring recommendations

Not wired in yet — here's what I'd actually reach for and why, rather than a generic list:

**Product analytics — PostHog.** Self-hostable or cloud, has session replay (useful for watching where families
get stuck in the questionnaire), and its free tier covers early-stage volume comfortably. Track: onboarding
completion, trip creation, budget-view, itinerary-generation, upgrade-clicks, and purchases as named events, plus
a funnel from `homepage_view → questionnaire_started → questionnaire_completed → trip_created → checkout_started
→ purchase_completed`. Google Analytics 4 is a reasonable free alternative if you'd rather not add another vendor,
at the cost of weaker product-funnel tooling.

**Error monitoring — Sentry.** Wrap `error.tsx`, `global-error.tsx`, and API route catch blocks to report there
instead of only `console.error`. Sentry's Next.js SDK auto-instruments both client and server, which matters here
since this app is unusually client-heavy (see the "trip persistence is still localStorage-based" note above).

**Uptime / health — Better Uptime or Checkly**, pinging `/api/health` (already built) on a 1–5 minute interval,
alerting to Slack or PagerDuty on repeated failures.

**Database logging** — Supabase's built-in log explorer covers this for now; only add anything extra if you need
retention beyond Supabase's window.

## 15. Roadmap (v2)

- Real-time collaboration UI (invite, vote, permissions) on top of the existing `collaborators`/`votes` tables
- Live crowd/weather/closure data integration behind the "confidence level" framing already built into the copy
- Calendar export (.ics) and a printable travel-binder PDF export
- Traveler-profile-aware itinerary and ride filtering (using `travelers.thrill_tolerance`, `attractions_to_avoid`, etc.)
- Additional destinations: Disney Cruise Line, Universal Orlando/Hollywood, Epic Universe, Tokyo Disney, Disneyland
  Paris, Hong Kong Disneyland, Shanghai Disney — the `destinations`/`parks` schema already supports this without
  migration changes
- SEO landing pages for high-intent search topics (best time to visit, budget calculator, packing lists, etc.),
  built as static content pages that link into the interactive tools rather than duplicating them
