import { describe, it, expect, vi, beforeEach } from "vitest";

/**
 * These tests exist specifically to pin down the bug fixed in this task:
 * getTrip() must never return the same shape for "the trip doesn't exist"
 * and "the query failed for an unrelated reason." Every test below asserts
 * on `status`, not on truthiness, so a regression back to the old
 * null-collapsing behavior would fail these tests immediately.
 */

const { mockMaybeSingle, mockRpc } = vi.hoisted(() => ({ mockMaybeSingle: vi.fn(), mockRpc: vi.fn() }));

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: mockMaybeSingle,
        }),
      }),
    }),
    rpc: mockRpc,
  }),
}));

import { getTrip, updateTripAnswers } from "../api";

describe("getTrip", () => {
  beforeEach(() => {
    mockMaybeSingle.mockReset();
  });

  it("returns status 'ok' with the trip's answers when the row exists", async () => {
    mockMaybeSingle.mockResolvedValueOnce({ data: { answers: { numAdults: 2 } }, error: null });
    const result = await getTrip("trip-1");
    expect(result).toEqual({ status: "ok", answers: { numAdults: 2 } });
  });

  it("defaults to an empty object when the row exists but answers is null", async () => {
    mockMaybeSingle.mockResolvedValueOnce({ data: { answers: null }, error: null });
    const result = await getTrip("trip-2");
    expect(result).toEqual({ status: "ok", answers: {} });
  });

  it("returns status 'not_found' when there is no row and no error (nonexistent or not this user's, via RLS)", async () => {
    mockMaybeSingle.mockResolvedValueOnce({ data: null, error: null });
    const result = await getTrip("trip-3");
    expect(result).toEqual({ status: "not_found" });
  });

  it("returns status 'error', NOT 'not_found', when the query itself fails", async () => {
    mockMaybeSingle.mockResolvedValueOnce({ data: null, error: { message: "network error" } });
    const result = await getTrip("trip-4");
    expect(result.status).toBe("error");
    expect(result.status).not.toBe("not_found");
    if (result.status === "error") {
      expect(result.message).toBe("network error");
    }
  });

  it("prioritizes the error over a falsy data value even if both are present in an unexpected shape", async () => {
    // Defensive case: if a client ever returns both an error and some
    // partial data (shouldn't happen with Supabase, but nothing stops a
    // future client library change from doing this), error must win —
    // reporting a trip as loadable when the query actually failed would
    // reintroduce a version of the same trust bug from the other direction.
    mockMaybeSingle.mockResolvedValueOnce({ data: { answers: {} }, error: { message: "degraded" } });
    const result = await getTrip("trip-5");
    expect(result.status).toBe("error");
  });
});

describe("updateTripAnswers", () => {
  beforeEach(() => {
    mockRpc.mockReset();
  });

  it("calls the atomic merge RPC with the trip id and patch, not a separate read+write", async () => {
    mockRpc.mockResolvedValueOnce({ data: "trip-1", error: null });
    await updateTripAnswers("trip-1", { numAdults: 3 });
    expect(mockRpc).toHaveBeenCalledWith("merge_trip_answers", { p_trip_id: "trip-1", p_patch: { numAdults: 3 } });
  });

  it("returns true when the RPC succeeds and returns the trip's id", async () => {
    mockRpc.mockResolvedValueOnce({ data: "trip-1", error: null });
    const result = await updateTripAnswers("trip-1", { numAdults: 3 });
    expect(result).toBe(true);
  });

  it("returns false when the RPC returns null data — the trip doesn't exist or isn't this user's", async () => {
    // This is the case that a naive "just check for an error" implementation
    // would get wrong: RLS filters the row out silently, so there's no
    // error, just no match. The old read-then-write caught this via its
    // initial SELECT; this test exists so the atomic version can't quietly
    // lose that same protection.
    mockRpc.mockResolvedValueOnce({ data: null, error: null });
    const result = await updateTripAnswers("not-mine", { numAdults: 3 });
    expect(result).toBe(false);
  });

  it("returns false when the RPC call itself errors", async () => {
    mockRpc.mockResolvedValueOnce({ data: null, error: { message: "connection failed" } });
    const result = await updateTripAnswers("trip-1", { numAdults: 3 });
    expect(result).toBe(false);
  });
});
