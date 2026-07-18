"use client";

import { useState } from "react";
import Link from "next/link";
import { NavBar } from "@/components/nav/NavBar";
import { Footer } from "@/components/nav/Footer";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    setSubmitted(true);
  }

  return (
    <>
      <NavBar />
      <main className="mx-auto max-w-md px-6 py-16">
        <h1 className="font-display text-3xl text-navy">Create your account</h1>
        <Card className="mt-8">
          {submitted ? (
            <p className="text-navy/70">
              Check your email to confirm your account, then{" "}
              <Link href="/login" className="font-semibold underline">log in</Link>.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Field label="Full name">
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border-2 border-navy/15 px-4 py-3 focus:border-navy focus:outline-none"
                />
              </Field>
              <Field label="Email">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border-2 border-navy/15 px-4 py-3 focus:border-navy focus:outline-none"
                />
              </Field>
              <Field label="Password">
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border-2 border-navy/15 px-4 py-3 focus:border-navy focus:outline-none"
                />
              </Field>
              {error && <p className="text-sm text-coral">{error}</p>}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Creating account…" : "Create account"}
              </Button>
            </form>
          )}
          <p className="mt-6 text-center text-sm text-navy/60">
            Already have an account? <Link href="/login" className="font-semibold text-navy underline">Log in</Link>
          </p>
        </Card>
      </main>
      <Footer />
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-navy/70">{label}</span>
      {children}
    </label>
  );
}
