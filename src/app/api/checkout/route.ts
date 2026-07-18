import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@/lib/supabase/server";
import { hit } from "@/lib/security/rate-limit";
import { isBetaMode } from "@/lib/config";

/**
 * Creates a Stripe Checkout session for the one-time Trip Concierge Pass.
 * Requires STRIPE_SECRET_KEY and NEXT_PUBLIC_STRIPE_TRIP_PASS_PRICE_ID to be
 * set (see .env.example). Falls back to a friendly error in demo mode so the
 * rest of the app remains usable without live Stripe keys.
 *
 * Hardening applied here:
 *   - Refuses to create a real Stripe session while beta mode is on
 *     (Launch Plan: commerce is off for the closed beta) — checked here,
 *     not just hidden in the UI, so a direct API call can't bypass it
 *   - Rate limited per user (5 checkout attempts per 10 minutes) to prevent
 *     a script from spamming Checkout Session creation
 *   - Writes a `pending` row to `payments` before redirecting, so an
 *     abandoned checkout is still reconcilable instead of leaving no trace
 */
export async function POST(req: NextRequest) {
  if (isBetaMode()) {
    return NextResponse.json(
      {
        error:
          "Checkout is turned off during our beta — every feature is included free right now. Thank you for being one of our first testers.",
        betaMode: true,
      },
      { status: 403 }
    );
  }

  if (!process.env.STRIPE_SECRET_KEY || !process.env.NEXT_PUBLIC_STRIPE_TRIP_PASS_PRICE_ID) {
    return NextResponse.json(
      {
        error:
          "Stripe isn't configured in this environment yet. Add STRIPE_SECRET_KEY and NEXT_PUBLIC_STRIPE_TRIP_PASS_PRICE_ID to enable checkout.",
      },
      { status: 501 }
    );
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Please log in before upgrading." }, { status: 401 });
  }

  const rl = hit(`checkout:user:${user.id}`, 5, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many checkout attempts. Please try again shortly." }, { status: 429 });
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2024-06-20" });

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [{ price: process.env.NEXT_PUBLIC_STRIPE_TRIP_PASS_PRICE_ID, quantity: 1 }],
    customer_email: user.email ?? undefined,
    client_reference_id: user.id,
    success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/trip/new?upgraded=true`,
    cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/upgrade?cancelled=true`,
  });

  const { error: insertError } = await supabase.from("payments").insert({
    user_id: user.id,
    stripe_checkout_session_id: session.id,
    plan_slug: "trip_concierge",
    status: "pending",
  });

  if (insertError) {
    // Don't block checkout on this — the webhook is the source of truth for
    // final payment status — but log it so a missing pending row is visible.
    console.error("[checkout] failed to record pending payment:", insertError.message);
  }

  return NextResponse.json({ url: session.url });
}
