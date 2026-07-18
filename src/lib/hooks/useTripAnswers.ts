"use client";

import { useCallback, useEffect, useState } from "react";
import type { QuestionnaireAnswers } from "@/lib/types";
import { getTrip, updateTripAnswers } from "@/lib/trips/api";

interface TripAnswersState {
  answers: QuestionnaireAnswers | null;
  notFound: boolean;
  /** Set when the query itself failed (network/Supabase issue) — distinct
   * from `notFound`, which means the trip genuinely doesn't exist or isn't
   * this user's. See lib/trips/api.ts's GetTripResult for why this
   * distinction matters. */
  loadError: string | null;
  loading: boolean;
}

const INITIAL_STATE: TripAnswersState = { answers: null, notFound: false, loadError: null, loading: true };

/**
 * Real Supabase-backed trip data layer (Launch Plan Phase 1). Exposes three
 * mutually exclusive failure states instead of one — `notFound` (the trip
 * doesn't exist or isn't this user's) and `loadError` (the query itself
 * failed) must never be presented to the user identically, since one is a
 * permanent, correct outcome and the other is a transient problem worth
 * retrying.
 */
export function useTripAnswers(tripId: string) {
  const [state, setState] = useState<TripAnswersState>(INITIAL_STATE);

  const load = useCallback(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, notFound: false, loadError: null }));

    getTrip(tripId).then((result) => {
      if (cancelled) return;
      if (result.status === "ok") {
        setState({ answers: result.answers, notFound: false, loadError: null, loading: false });
      } else if (result.status === "not_found") {
        setState({ answers: null, notFound: true, loadError: null, loading: false });
      } else {
        setState({ answers: null, notFound: false, loadError: result.message, loading: false });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [tripId]);

  useEffect(() => load(), [load]);

  const updateAnswers = useCallback(
    (patch: Partial<QuestionnaireAnswers>) => {
      // Optimistic update: reflect the change immediately, persist in the
      // background. If the write fails, the next full reload will show the
      // last successfully saved state rather than silently diverging forever.
      setState((s) => ({ ...s, answers: { ...(s.answers ?? {}), ...patch } }));
      updateTripAnswers(tripId, patch);
    },
    [tripId]
  );

  return {
    answers: state.answers,
    notFound: state.notFound,
    loadError: state.loadError,
    loading: state.loading,
    updateAnswers,
    /** Re-runs the load — used by the retry action on a transient error. */
    retry: load,
  };
}
