import Link from "next/link";
import { NavBar } from "@/components/nav/NavBar";
import { Footer } from "@/components/nav/Footer";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function OnboardingPage() {
  return (
    <>
      <NavBar />
      <main className="mx-auto max-w-lg px-6 py-20 text-center">
        <h1 className="font-display text-3xl text-navy">Welcome to Wishwell</h1>
        <p className="mt-3 text-navy/60">
          You're set up. Next, we'll ask a few questions about your trip so we can build your personalized dashboard.
          It takes about 10 minutes, and you can skip anything you're not sure about yet.
        </p>
        <Card className="mt-8 text-left">
          <ul className="space-y-3 text-sm text-navy/70">
            <li>✓ We'll ask one question at a time</li>
            <li>✓ Your answers save automatically as you go</li>
            <li>✓ You can change anything later without starting over</li>
          </ul>
        </Card>
        <Link href="/trip/new" className="mt-8 inline-block">
          <Button size="lg">Start my trip questionnaire</Button>
        </Link>
      </main>
      <Footer />
    </>
  );
}
