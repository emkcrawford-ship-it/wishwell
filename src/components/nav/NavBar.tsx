"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import { Button } from "@/components/ui/Button";
import { LogoutButton } from "@/components/nav/LogoutButton";
import { createClient } from "@/lib/supabase/client";

/**
 * Deliberately a Client Component, not a Server Component.
 *
 * Most of this app's pages (dashboard, budget, itinerary, packing, assistant,
 * etc.) are Client Components themselves, because trip data currently lives
 * in localStorage (see the Phase 1 audit). Next.js doesn't allow a Server
 * Component to be imported directly into a Client Component's render tree,
 * so an async server NavBar would break every one of those pages.
 *
 * Once trips move to Supabase-backed Server Components, this is worth
 * revisiting: a server NavBar avoids the brief "logged out" flash below.
 * For now we subscribe to onAuthStateChange so the nav updates immediately
 * on login/logout without a full page reload, which also keeps multiple
 * open tabs in sync.
 */
export function NavBar() {
  const [user, setUser] = useState<User | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setLoaded(true);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.subscription.unsubscribe();
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-navy/10 bg-cream/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2 font-display text-xl font-semibold text-navy">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-coral" aria-hidden />
          Wishwell
        </Link>
        <nav className="hidden items-center gap-8 font-body text-sm font-medium text-navy/80 md:flex">
          <Link href="/#how-it-works" className="hover:text-navy">How it works</Link>
          <Link href="/#tools" className="hover:text-navy">Planning tools</Link>
          <Link href="/upgrade" className="hover:text-navy">Trip Concierge</Link>
          {!loaded ? null : user ? (
            <>
              <Link href="/account" className="hover:text-navy">Account</Link>
              <LogoutButton />
            </>
          ) : (
            <Link href="/login" className="hover:text-navy">Log in</Link>
          )}
        </nav>
        <Link href="/trip/new">
          <Button size="sm">Plan My Trip</Button>
        </Link>
      </div>
    </header>
  );
}
