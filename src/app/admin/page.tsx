import { NavBar } from "@/components/nav/NavBar";
import { Footer } from "@/components/nav/Footer";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/ProgressBar";
import { isAdminUiEnabled } from "@/lib/config";

/**
 * Admin dashboard MVP. In production, gate this route behind a role check
 * (e.g. profiles.role = 'admin') enforced both in middleware and in a
 * dedicated RLS policy — never rely on the UI alone to hide admin data.
 * Each management panel below reads from the reference tables defined in
 * supabase/schema.sql and should use the service-role client for writes.
 *
 * Hidden by default per the Launch Plan (see lib/config.ts's
 * isAdminUiEnabled) — this is a UI convenience gate layered on top of the
 * real RLS/middleware role check, not a replacement for it.
 */

const PANELS = [
  { title: "Destinations & parks", body: "Add or update Disneyland, Walt Disney World, and future destinations." },
  { title: "Hotels", body: "Manage hotel records, pricing, and categorization used in comparisons." },
  { title: "Restaurants", body: "Manage dining records, price levels, and reservation-difficulty ratings." },
  { title: "Attractions", body: "Manage ride profiles, sensory data, and closures." },
  { title: "Seasonal events", body: "Track holiday periods and special ticketed events affecting crowds." },
  { title: "Planning tips", body: "Publish or unpublish editorial planning guidance shown across the app." },
  { title: "Pricing assumptions", body: "Update the estimate ranges used by the budget calculator, with a source date." },
  { title: "Subscription plans", body: "Manage free vs. Trip Concierge feature flags and Stripe price IDs." },
  { title: "User feedback", body: "Review feedback submitted from any page in the product." },
  { title: "Accuracy reports", body: "Review and resolve user-reported outdated or incorrect information." },
  { title: "Affiliate links", body: "Manage outbound affiliate links and view click counts." },
  { title: "Usage & conversion", body: "Onboarding completion, trip creation, and paid conversion metrics." },
];

export default function AdminDashboardPage() {
  if (!isAdminUiEnabled()) {
    return (
      <>
        <NavBar />
        <main className="mx-auto max-w-lg px-6 py-24 text-center">
          <Card>
            <p className="font-stub text-xs uppercase tracking-widest text-gold-dark">Admin</p>
            <h1 className="mt-2 font-display text-2xl text-navy">Not available yet</h1>
            <p className="mt-2 text-sm text-navy/60">
              The admin dashboard is turned off during launch. For now, content changes (hotels, restaurants,
              attractions, pricing) go directly through Supabase — see the README's documented process.
            </p>
          </Card>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <NavBar />
      <main className="mx-auto max-w-6xl px-6 py-12">
        <p className="font-stub text-xs uppercase tracking-widest text-gold-dark">Admin</p>
        <h1 className="mt-1 font-display text-3xl text-navy">Content & operations dashboard</h1>
        <p className="mt-2 max-w-2xl text-navy/60">
          This MVP view lists the management surfaces the schema supports. Wire each card to a CRUD table backed by
          the service-role Supabase client, gated by an admin-only route check.
        </p>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {PANELS.map((p) => (
            <Card key={p.title}>
              <div className="flex items-start justify-between">
                <h2 className="font-display text-lg text-navy">{p.title}</h2>
                <Badge tone="sky">Planned</Badge>
              </div>
              <p className="mt-2 text-sm text-navy/60">{p.body}</p>
            </Card>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
