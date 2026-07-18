import type { Metadata } from "next";
import { NavBar } from "@/components/nav/NavBar";
import { Footer } from "@/components/nav/Footer";

export const metadata: Metadata = {
  title: "Terms of Service | Wishwell",
  description: "The terms governing your use of Wishwell's Disney trip-planning tools.",
  robots: { index: true, follow: true },
};

export default function TermsPage() {
  return (
    <>
      <NavBar />
      <main className="mx-auto max-w-2xl px-6 py-16">
        <h1 className="font-display text-3xl text-navy">Terms of service</h1>
        <div className="mt-6 space-y-4 text-navy/70 text-sm leading-relaxed">
          <p>
            This is placeholder terms language for the development version of Wishwell and should be reviewed by
            counsel before launch. By using this site, you agree that all pricing, availability, and planning
            information is provided as an estimate for personal planning purposes only, and is not a guarantee of
            any price, availability, or park condition.
          </p>
          <p>
            The Trip Concierge Pass is a one-time purchase that unlocks additional planning features for your
            account; it does not include a booking or purchase of any actual Disney tickets, hotel rooms, or
            reservations, which must be completed through official or third-party sources.
          </p>
          <p>
            You are responsible for verifying any accessibility, medical, dietary, or legal information provided by
            this tool against official sources before relying on it during travel.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
