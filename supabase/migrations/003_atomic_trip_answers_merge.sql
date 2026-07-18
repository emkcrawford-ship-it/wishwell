-- Migration 003 — atomic trip-answers merge
--
-- Replaces a client-side read-then-write pattern (read `answers`, spread a
-- patch on top in JavaScript, write the merged object back) with a single
-- atomic UPDATE. The client-side version had a real race: if the same
-- account has two tabs open, both could read the same starting state and
-- the second write would silently clobber the first tab's change. A single
-- SQL statement doesn't have that window — Postgres serializes concurrent
-- UPDATEs to the same row, so each call always merges on top of whatever
-- is actually current at the moment it runs, not a stale client-side read.
--
-- SECURITY INVOKER (the default, stated explicitly for clarity) is
-- essential here, not incidental: it means the UPDATE inside this function
-- runs with the calling user's own privileges, so the existing
-- `trips_owner_update` RLS policy still applies exactly as it would to a
-- direct query. A caller can only ever merge answers into a trip they own.
-- Using SECURITY DEFINER here would have been a real vulnerability — it
-- would let any authenticated user overwrite any trip's answers by ID.

create or replace function merge_trip_answers(p_trip_id uuid, p_patch jsonb)
returns uuid
language sql
security invoker
as $$
  update trips
  set
    answers = coalesce(answers, '{}'::jsonb) || p_patch,
    num_adults = coalesce((p_patch->>'numAdults')::int, num_adults),
    num_children = coalesce((p_patch->>'numChildren')::int, num_children),
    target_budget = coalesce((p_patch->>'targetBudget')::numeric, target_budget),
    updated_at = now()
  where id = p_trip_id
  returning id;
$$;

-- Returns NULL (zero rows matched) if the trip doesn't exist or isn't the
-- caller's — RLS filters it out before the UPDATE can touch it, the same
-- way a SELECT would. The calling code checks for this explicitly (see
-- lib/trips/api.ts) rather than assuming success whenever there's no error.
