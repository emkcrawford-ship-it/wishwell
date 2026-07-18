"use client";

import { useState } from "react";
import { NavBar } from "@/components/nav/NavBar";
import { Footer } from "@/components/nav/Footer";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();
    await supabase.auth.resetPasswordForEmail(email, {
      // window.location.origin, not NEXT_PUBLIC_SITE_URL: this always
      // reflects the domain the user is actually on (matches the account
      // page's reset-password entry point) rather than a build-time env var
      // that could be stale or wrong in a preview/staging deploy.
      redirectTo: `${window.location.origin}/account/reset-password`,
    });
    setLoading(false);
    setSent(true);
  }

  return (
    <>
      <NavBar />
      <main className="mx-auto max-w-md px-6 py-16">
        <h1 className="font-display text-3xl text-navy">Reset your password</h1>
        <Card className="mt-8">
          {sent ? (
            <p className="text-navy/70">If an account exists for that email, a reset link is on its way.</p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-navy/70">Email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border-2 border-navy/15 px-4 py-3 focus:border-navy focus:outline-none"
                />
              </label>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Sending…" : "Send reset link"}
              </Button>
            </form>
          )}
        </Card>
      </main>
      <Footer />
    </>
  );
}
