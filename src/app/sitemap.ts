import type { MetadataRoute } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/**
 * Only public, indexable pages belong here. Trip dashboards, account
 * settings, and admin pages are behind auth (and excluded in robots.ts), so
 * they're intentionally left out.
 *
 * When the SEO landing pages from the product brief (best-time-to-visit,
 * budget-calculator, packing-list, etc. per destination) are built, add them
 * here with their own `lastModified` dates.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = ["", "/upgrade", "/privacy", "/terms", "/disclaimer", "/affiliate-disclosure"];

  return staticRoutes.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.5,
  }));
}
