"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { NavBar } from "@/components/nav/NavBar";
import { Footer } from "@/components/nav/Footer";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";

/**
 * Completes the password-reset flow started on /forgot-password.
 *
 * Supabase's browser client automatically detects the recovery token from
 * the URL when this page loads (via `detectSessionInUrl`, on by default),
 * establishing a temporary session scoped only to allow a password update.
 * This page previously didn't exist, which meant every reset email led
 * nowhere — see the Phase 1 audit's "broken password-reset flow" finding.
 */
export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords don't match.");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }
    setSuccess(true);
    setTimeout(() => router.push("/trip/new"), 1500);
  }

  return (
    <>
      <NavBar />
      <main className="mx-auto max-w-md px-6 py-16">
        <h1 className="font-display text-3xl text-navy">Set a new password</h1>
        <Card className="mt-8">
          {success ? (
            <p className="text-mint">Password updated. Redirecting you now…</p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-navy/70">New password</span>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border-2 border-navy/15 px-4 py-3 focus:border-navy focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-navy/70">Confirm new password</span>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-xl border-2 border-navy/15 px-4 py-3 focus:border-navy focus:outline-none"
                />
              </label>
              {error && <p className="text-sm text-coral">{error}</p>}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Updating…" : "Update password"}
              </Button>
            </form>
          )}
        </Card>
      </main>
      <Footer />
    </>
  );
}
