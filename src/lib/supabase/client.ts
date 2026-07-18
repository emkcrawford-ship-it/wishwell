import { createBrowserClient } from "@supabase/ssr";

/**
 * Client-side Supabase instance for use inside Client Components.
 * Reads the public URL and anon key — safe to expose to the browser
 * because row-level security policies (see supabase/schema.sql) do the
 * real access control.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
