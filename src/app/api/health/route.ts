import { NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";

/**
 * Lightweight health check for uptime monitors (e.g. Better Uptime, Checkly,
 * or a Vercel Cron hitting this on a schedule). Confirms the app can reach
 * Supabase, not just that the Next.js process is alive.
 */
export async function GET() {
  const checks: Record<string, "ok" | "error"> = { app: "ok" };

  try {
    if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const supabase = createServiceRoleClient();
      const { error } = await supabase.from("subscription_plans").select("slug").limit(1);
      checks.database = error ? "error" : "ok";
    } else {
      checks.database = "error";
    }
  } catch {
    checks.database = "error";
  }

  const healthy = Object.values(checks).every((v) => v === "ok");
  return NextResponse.json({ status: healthy ? "healthy" : "degraded", checks }, { status: healthy ? 200 : 503 });
}
