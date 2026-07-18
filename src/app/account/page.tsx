"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { NavBar } from "@/components/nav/NavBar";
import { Footer } from "@/components/nav/Footer";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/ProgressBar";
import { createClient } from "@/lib/supabase/client";
import { listMyTrips, type TripSummary } from "@/lib/trips/api";
import Link from "next/link";

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [planSlug, setPlanSlug] = useState<string>("free");
  const [trips, setTrips] = useState<TripSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [sendingReset, setSendingReset] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) {
        router.push("/login?redirectTo=/account");
        return;
      }
      setUser(data.user);
      const { data: profile } = await supabase.from("profiles").select("plan_slug").eq("id", data.user.id).single();
      setPlanSlug(profile?.plan_slug ?? "free");
      const myTrips = await listMyTrips();
      setTrips(myTrips);
      setLoading(false);
    });
  }, [router]);

  async function sendResetEmail() {
    if (!user?.email) return;
    setSendingReset(true);
    const supabase = createClient();
    await supabase.auth.resetPasswordForEmail(user.email, {
      redirectTo: `${window.location.origin}/account/reset-password`,
    });
    setSendingReset(false);
    setResetSent(true);
  }

  if (loading) {
    return (
      <>
        <NavBar />
        <div className="py-24 text-center text-navy/50">Loading your account…</div>
      </>
    );
  }

  return (
    <>
      <NavBar />
      <main className="mx-auto max-w-2xl px-6 py-12">
        <p className="font-stub text-xs uppercase tracking-widest text-gold-dark">Account</p>
        <h1 className="mt-1 font-display text-3xl text-navy">Account settings</h1>

        <Card className="mt-8">
          <h2 className="font-display text-lg text-navy">Profile</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between border-b border-navy/10 pb-3">
              <dt className="text-navy/60">Email</dt>
              <dd className="font-medium text-navy">{user?.email}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-navy/60">Plan</dt>
              <dd>
                <Badge tone={planSlug === "trip_concierge" ? "gold" : "sky"}>
                  {planSlug === "trip_concierge" ? "Trip Concierge Pass" : "Free"}
                </Badge>
              </dd>
            </div>
          </dl>
          {planSlug !== "trip_concierge" && (
            <a href="/upgrade" className="mt-4 inline-block">
              <Button size="sm" variant="secondary">Upgrade to Trip Concierge</Button>
            </a>
          )}
        </Card>

        <Card className="mt-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg text-navy">My trips</h2>
            <Link href="/trip/new">
              <Button size="sm" variant="outline">Start a new trip</Button>
            </Link>
          </div>
          {trips.length === 0 ? (
            <p className="mt-3 text-sm text-navy/60">
              No trips yet — <Link href="/trip/new" className="font-semibold underline">start your first one</Link>.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-navy/10">
              {trips.map((trip) => (
                <li key={trip.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-medium text-navy">
                      {trip.destination === "disneyland" ? "Disneyland Resort" : trip.destination === "walt-disney-world" ? "Walt Disney World Resort" : trip.name}
                    </p>
                    <p className="text-xs text-navy/50">
                      Started {new Date(trip.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Link href={`/trip/${trip.id}`} className="font-semibold text-navy underline">
                    Open →
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="mt-6">
          <h2 className="font-display text-lg text-navy">Password</h2>
          <p className="mt-1 text-sm text-navy/60">We'll email you a secure link to set a new password.</p>
          {resetSent ? (
            <p className="mt-3 text-sm text-mint">Check your email for a reset link.</p>
          ) : (
            <Button className="mt-3" size="sm" variant="outline" onClick={sendResetEmail} disabled={sendingReset}>
              {sendingReset ? "Sending…" : "Send password reset email"}
            </Button>
          )}
        </Card>
      </main>
      <Footer />
    </>
  );
}
