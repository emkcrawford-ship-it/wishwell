import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { createServiceRoleClient } from "@/lib/supabase/server";

/**
 * Handles Stripe webhook events, primarily checkout.session.completed, to
 * mark the user's payment as paid and upgrade their plan to trip_concierge.
 *
 * Idempotency: Stripe redelivers webhooks on timeout or non-2xx responses,
 * so the same event can arrive more than once. We guard against double
 * processing two ways:
 *   1. `stripe_event_id` has a unique index (migration 002) — if we've
 *      already recorded this exact event, we no-op and return 200.
 *   2. We UPDATE the existing `pending` row created at checkout time (keyed
 *      on `stripe_checkout_session_id`) rather than blindly INSERTing a new
 *      payment row, so even without the event-id guard we can't double-count
 *      revenue for the same checkout session.
 *
 * Uses the service-role client because this runs outside a user session and
 * must bypass row-level security intentionally — never reuse this client
 * outside of trusted server contexts like this webhook.
 */
export async function POST(req: NextRequest) {
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Stripe webhook not configured." }, { status: 501 });
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2024-06-20" });
  const body = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing Stripe signature." }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error("[stripe webhook] signature verification failed:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  const supabase = createServiceRoleClient();

  // Idempotency guard: has this exact event already been processed?
  const { data: existing } = await supabase
    .from("payments")
    .select("id")
    .eq("stripe_event_id", event.id)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ received: true, duplicate: true });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.client_reference_id;

      const { error } = await supabase
        .from("payments")
        .update({
          status: "paid",
          amount_cents: session.amount_total,
          stripe_event_id: event.id,
        })
        .eq("stripe_checkout_session_id", session.id);

      if (error) {
        console.error("[stripe webhook] failed to update payment row:", error.message);
        // Return 500 so Stripe retries — we want at-least-once delivery here.
        return NextResponse.json({ error: "Failed to record payment." }, { status: 500 });
      }

      if (userId) {
        await supabase.from("profiles").update({ plan_slug: "trip_concierge" }).eq("id", userId);
      }
      break;
    }

    case "checkout.session.expired": {
      const session = event.data.object as Stripe.Checkout.Session;
      await supabase
        .from("payments")
        .update({ status: "failed", stripe_event_id: event.id })
        .eq("stripe_checkout_session_id", session.id);
      break;
    }

    default:
      // Unhandled event types are fine to acknowledge without action.
      break;
  }

  return NextResponse.json({ received: true });
}
