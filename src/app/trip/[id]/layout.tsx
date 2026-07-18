import { NavBar } from "@/components/nav/NavBar";
import { Footer } from "@/components/nav/Footer";

/**
 * Shared chrome for every page under /trip/[id]/* — dashboard, budget,
 * dates, hotels, itinerary, dining, packing, checklist, and assistant.
 *
 * Replaces 9 separate copies of `<NavBar /> ... <Footer />` (Technical Due
 * Diligence Report, Top 10 #8 / roadmap #4). Each of those 9 pages
 * previously imported and rendered both components independently, which
 * meant any future change to the trip-page chrome — adding a shared trip
 * header, a tab bar between sub-tools, breadcrumbs — required editing 9
 * files identically instead of 1. This is exactly the kind of boring,
 * obvious refactor the project's own engineering standards ask for.
 */
export default function TripLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <NavBar />
      {children}
      <Footer />
    </>
  );
}
