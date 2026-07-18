"use client";

import Link from "next/link";
import { Card, TicketStub } from "@/components/ui/Card";
import { Badge } from "@/components/ui/ProgressBar";
import { Button } from "@/components/ui/Button";
import { useTripAnswers } from "@/lib/hooks/useTripAnswers";
import { calculateBudget } from "@/lib/budget/calculator";
import { sampleHotels } from "@/lib/data/sample";

export default function TripDashboardPage({ params }: { params: { id: string } }) {
  const { answers, notFound, loadError, retry } = useTripAnswers(params.id);

  if (loadError) {
    return (
      <main className="mx-auto max-w-lg px-6 py-24 text-center">
        <Card>
          <p className="font-stub text-xs uppercase tracking-widest text-coral">Something went wrong</p>
          <h1 className="mt-2 font-display text-2xl text-navy">We couldn't load your trip just now</h1>
          <p className="mt-2 text-sm text-navy/60">
            This looks like a temporary connection problem, not a lost trip — your plan is safe. Give it another try.
          </p>
          <Button className="mt-6" onClick={retry}>
            Try again
          </Button>
        </Card>
      </main>
    );
  }

  if (notFound) {
    return (
      <main className="mx-auto max-w-lg px-6 py-24 text-center">
        <Card>
          <p className="font-stub text-xs uppercase tracking-widest text-gold-dark">Trip not found</p>
          <h1 className="mt-2 font-display text-2xl text-navy">We couldn't find that trip</h1>
          <p className="mt-2 text-sm text-navy/60">
            It may have been removed, or it might belong to a different account. Let's start a new one.
          </p>
          <Link href="/trip/new" className="mt-6 inline-block">
            <Button>Start a new trip</Button>
          </Link>
        </Card>
      </main>
    );
  }

  if (!answers) {
    return <div className="py-24 text-center text-navy/50">Loading your trip…</div>;
  }

  const numAdults = answers.numAdults ?? 2;
  const numChildren = answers.numChildren ?? 0;
  const numNights = answers.numNights ?? 5;
  const numParkDays = answers.numParkDays ?? Math.max(numNights - 1, 1);

  const budget = calculateBudget({
    ...answers,
    numAdults,
    numChildren,
    numNights,
    numParkDays,
    hotelCategory: answers.wantsDisneyHotel ? "moderate" : "off_property",
  });

  const budgetHealth =
    budget.differenceFromTarget === undefined
      ? null
      : budget.differenceFromTarget <= 0
      ? { label: "On track", tone: "mint" as const }
      : budget.differenceFromTarget < 500
      ? { label: "Close to target", tone: "gold" as const }
      : { label: "Over target", tone: "coral" as const };

  const recommendedHotels = sampleHotels
    .filter((h) => h.destination === (answers.destination ?? "walt-disney-world"))
    .filter((h) => (answers.wantsDisneyHotel ? true : h.category === "off_property"))
    .slice(0, 2);

  const destinationLabel = answers.destination === "disneyland" ? "Disneyland Resort" : "Walt Disney World Resort";

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-stub text-xs uppercase tracking-widest text-gold-dark">Trip overview</p>
          <h1 className="mt-1 font-display text-3xl text-navy md:text-4xl">{destinationLabel}</h1>
          <p className="mt-2 text-navy/60">
            {numAdults} adult{numAdults !== 1 && "s"}
            {numChildren > 0 ? `, ${numChildren} child${numChildren !== 1 ? "ren" : ""}` : ""} · {numNights} nights ·{" "}
            {numParkDays} park days
          </p>
        </div>
        <Link href="/trip/new">
          <Button variant="outline">Edit answers</Button>
        </Link>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        <TicketStub eyebrow="Estimated total cost" title={`$${budget.totalExpected.toLocaleString()}`}>
          <p className="text-sm text-navy/60">
            Range ${budget.totalLow.toLocaleString()} – ${budget.totalHigh.toLocaleString()}
          </p>
          {budgetHealth && (
            <div className="mt-3">
              <Badge tone={budgetHealth.tone}>{budgetHealth.label}</Badge>
              {budget.differenceFromTarget !== undefined && (
                <span className="ml-2 text-xs text-navy/50">
                  {budget.differenceFromTarget > 0
                    ? `$${budget.differenceFromTarget.toLocaleString()} above your target`
                    : `$${Math.abs(budget.differenceFromTarget).toLocaleString()} under your target`}
                </span>
              )}
            </div>
          )}
          <Link href={`/trip/${params.id}/budget`} className="mt-4 inline-block text-sm font-semibold text-navy underline">
            Open full budget →
          </Link>
        </TicketStub>

        <TicketStub eyebrow="Recommended hotel" title={recommendedHotels[0]?.name ?? "See comparison"}>
          <p className="text-sm text-navy/60">{recommendedHotels[0]?.blurb}</p>
          <Link href={`/trip/${params.id}/hotels`} className="mt-4 inline-block text-sm font-semibold text-navy underline">
            Compare hotels →
          </Link>
        </TicketStub>

        <TicketStub eyebrow="Ticket recommendation" title={answers.wantsParkHopper ? "Park Hopper" : "One park per day"}>
          <p className="text-sm text-navy/60">
            {numParkDays} days across your stay {answers.wantsParkHopper ? "with hopping between parks" : "keeps each day simple to plan"}.
          </p>
          <Link href={`/trip/${params.id}/itinerary`} className="mt-4 inline-block text-sm font-semibold text-navy underline">
            View itinerary →
          </Link>
        </TicketStub>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <Card>
          <h2 className="font-display text-xl text-navy">Alerts & planning tasks</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex justify-between border-b border-navy/10 pb-3">
              <span>Confirm your travel dates</span>
              <Badge tone="coral">Not started</Badge>
            </li>
            <li className="flex justify-between border-b border-navy/10 pb-3">
              <span>Book dining reservations (opens 60 days out)</span>
              <Badge tone="gold">Upcoming</Badge>
            </li>
            <li className="flex justify-between">
              <span>Review current ride closures near your dates</span>
              <Badge tone="sky">Check back</Badge>
            </li>
          </ul>
          <Link href={`/trip/${params.id}/checklist`} className="mt-4 inline-block text-sm font-semibold text-navy underline">
            View full checklist →
          </Link>
        </Card>

        <Card>
          <h2 className="font-display text-xl text-navy">Money-saving opportunities</h2>
          <ul className="mt-4 space-y-3 text-sm text-navy/70">
            <li>• Moving to a moderate resort could meaningfully lower your total.</li>
            <li>• Skipping Park Hopper simplifies planning and reduces cost.</li>
            <li>• Groceries for breakfast can cut daily food spend.</li>
          </ul>
          <Link href={`/trip/${params.id}/budget`} className="mt-4 inline-block text-sm font-semibold text-navy underline">
            Find $500 in savings →
          </Link>
        </Card>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardLink href={`/trip/${params.id}/dates`} label="Best time to go" />
        <DashboardLink href={`/trip/${params.id}/dining`} label="Dining planner" />
        <DashboardLink href={`/trip/${params.id}/packing`} label="Packing list" />
        <DashboardLink href={`/trip/${params.id}/assistant`} label="Ask the trip assistant" />
      </div>
    </main>
  );
}

function DashboardLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href}>
      <Card className="text-center transition hover:-translate-y-0.5 hover:shadow-lg">
        <span className="font-display text-lg text-navy">{label}</span>
      </Card>
    </Link>
  );
}
