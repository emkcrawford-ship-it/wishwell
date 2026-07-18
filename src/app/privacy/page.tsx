import type { Metadata } from "next";
import { NavBar } from "@/components/nav/NavBar";
import { Footer } from "@/components/nav/Footer";

export const metadata: Metadata = {
  title: "Privacy Policy | Wishwell",
  description: "How Wishwell collects, uses, and protects your trip-planning data.",
  robots: { index: true, follow: true },
};

export default function PrivacyPage() {
  return (
    <>
      <NavBar />
      <main className="mx-auto max-w-2xl px-6 py-16">
        <h1 className="font-display text-3xl text-navy">Privacy policy</h1>
        <div className="mt-6 space-y-4 text-navy/70 text-sm leading-relaxed">
          <p>
            This is placeholder policy language for the development version of Wishwell and should be reviewed by
            counsel before launch. We collect only what's needed to build your trip plan: account email, the
            questionnaire answers you provide, traveler profile details you choose to add, and basic product usage
            analytics.
          </p>
          <p>
            We do not sell personal information. Trip data is protected with row-level security so only you and
            collaborators you explicitly invite can see it. You can request deletion of your account and associated
            trip data at any time from account settings.
          </p>
          <p>
            Payment processing is handled by Stripe; we do not store your full card details. If AI features are
            enabled, your questions and trip context may be sent to our AI provider to generate a response, subject
            to their data handling terms.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
