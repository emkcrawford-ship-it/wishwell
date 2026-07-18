import { NextRequest, NextResponse } from "next/server";
import { assistantRequestSchema } from "@/lib/security/schemas";
import { hit, getClientIp } from "@/lib/security/rate-limit";
import { createClient } from "@/lib/supabase/server";

/**
 * Real-time problem-solving assistant.
 *
 * Hardening applied here:
 *   - Input validated with zod before it touches anything else
 *   - Rate limited per signed-in user (falls back to IP for anonymous callers)
 *   - Server-side only: ANTHROPIC_API_KEY never reaches the client bundle
 *   - Request to Anthropic has a hard timeout and one retry on transient failure
 *   - Conversation is persisted to `ai_conversations` when the caller is
 *     authenticated, so a real per-trip message quota can be enforced once
 *     trips are persisted server-side (see note below)
 *
 * Deferred: the "10 free messages" limit described on the pricing page isn't
 * enforced yet — that requires trips to exist in Supabase (see the Phase 1
 * audit: trip data currently lives in localStorage, not the `trips` table).
 * Once that lands, swap the IP/user rate limit below for a per-trip count
 * against `ai_conversations`.
 */

const SYSTEM_PROMPT = `You are the Wishwell Disney trip planning assistant. You are calm, direct, and
practical. You know the user's saved trip details and traveler profiles, which will be provided as context.
Rules:
- Never invent live park wait times, weather, or ride status. If asked about current conditions, say you
  don't have a live data connection and suggest checking the official park app.
- Prioritize the user's stated budget and accessibility or dietary needs.
- Explain tradeoffs plainly. Don't overwhelm with options.
- You are not affiliated with The Walt Disney Company.`;

const REQUEST_TIMEOUT_MS = 15_000;
const MAX_TOKENS = 700;

async function callAnthropic(message: string, tripContext: unknown, attempt = 1): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY!,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL ?? "claude-sonnet-5",
        max_tokens: MAX_TOKENS,
        system: SYSTEM_PROMPT,
        messages: [
          { role: "user", content: `Trip context: ${JSON.stringify(tripContext ?? {})}\n\nUser question: ${message}` },
        ],
      }),
      signal: controller.signal,
    });

    if (response.status === 429 || response.status >= 500) {
      if (attempt < 2) {
        await new Promise((r) => setTimeout(r, 500));
        return callAnthropic(message, tripContext, attempt + 1);
      }
      throw new Error(`Anthropic API returned ${response.status} after retry`);
    }

    if (!response.ok) {
      throw new Error(`Anthropic API returned ${response.status}`);
    }

    const data = await response.json();
    return data.content?.find((c: any) => c.type === "text")?.text ?? "I couldn't generate a response, try rephrasing.";
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Rate limit: 20 messages per 10 minutes per signed-in user, or per IP for anonymous callers.
  const rateLimitKey = user ? `assistant:user:${user.id}` : `assistant:ip:${getClientIp(req)}`;
  const rl = hit(rateLimitKey, 20, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { reply: "You've reached the message limit for now. Please try again in a few minutes." },
      { status: 429, headers: { "Retry-After": Math.ceil((rl.resetAt - Date.now()) / 1000).toString() } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ reply: "That request wasn't formatted correctly." }, { status: 400 });
  }

  const parsed = assistantRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { reply: parsed.error.errors[0]?.message ?? "Invalid request." },
      { status: 400 }
    );
  }
  const { message, tripContext } = parsed.data;

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({
      reply:
        "I'm running in demo mode right now because no AI API key is configured. In production, I'd use your saved trip details to answer this directly. For now: try asking about rain plans, rebuilding a day, or ride alternatives, and I'll respond with general Disney-planning guidance rather than live park data.",
      demo: true,
    });
  }

  try {
    const reply = await callAnthropic(message, tripContext);

    // Persist conversation for signed-in users so per-trip quotas and history
    // are possible once trips are stored server-side.
    if (user && tripContext && typeof tripContext === "object" && "tripId" in (tripContext as any)) {
      await supabase.from("ai_conversations").insert([
        { trip_id: (tripContext as any).tripId, role: "user", content: message },
        { trip_id: (tripContext as any).tripId, role: "assistant", content: reply },
      ]);
    }

    return NextResponse.json({ reply });
  } catch (err) {
    console.error("[assistant] Anthropic call failed:", err instanceof Error ? err.message : err);
    return NextResponse.json(
      { reply: "The assistant is temporarily unavailable. Please try again in a moment." },
      { status: 502 }
    );
  }
}
