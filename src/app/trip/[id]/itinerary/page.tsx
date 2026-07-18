"use client";

import { useMemo, useState } from "react";
import { TicketStub } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useTripAnswers } from "@/lib/hooks/useTripAnswers";
import { generateItinerary } from "@/lib/itinerary/generator";
import type { ItineraryStyle } from "@/lib/types";

const PARK_ROTATIONS: Record<string, string[]> = {
  "walt-disney-world": ["Magic Kingdom", "EPCOT", "Hollywood Studios", "Animal Kingdom", "Magic Kingdom"],
  disneyland: ["Disneyland Park", "Disney California Adventure", "Disneyland Park"],
};

export default function ItineraryPage({ params }: { params: { id: string } }) {
  const { answers } = useTripAnswers(params.id);
  const [style, setStyle] = useState<ItineraryStyle>("balanced");
  const [locked, setLocked] = useState<Record<string, boolean>>({});

  const days = useMemo(() => {
    if (!answers) return [];
    const rotation = PARK_ROTATIONS[answers.destination ?? "walt-disney-world"];
    return generateItinerary(answers.numParkDays ?? 4, rotation, style, answers);
  }, [answers, style]);

  if (!answers) return null;

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
        <p className="font-stub text-xs uppercase tracking-widest text-gold-dark">Itinerary builder</p>
        <h1 className="mt-1 font-display text-3xl text-navy">Your park days</h1>
        <p className="mt-2 max-w-2xl text-navy/60">
          Time windows, not false minute-by-minute promises. Lock anything you want to keep, then regenerate the rest.
        </p>

        <div className="mt-6 flex gap-2">
          {(["relaxed", "balanced", "maximize"] as ItineraryStyle[]).map((s) => (
            <Button key={s} size="sm" variant={style === s ? "primary" : "outline"} onClick={() => setStyle(s)}>
              {s === "maximize" ? "Maximize Attractions" : s.charAt(0).toUpperCase() + s.slice(1)}
            </Button>
          ))}
        </div>

        <div className="mt-8 space-y-6">
          {days.map((day) => (
            <TicketStub key={day.id} eyebrow={`Day ${day.dayNumber}`} title={day.parkName}>
              <ul className="space-y-3">
                {day.blocks.map((block) => {
                  const isLocked = locked[block.id];
                  return (
                    <li key={block.id} className="flex items-start justify-between gap-4 text-sm">
                      <div>
                        {block.timeWindowStart && (
                          <p className="font-stub text-xs text-gold-dark">
                            {block.timeWindowStart}
                            {block.timeWindowEnd ? `–${block.timeWindowEnd}` : ""}
                          </p>
                        )}
                        <p className="text-navy/80">{block.label}</p>
                        {block.notes && <p className="mt-0.5 text-xs text-navy/50">{block.notes}</p>}
                      </div>
                      <button
                        onClick={() => setLocked((prev) => ({ ...prev, [block.id]: !prev[block.id] }))}
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                          isLocked ? "bg-gold/20 text-gold-dark" : "bg-navy/5 text-navy/40 hover:bg-navy/10"
                        }`}
                      >
                        {isLocked ? "Locked" : "Lock"}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </TicketStub>
          ))}
        </div>
      </main>
  );
}
