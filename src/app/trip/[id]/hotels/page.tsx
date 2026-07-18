"use client";

import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/ProgressBar";
import { useTripAnswers } from "@/lib/hooks/useTripAnswers";
import { sampleHotels } from "@/lib/data/sample";

export default function HotelsPage({ params }: { params: { id: string } }) {
  const { answers } = useTripAnswers(params.id);
  const destination = answers?.destination ?? "walt-disney-world";
  const hotels = sampleHotels.filter((h) => h.destination === destination);
  const numNights = answers?.numNights ?? 5;

  const deluxeOption = hotels.find((h) => h.category === "deluxe");
  const valueOption = hotels.find((h) => h.category === "value" || h.category === "off_property");

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
        <p className="font-stub text-xs uppercase tracking-widest text-gold-dark">Hotel comparison</p>
        <h1 className="mt-1 font-display text-3xl text-navy">Real tradeoffs, not just a ranking</h1>

        {deluxeOption && valueOption && (
          <Card className="mt-6 border-2 border-sky bg-sky/5">
            <p className="text-sm text-navy/80">
              <strong>{valueOption.name}</strong> saves approximately{" "}
              <strong className="text-mint">
                ${((deluxeOption.nightlyFrom - valueOption.nightlyFrom) * numNights).toLocaleString()}
              </strong>{" "}
              over {numNights} nights compared with <strong>{deluxeOption.name}</strong>, but the transportation and
              theming experience will likely feel less premium for midday breaks.
            </p>
          </Card>
        )}

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {hotels.map((h) => (
            <Card key={h.id}>
              <div className="flex items-start justify-between">
                <h3 className="font-display text-xl text-navy">{h.name}</h3>
                <Badge tone={h.category === "deluxe" ? "gold" : h.category === "value" ? "mint" : "sky"}>
                  {h.category.replace("_", " ")}
                </Badge>
              </div>
              <p className="mt-2 text-sm text-navy/70">{h.blurb}</p>
              <dl className="mt-4 grid grid-cols-2 gap-2 text-xs text-navy/60">
                <div><dt className="font-semibold text-navy/80">From</dt><dd>${h.nightlyFrom}/night</dd></div>
                <div><dt className="font-semibold text-navy/80">Early entry</dt><dd>{h.earlyEntry ? "Yes" : "No"}</dd></div>
                <div><dt className="font-semibold text-navy/80">Shuttle</dt><dd>{h.shuttle ? "Included" : "None"}</dd></div>
                <div>
                  <dt className="font-semibold text-navy/80">Walking distance</dt>
                  <dd>{h.walkingMinutes ? `${h.walkingMinutes} min` : "Not walkable"}</dd>
                </div>
              </dl>
              <p className="mt-3 text-xs text-navy/50">Best for: {h.bestFor.join(", ")}</p>
            </Card>
          ))}
        </div>
      </main>
  );
}
