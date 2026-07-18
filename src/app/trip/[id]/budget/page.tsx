"use client";

import { Card } from "@/components/ui/Card";
import { useTripAnswers } from "@/lib/hooks/useTripAnswers";
import { calculateBudget, findSavings } from "@/lib/budget/calculator";

const CATEGORY_LABELS: Record<string, string> = {
  flights: "Flights",
  gas: "Gas",
  rental_car: "Rental car",
  airport_transportation: "Airport transportation",
  parking: "Parking",
  hotel: "Hotel",
  resort_fees: "Resort fees",
  tickets: "Park tickets",
  park_hopper_upgrade: "Park Hopper upgrade",
  lightning_lane: "Lightning Lane",
  food: "Food",
  character_dining: "Character dining",
  snacks: "Snacks",
  groceries: "Groceries",
  stroller_rental: "Stroller rental",
  locker_rental: "Locker rental",
  photo_package: "Photo package",
  souvenirs: "Souvenirs",
  travel_insurance: "Travel insurance",
  pet_care: "Pet care",
  childcare: "Childcare",
  accessibility_equipment: "Accessibility equipment",
  misc: "Miscellaneous",
  emergency_cushion: "Emergency cushion",
};

export default function BudgetPage({ params }: { params: { id: string } }) {
  const { answers } = useTripAnswers(params.id);
  if (!answers) return null;

  const numAdults = answers.numAdults ?? 2;
  const numChildren = answers.numChildren ?? 0;
  const numNights = answers.numNights ?? 5;
  const numParkDays = answers.numParkDays ?? Math.max(numNights - 1, 1);
  const hotelCategory = answers.wantsDisneyHotel ? ("moderate" as const) : ("off_property" as const);

  const input = { ...answers, numAdults, numChildren, numNights, numParkDays, hotelCategory };
  const budget = calculateBudget(input);
  const savings = findSavings(input, budget);
  const visibleLines = budget.lines.filter((l) => l.expected > 0).sort((a, b) => b.expected - a.expected);

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
        <p className="font-stub text-xs uppercase tracking-widest text-gold-dark">Budget planner</p>
        <h1 className="mt-1 font-display text-3xl text-navy">Every estimate, category by category</h1>
        <p className="mt-2 text-navy/60">
          These are estimates for planning purposes, not official prices. Adjust your questionnaire answers to refine
          them, or treat each line as a starting point.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <Card>
            <p className="text-xs text-navy/50">Low estimate</p>
            <p className="mt-1 font-display text-2xl text-navy">${budget.totalLow.toLocaleString()}</p>
          </Card>
          <Card className="border-2 border-gold">
            <p className="text-xs text-navy/50">Expected estimate</p>
            <p className="mt-1 font-display text-2xl text-navy">${budget.totalExpected.toLocaleString()}</p>
          </Card>
          <Card>
            <p className="text-xs text-navy/50">High estimate</p>
            <p className="mt-1 font-display text-2xl text-navy">${budget.totalHigh.toLocaleString()}</p>
          </Card>
        </div>

        <Card className="mt-8">
          <h2 className="font-display text-xl text-navy">Cost by category</h2>
          <ul className="mt-4 divide-y divide-navy/10">
            {visibleLines.map((line) => (
              <li key={line.category} className="flex items-center justify-between py-3 text-sm">
                <span className="text-navy/80">{CATEGORY_LABELS[line.category] ?? line.category}</span>
                <span className="font-stub text-navy">
                  ${line.low.toLocaleString()}–${line.high.toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="mt-8">
          <h2 className="font-display text-xl text-navy">Find savings</h2>
          <p className="mt-1 text-sm text-navy/60">Practical levers, ranked by impact, each with the honest tradeoff.</p>
          <ul className="mt-4 space-y-4">
            {savings.map((s) => (
              <li key={s.label} className="rounded-xl bg-cream-dark p-4">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-navy">{s.label}</span>
                  <span className="font-stub text-mint">-${s.estimatedSavings.toLocaleString()}</span>
                </div>
                <p className="mt-1 text-sm text-navy/60">{s.tradeoff}</p>
              </li>
            ))}
          </ul>
        </Card>
      </main>
  );
}
