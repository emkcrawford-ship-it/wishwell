import type { Metadata } from "next";
import { NavBar } from "@/components/nav/NavBar";
import { Footer } from "@/components/nav/Footer";

export const metadata: Metadata = {
  title: "Affiliate Disclosure | Wishwell",
  description: "How Wishwell handles affiliate links in hotel, car rental, and travel insurance recommendations.",
  robots: { index: true, follow: true },
};

export default function AffiliateDisclosurePage() {
  return (
    <>
      <NavBar />
      <main className="mx-auto max-w-2xl px-6 py-16">
        <h1 className="font-display text-3xl text-navy">Affiliate disclosure</h1>
        <div className="mt-6 space-y-4 text-navy/70 text-sm leading-relaxed">
          <p>
            Some links on Wishwell, such as links to book hotels, rental cars, or travel insurance, may be affiliate
            links. If you click one and make a purchase, we may earn a small commission at no additional cost to
            you. This never affects which options we recommend; every hotel and product recommendation is based on
            fit for your stated preferences, not commission rate.
          </p>
          <p>
            Recommendations that include an affiliate link are not endorsed by or affiliated with The Walt Disney
            Company.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
