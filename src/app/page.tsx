import type { Metadata } from "next";
import Link from "next/link";
import { NavBar } from "@/components/nav/NavBar";
import { Footer } from "@/components/nav/Footer";
import { Button } from "@/components/ui/Button";
import { Card, TicketStub } from "@/components/ui/Card";
import { Badge } from "@/components/ui/ProgressBar";
import { CostPreviewWidget } from "@/components/dashboard/CostPreviewWidget";
import { samplePlans } from "@/lib/data/sample";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  title: "Wishwell — Plan your Disney vacation in minutes",
  description:
    "Build a personalized Disney World or Disneyland budget, itinerary, and packing list in about 10 minutes. Independent trip planning, not affiliated with Disney.",
  alternates: { canonical: SITE_URL },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Wishwell",
    title: "Wishwell — Plan your Disney vacation in minutes",
    description: "A personalized Disney World or Disneyland budget, itinerary, and packing list in about 10 minutes.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Wishwell — Plan your Disney vacation in minutes",
    description: "A personalized Disney World or Disneyland budget, itinerary, and packing list in about 10 minutes.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Wishwell",
  applicationCategory: "TravelApplication",
  description:
    "An independent Disney vacation trip-planning tool covering budgeting, dates, hotels, itineraries, dining, and packing.",
  offers: [
    { "@type": "Offer", price: "0", priceCurrency: "USD", name: "Free plan" },
    { "@type": "Offer", price: "49", priceCurrency: "USD", name: "Trip Concierge Pass" },
  ],
};

const FEATURES = [
  { title: "Best-time-to-go planner", body: "Compare travel windows on crowds, weather, and pricing, with confidence levels instead of false certainty.", tone: "sky" as const },
  { title: "Budget calculator", body: "A full category-by-category estimate with low, expected, and high ranges you can override.", tone: "mint" as const },
  { title: "Hotel comparison", body: "See real tradeoffs, not just a ranked list. Every recommendation explains what you gain and give up.", tone: "coral" as const },
  { title: "Itinerary builder", body: "Flexible time-window plans in Relaxed, Balanced, or Maximize Attractions styles. Drag, lock, and regenerate freely.", tone: "gold" as const },
  { title: "Dining planner", body: "Compare quick-service, table-service, and character meals with honest notes on drawbacks and reservation difficulty.", tone: "sky" as const },
  { title: "Real-time problem solving", body: "Rain rolled in? A ride closed? Ask the assistant to rebuild your day around what changed.", tone: "mint" as const },
];

