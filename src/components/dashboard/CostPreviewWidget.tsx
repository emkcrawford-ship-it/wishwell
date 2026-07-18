"use client";

import { useMemo, useState } from "react";
import { calculateBudget } from "@/lib/budget/calculator";
import { TicketStub } from "@/components/ui/Card";
import { Badge } from "@/components/ui/ProgressBar";

export function CostPreviewWidget() {
  const [nights, setNights] = useState(5);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(2);
  const [hotelCategory, setHotelCategory] = useState<"value" | "moderate" | "deluxe">("moderate");

  const summary = useMemo(
    () =>
      calculateBudget({
        numNights: nights,
        numParkDays: Math.max(nights - 1, 1),
        numAdults: adults,
        numChildren: children,
        hotelCategory,
        travelMethod: "flying",
        wantsParkHopper: false,
        wantsCharacterMeals: false,
      }),
    [nights, adults, children, hotelCategory]
  );

  return (
    <TicketStub eyebrow="Instant preview" title="What might this trip cost?">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-4">
          <Field label={`Nights: ${nights}`}>
            <input type="range" min={2} max={10} value={nights} onChange={(e) => setNights(Number(e.target.value))} className="w-full accent-coral" />
          </Field>
          <Field label={`Adults: ${adults}`}>
            <input type="range" min={1} max={6} value={adults} onChange={(e) => setAdults(Number(e.target.value))} className="w-full accent-sky" />
          </Field>
          <Field label={`Children: ${children}`}>
            <input type="range" min={0} max={6} value={children} onChange={(e) => setChildren(Number(e.target.value))} className="w-full accent-mint" />
          </Field>
          <Field label="Hotel style">
            <div className="flex gap-2">
              {(["value", "moderate", "deluxe"] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setHotelCategory(cat)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition ${
                    hotelCategory === cat ? "bg-navy text-cream" : "bg-navy/5 text-navy/70 hover:bg-navy/10"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </Field>
        </div>
        <div className="flex flex-col justify-center rounded-xl bg-cream-dark p-5 text-center">
          <p className="font-stub text-xs uppercase tracking-widest text-navy/50">Estimated total</p>
          <p className="mt-1 font-display text-4xl text-navy">${summary.totalExpected.toLocaleString()}</p>
          <p className="mt-1 text-xs text-navy/50">
            Range: ${summary.totalLow.toLocaleString()} – ${summary.totalHigh.toLocaleString()}
          </p>
          <div className="mt-3 flex justify-center gap-2">
            <Badge tone="mint">${summary.perDay.toLocaleString()}/day</Badge>
            <Badge tone="sky">${summary.perTraveler.toLocaleString()}/traveler</Badge>
          </div>
        </div>
      </div>
      <p className="mt-4 text-xs text-navy/40">
        Illustrative estimate for planning purposes only, not official Disney pricing. The full questionnaire
        refines this using your real dates, ticket choices, and preferences.
      </p>
    </TicketStub>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block font-stub text-xs text-navy/60">{label}</span>
      {children}
    </label>
  );
}
