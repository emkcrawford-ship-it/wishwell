import type { Metadata } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  title: "Trip Concierge Pass | Wishwell",
  description: "Unlock unlimited trips, unlimited AI planning help, and advanced itinerary tools for one flat fee.",
  alternates: { canonical: `${SITE_URL}/upgrade` },
  openGraph: {
    title: "Trip Concierge Pass | Wishwell",
    description: "Unlock unlimited trips, unlimited AI planning help, and advanced itinerary tools for one flat fee.",
  },
};

export default function UpgradeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
