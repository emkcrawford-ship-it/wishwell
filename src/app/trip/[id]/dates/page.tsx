"use client";

import { TicketStub } from "@/components/ui/Card";
import { Badge } from "@/components/ui/ProgressBar";
import { useTripAnswers } from "@/lib/hooks/useTripAnswers";

const SAMPLE_WINDOWS = [
  {
    label: "September 8–12",
    crowdConfidence: "moderate" as const,
    crowdNote: "Weekday crowds are often more manageable right after Labor Day.",
    weatherNote: "Hot and humid with afternoon storms typical for early fall in Florida.",
    priceNote: "Hotel rates are frequently lower than holiday periods.",
    tone: "mint" as const,
  },
  {
    label: "December 18–22",
    crowdConfidence: "high" as const,
    crowdNote: "Holiday decorations are up, but crowds and wait times are typically at their highest of the year.",
    weatherNote: "Mild and pleasant, among the most comfortable weather windows.",
    priceNote: "Among the most expensive weeks for both hotels and tickets.",
    tone: "coral" as const,
  },
  {
    label: "February 3–7",
    crowdConfidence: "moderate" as const,
    crowdNote: "A quieter shoulder-season week before mid-February break periods begin.",
    weatherNote: "Comfortable temperatures, lower humidity than summer months.",
    priceNote: "Generally value-season pricing at most hotel tiers.",
    tone: "mint" as const,
  },
];

export default function DatesPage({ params }: { params: { id: string } }) {
  const { answers } = useTripAnswers(params.id);

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
        <p className="font-stub text-xs uppercase tracking-widest text-gold-dark">Best time to go</p>
        <h1 className="mt-1 font-display text-3xl text-navy">Compare travel windows</h1>
        <p className="mt-2 max-w-2xl text-navy/60">
          Crowd predictions are never guaranteed, so each window below is shown with a confidence level and the
          reasoning behind it, not just a single score.
        </p>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {SAMPLE_WINDOWS.map((w) => (
            <TicketStub key={w.label} eyebrow={`${w.crowdConfidence} confidence`} title={w.label}>
              <div className="space-y-3 text-sm text-navy/70">
                <p>
                  <Badge tone={w.tone}>Crowds</Badge>
                  <span className="mt-1 block">{w.crowdNote}</span>
                </p>
                <p>
                  <Badge tone="sky">Weather</Badge>
                  <span className="mt-1 block">{w.weatherNote}</span>
                </p>
                <p>
                  <Badge tone="gold">Pricing</Badge>
                  <span className="mt-1 block">{w.priceNote}</span>
                </p>
              </div>
            </TicketStub>
          ))}
        </div>

        {answers?.pacePreference && (
          <p className="mt-8 text-sm text-navy/60">
            Since your group said it prefers a {answers.pacePreference === "relaxed" ? "relaxed" : "highly optimized"}{" "}
            pace, windows with more manageable crowds are weighted higher in these comparisons.
          </p>
        )}
      </main>
  );
}