const FAQS = [
  { q: "Is this an official Disney website?", a: "No. Wishwell is an independent planning tool and is not affiliated with, endorsed by, or sponsored by The Walt Disney Company." },
  { q: "How accurate are the price estimates?", a: "They're clearly labeled estimates based on typical ranges, refreshed periodically. We show the range and the date data was last updated so you can verify anything important before booking." },
  { q: "Can I use this for Disneyland and Walt Disney World?", a: "Yes, both are supported today. We're built to add more destinations, like Universal Orlando or Disney Cruise Line, over time." },
  { q: "What does the free plan include?", a: "One saved trip with the full questionnaire, a real budget estimate, a basic itinerary, and a packing list, no fake limitations." },
  { q: "Do I need to create an account to try it?", a: "You can walk through the questionnaire and see a preview first. An account just lets you save and revisit your trip." },
];

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <NavBar />
      <main>
        {/* Hero */}
        <section className="relative overflow-hidden px-6 pb-20 pt-16 md:pt-24">
          <div className="mx-auto max-w-6xl">
            <div className="grid items-center gap-12 md:grid-cols-2">
              <div>
                <Badge tone="coral">10-minute trip planning</Badge>
                <h1 className="mt-5 font-display text-4xl leading-[1.05] text-navy md:text-6xl">
                  Your entire Disney vacation,{" "}
                  <span className="italic text-coral">planned in minutes.</span>
                </h1>
                <p className="mt-5 max-w-md font-body text-lg text-navy/70">
                  Build a personalized budget, choose the best dates, organize every park day, and get help when
                  plans change, instead of spending 30 hours across a dozen browser tabs.
                </p>
                <div className="mt-8 flex flex-wrap gap-4">
                  <Link href="/trip/new">
                    <Button size="lg">Plan My Trip Free</Button>
                  </Link>
                  <Link href="/#tools">
                    <Button size="lg" variant="outline">Explore Planning Tools</Button>
                  </Link>
                </div>
                <p className="mt-4 text-xs text-navy/40">
                  Free to start. No affiliation with The Walt Disney Company.
                </p>
              </div>
              <CostPreviewWidget />
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="bg-white px-6 py-20">
          <div className="mx-auto max-w-6xl">
            <p className="font-stub text-xs uppercase tracking-[0.2em] text-gold-dark">How it works</p>
            <h2 className="mt-2 font-display text-3xl text-navy md:text-4xl">Three stops, one boarding pass.</h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {[
                { step: "Answer a few questions", body: "One question at a time, covering your travelers, budget, and priorities. Skip anything you're unsure of." },
                { step: "Get your trip dashboard", body: "A full command center: budget, dates, hotel, itinerary, dining, and packing, generated from your answers." },
                { step: "Adjust anything, anytime", body: "Change one answer and only the affected recommendations update. Ask the assistant when plans change." },
              ].map((s, i) => (
                <Card key={s.step} className="bg-cream">
                  <p className="font-stub text-sm text-coral">Stop {i + 1}</p>
                  <h3 className="mt-2 font-display text-xl text-navy">{s.step}</h3>
                  <p className="mt-2 text-sm text-navy/70">{s.body}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="tools" className="px-6 py-20">
          <div className="mx-auto max-w-6xl">
            <p className="font-stub text-xs uppercase tracking-[0.2em] text-gold-dark">Planning tools</p>
            <h2 className="mt-2 font-display text-3xl text-navy md:text-4xl">Everything a great travel agent would do for you.</h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {FEATURES.map((f) => (
                <Card key={f.title}>
                  <Badge tone={f.tone}>Included</Badge>
                  <h3 className="mt-3 font-display text-xl text-navy">{f.title}</h3>
                  <p className="mt-2 text-sm text-navy/70">{f.body}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Example itinerary + savings */}
        <section className="bg-white px-6 py-20">
          <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-2">
            <TicketStub eyebrow="Sample day" title="Magic Kingdom — Balanced style">
              <ul className="space-y-2 text-sm text-navy/75">
                <li><strong className="text-navy">7:30–8:30 AM</strong> — Travel and stage near the entrance</li>
                <li><strong className="text-navy">8:30–10:30 AM</strong> — Top 2 must-do attractions while waits are typically lower</li>
                <li><strong className="text-navy">1:00–3:30 PM</strong> — Midday break back at the hotel</li>
                <li><strong className="text-navy">8:30–9:15 PM</strong> — Fireworks, claiming a spot 30–45 min early</li>
              </ul>
            </TicketStub>
            <TicketStub eyebrow="Find $500 in savings" title="Practical, ranked levers">
              <ul className="space-y-2 text-sm text-navy/75">
                <li className="flex justify-between"><span>Move to a moderate resort</span><strong className="text-mint">-$620</strong></li>
                <li className="flex justify-between"><span>Skip Park Hopper this trip</span><strong className="text-mint">-$210</strong></li>
                <li className="flex justify-between"><span>Order groceries for breakfast</span><strong className="text-mint">-$95</strong></li>
              </ul>
              <p className="mt-3 text-xs text-navy/40">Every suggestion shows the tradeoff, not just the savings.</p>
            </TicketStub>
          </div>
        </section>

        {/* Free vs paid */}
        <section className="px-6 py-20">
          <div className="mx-auto max-w-6xl">
            <p className="font-stub text-xs uppercase tracking-[0.2em] text-gold-dark">Pricing</p>
            <h2 className="mt-2 font-display text-3xl text-navy md:text-4xl">Free to plan. Pay once to go deeper.</h2>
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {samplePlans.map((plan) => (
                <Card key={plan.slug} className={plan.slug === "trip_concierge" ? "border-2 border-gold" : ""}>
                  <div className="flex items-baseline justify-between">
                    <h3 className="font-display text-2xl text-navy">{plan.name}</h3>
                    <span className="font-stub text-lg text-navy/70">{plan.priceLabel}</span>
                  </div>
                  <ul className="mt-4 space-y-2 text-sm text-navy/70">
                    {plan.features.map((f) => (
                      <li key={f} className="flex gap-2">
                        <span className="text-mint">✓</span> {f}
                      </li>
                    ))}
                  </ul>
                  {plan.slug === "trip_concierge" && (
                    <Link href="/upgrade" className="mt-6 block">
                      <Button className="w-full">Get Trip Concierge</Button>
                    </Link>
                  )}
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="bg-white px-6 py-20">
          <div className="mx-auto max-w-3xl">
            <h2 className="font-display text-3xl text-navy">Questions, answered plainly.</h2>
            <div className="mt-8 divide-y divide-navy/10">
              {FAQS.map((f) => (
                <details key={f.q} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between font-display text-lg text-navy">
                    {f.q}
                    <span className="ml-4 text-gold-dark transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-2 text-sm text-navy/70">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="px-6 py-20">
          <Card className="mx-auto max-w-4xl bg-navy text-center text-cream">
            <h2 className="font-display text-3xl md:text-4xl">Ready to see your trip take shape?</h2>
            <p className="mx-auto mt-3 max-w-lg text-cream/70">It takes about 10 minutes, and you can stop and pick back up anytime.</p>
            <Link href="/trip/new" className="mt-6 inline-block">
              <Button size="lg" variant="secondary">Plan My Trip Free</Button>
            </Link>
          </Card>
        </section>
      </main>
      <Footer />
    </>
  );
}
