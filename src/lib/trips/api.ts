import { createClient } from "@/lib/supabase/client";
import type { QuestionnaireAnswers } from "@/lib/types";

export interface TripSummary {
  id: string;
  name: string;
  destination?: string;
  startDate?: string | null;
  createdAt: string;
}

/**
 * Trip data access layer, backed by the real `trips` table (see
 * supabase/schema.sql) instead of localStorage.
 *
 * Design decision, made explicitly rather than by default: budget line
 * items and itinerary days/blocks are NOT persisted as separate rows for
 * V1. `calculateBudget` and `generateItinerary` are pure functions of the
 * trip's `answers` — persisting their output separately would mean two
 * sources of truth that can drift, for no correctness benefit. Persisting
 * `answers` durably is sufficient for the budget and itinerary to be
 * correct on any device. Packing items and planning tasks are different:
 * their whole point is user-editable state (checked, custom items, task
 * completion) that isn't a pure function of anything — those get their own
 * tables (see lib/packing/api.ts and lib/checklist/api.ts).
 */

export async function createTrip(answers: QuestionnaireAnswers): Promise<{ id: string } | { error: string }> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You need to be logged in to save a trip." };
  }

  let destinationId: string | null = null;
  if (answers.destination) {
    const { data: destination } = await supabase
      .from("destinations")
      .select("id")
      .eq("slug", answers.destination)
      .maybeSingle();
    destinationId = destination?.id ?? null;
  }

  const { data, error } = await supabase
    .from("trips")
    .insert({
      owner_id: user.id,
      destination_id: destinationId,
      start_date: answers.startDate ?? null,
      end_date: answers.endDate ?? null,
      date_flexibility: answers.dateFlexibility ?? null,
      num_adults: answers.numAdults ?? 2,
      num_children: answers.numChildren ?? 0,
      target_budget: answers.targetBudget ?? null,
      travel_method: answers.travelMethod ?? null,
      wants_disney_hotel: answers.wantsDisneyHotel ?? null,
      wants_park_hopper: answers.wantsParkHopper ?? null,
      answers,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { error: error?.message ?? "Something went wrong saving your trip." };
  }
  return { id: data.id };
}

export type GetTripResult =
  | { status: "ok"; answers: QuestionnaireAnswers }
  | { status: "not_found" }
  | { status: "error"; message: string };

/**
 * Distinguishes three genuinely different situations that a naive
 * "return null on any problem" implementation previously collapsed into one:
 *
 *   1. The trip exists and belongs to this user -> { status: "ok", answers }
 *   2. The trip doesn't exist, OR belongs to someone else -> { status: "not_found" }
 *      (row-level security makes these two indistinguishable at the query
 *      level, which is correct: a stranger's trip ID should never leak
 *      whether it's real-but-not-theirs vs. nonexistent)
 *   3. The query itself failed (network blip, Supabase outage, anything
 *      that isn't "zero rows") -> { status: "error", message }
 *
 * Case 2 and case 3 must never be presented to the user the same way.
 * Telling someone their trip is gone during a transient network failure is
 * a real trust violation, not a cosmetic bug — this was flagged as a High
 * severity finding in the Technical Due Diligence Report and this function
 * is the fix.
 */
export async function getTrip(tripId: string): Promise<GetTripResult> {
  const supabase = createClient();
  const { data, error } = await supabase.from("trips").select("answers").eq("id", tripId).maybeSingle();

  if (error) {
    return { status: "error", message: error.message };
  }
  if (!data) {
    return { status: "not_found" };
  }
  return { status: "ok", answers: (data.answers as QuestionnaireAnswers) ?? {} };
}

/**
 * Merges `patch` into the trip's `answers` via a single atomic Postgres
 * function (see supabase/migrations/003_atomic_trip_answers_merge.sql)
 * instead of a client-side read-then-write. The old version read the
 * current `answers`, merged in JavaScript, and wrote the result back as two
 * separate round-trips — a real race if the same account has two tabs
 * open, since the second write could silently clobber the first. A single
 * SQL statement removes that window entirely: Postgres serializes
 * concurrent updates to the same row, so each call merges onto whatever is
 * actually current, not a stale client-side snapshot.
 *
 * Returns `false` if the trip doesn't exist or isn't this user's — the RPC
 * returns null in that case (RLS filters the row out before the UPDATE can
 * match it), which is the same signal the old read-then-write's initial
 * SELECT used to provide. This distinction matters and is deliberately not
 * dropped just because the implementation got simpler.
 */
export async function updateTripAnswers(tripId: string, patch: Partial<QuestionnaireAnswers>): Promise<boolean> {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("merge_trip_answers", {
    p_trip_id: tripId,
    p_patch: patch,
  });

  return !error && data !== null;
}

export async function listMyTrips(): Promise<TripSummary[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("trips")
    .select("id, name, start_date, created_at, answers")
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  return data.map((row) => ({
    id: row.id,
    name: row.name ?? "My Disney Trip",
    destination: (row.answers as QuestionnaireAnswers | null)?.destination,
    startDate: row.start_date,
    createdAt: row.created_at,
  }));
}
