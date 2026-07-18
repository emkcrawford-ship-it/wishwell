"use client";

import { useState } from "react";
import { NavBar } from "@/components/nav/NavBar";
import { Footer } from "@/components/nav/Footer";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/ProgressBar";
import { samplePlans } from "@/lib/data/sample";
import { isBetaMode } from "@/lib/config";

export default function UpgradePage() {
  const [loading, setLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const plan = samplePlans.find((p) => p.slug === "trip_concierge")!;
  const betaMode = isBetaMode();

  async function startCheckout() {
    setLoading(true);
    setCheckoutError(null);
    try {
      const res = await fetch("/api/checkout", { method: "POST" });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      setCheckoutError(data.error ?? "Something went wrong starting checkout. Please try again.");
    } catch {
      setCheckoutError("Something went wrong starting checkout. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <NavBar />
      <main className="mx-auto max-w-2xl px-6 py-16 text-center">
        <p className="font-stub text-xs uppercase tracking-widest text-gold-dark">Trip Concierge Pass</p>
        <h1 className="mt-1 font-display text-4xl text-navy">Go deeper on your planning</h1>
        <p className="mt-3 text-navy/60">A one-time pass, not a subscription you have to remember to cancel.</p>

        <Card className="mt-8 border-2 border-gold text-left">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-2xl text-navy">{plan.name}</h2>
            {betaMode ? (
              <Badge tone="mint">Free during beta</Badge>
            ) : (
              <span className="font-stub text-xl text-navy">{plan.priceLabel}</span>
            )}
          </div>
          <ul className="mt-5 space-y-2 text-sm text-navy/70">
            {plan.features.map((f) => (
              <li key={f} className="flex gap-2"><span className="text-mint">✓</span>{f}</li>
            ))}
          </ul>

          {betaMode ? (
            <div className="mt-6 rounded-xl bg-mint/10 p-4 text-sm text-navy/80">
              <p className="font-semibold text-navy">You already have everything above, free.</p>
              <p className="mt-1">
                We're not charging our first families anything while we're still learning from real trips. Thank you
                for being one of the people helping us get this right — when we do turn on paid plans, nothing about
                your current trip changes.
              </p>
            </div>
          ) : (
            <>
              <Button className="mt-6 w-full" size="lg" onClick={startCheckout} disabled={loading}>
                {loading ? "Redirecting…" : "Get Trip Concierge"}
              </Button>
              {checkoutError && <p className="mt-3 text-center text-sm text-coral">{checkoutError}</p>}
              <p className="mt-3 text-center text-xs text-navy/40">
                Secure checkout via Stripe. Your existing free trip carries over automatically.
              </p>
            </>
          )}
        </Card>
      </main>
      <Footer />
    </>
  );
}
