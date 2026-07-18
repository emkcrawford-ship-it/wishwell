"use client";

import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/ProgressBar";
import { useTripAnswers } from "@/lib/hooks/useTripAnswers";
import { sampleRestaurants } from "@/lib/data/sample";

const PRICE_SYMBOLS = ["", "$", "$$", "$$$", "$$$$"];
const DIFFICULTY_TONE: Record<string, "mint" | "gold" | "coral"> = {
  easy: "mint",
  moderate: "gold",
  hard: "coral",
  very_hard: "coral",
};

export default function DiningPage({ params }: { params: { id: string } }) {
  const { answers } = useTripAnswers(params.id);
  const destination = answers?.destination ?? "walt-disney-world";
  const restaurants = sampleRestaurants.filter((r) => r.destination === destination);

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
        <p className="font-stub text-xs uppercase tracking-widest text-gold-dark">Dining planner</p>
        <h1 className="mt-1 font-display text-3xl text-navy">Where to eat, and what to expect</h1>
        {answers?.wantsCharacterMeals && (
          <p className="mt-2 text-sm text-navy/60">
            Since character meals matter to your group, those options are highlighted first below.
          </p>
        )}

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {restaurants
            .sort((a, b) => (a.serviceType === "character_meal" ? -1 : 1))
            .map((r) => (
              <Card key={r.id}>
                <div className="flex items-start justify-between">
                  <h3 className="font-display text-xl text-navy">{r.name}</h3>
                  <span className="font-stub text-sm text-gold-dark">{PRICE_SYMBOLS[r.priceLevel]}</span>
                </div>
                <p className="mt-1 text-sm text-navy/60">{r.land}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge tone="sky">{r.serviceType.replace("_", " ")}</Badge>
                  <Badge tone={DIFFICULTY_TONE[r.reservationDifficulty]}>
                    Reservations: {r.reservationDifficulty.replace("_", " ")}
                  </Badge>
                </div>
                <p className="mt-3 text-sm text-navy/70">Best for: {r.bestFor.join(", ")}</p>
                <p className="mt-1 text-xs text-navy/50">Worth knowing: {r.drawbacks}</p>
              </Card>
            ))}
        </div>
      </main>
  );
}
