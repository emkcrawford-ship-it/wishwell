import type { Metadata } from "next";
import { NavBar } from "@/components/nav/NavBar";
import { Footer } from "@/components/nav/Footer";

export const metadata: Metadata = {
  title: "Independence & Trademark Disclaimer | Wishwell",
  description: "Wishwell is an independent trip-planning tool, not affiliated with The Walt Disney Company.",
  robots: { index: true, follow: true },
};

export default function DisclaimerPage() {
  return (
    <>
      <NavBar />
      <main className="mx-auto max-w-2xl px-6 py-16">
        <h1 className="font-display text-3xl text-navy">Independence & trademark disclaimer</h1>
        <div className="mt-6 space-y-4 text-navy/70">
          <p>
            Wishwell is an independent trip-planning tool and is not affiliated with, endorsed by, or sponsored by
            The Walt Disney Company, Disney Destinations, LLC, or any of their subsidiaries. All Disney names, park
            names, attraction names, and related marks are trademarks of their respective owners.
          </p>
          <p>
            References to Disney parks, hotels, restaurants, and attractions on this site are used solely to describe
            and compare publicly available travel options. This site does not reproduce official Disney website
            content; all descriptions are original summaries written for planning purposes.
          </p>
          <p>
            Pricing, hours, ride availability, and policies change frequently and without notice. Estimates on this
            site are clearly labeled and date-stamped where possible, but you should confirm anything important
            (tickets, reservations, accessibility accommodations) directly with official sources before booking or
            traveling.
          </p>
          <p>
            If you believe information on this site is inaccurate or outdated, you can report it from the relevant
            page, and our team will review it.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
