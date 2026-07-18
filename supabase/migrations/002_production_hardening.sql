-- Migration 002 — production hardening
-- Run after schema.sql + seed.sql. Safe to re-run (uses IF NOT EXISTS / OR REPLACE throughout).

-- ============================================================
-- 1. Admin roles
-- ============================================================

alter table profiles add column if not exists role text not null default 'member'
  check (role in ('member', 'admin'));

-- Helper used by RLS policies and by the app's server-side admin guard.
create or replace function is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin');
$$;

-- Reference/content tables were public-read only; give admins write access via RLS
-- instead of relying solely on the service-role key, so admin actions taken with the
-- user's own session (not just server jobs) are still governed by a real policy.
do $$
declare
  t text;
begin
  for t in select unnest(array[
    'destinations','parks','hotels','hotel_pricing','ticket_types','ticket_pricing',
    'restaurants','attractions','events','closures','planning_tips','subscription_plans','affiliate_links'
  ])
  loop
    execute format('drop policy if exists "%I_admin_write" on %I', t, t);
    execute format(
      'create policy "%I_admin_write" on %I for insert with check (is_admin())', t, t
    );
    execute format('drop policy if exists "%I_admin_update" on %I', t, t);
    execute format(
      'create policy "%I_admin_update" on %I for update using (is_admin())', t, t
    );
    execute format('drop policy if exists "%I_admin_delete" on %I', t, t);
    execute format(
      'create policy "%I_admin_delete" on %I for delete using (is_admin())', t, t
    );
  end loop;
end $$;

alter table accuracy_reports enable row level security;
drop policy if exists "accuracy_reports_admin_manage" on accuracy_reports;
create policy "accuracy_reports_admin_manage" on accuracy_reports
  for update using (is_admin());

drop policy if exists "user_feedback_admin_read_all" on user_feedback;
create policy "user_feedback_admin_read_all" on user_feedback
  for select using (is_admin());

-- ============================================================
-- 2. Indexes (foreign keys are NOT auto-indexed in Postgres)
-- ============================================================

create index if not exists idx_trips_owner_id on trips (owner_id);
create index if not exists idx_travelers_trip_id on travelers (trip_id);
create index if not exists idx_budget_entries_trip_id on budget_entries (trip_id);
create index if not exists idx_itinerary_days_trip_id on itinerary_days (trip_id);
create index if not exists idx_itinerary_blocks_day_id on itinerary_blocks (itinerary_day_id);
create index if not exists idx_reservations_trip_id on reservations (trip_id);
create index if not exists idx_packing_items_trip_id on packing_items (trip_id);
create index if not exists idx_planning_tasks_trip_id on planning_tasks (trip_id);
create index if not exists idx_ai_conversations_trip_id on ai_conversations (trip_id);
create index if not exists idx_collaborators_trip_id on collaborators (trip_id);
create index if not exists idx_collaborators_user_id on collaborators (user_id);
create index if not exists idx_votes_trip_id on votes (trip_id);
create index if not exists idx_notifications_user_id on notifications (user_id);
create index if not exists idx_payments_user_id on payments (user_id);
create index if not exists idx_hotel_pricing_hotel_id on hotel_pricing (hotel_id);
create index if not exists idx_ticket_pricing_ticket_type_id on ticket_pricing (ticket_type_id);
create index if not exists idx_restaurants_destination_id on restaurants (destination_id);
create index if not exists idx_attractions_park_id on attractions (park_id);
create index if not exists idx_closures_attraction_id on closures (attraction_id);

-- Common lookup pattern: a user's trips ordered by recency.
create index if not exists idx_trips_owner_created on trips (owner_id, created_at desc);

-- ============================================================
-- 3. Payments idempotency (critical — Stripe retries webhooks)
-- ============================================================

alter table payments add column if not exists stripe_event_id text;
create unique index if not exists uq_payments_checkout_session
  on payments (stripe_checkout_session_id)
  where stripe_checkout_session_id is not null;
create unique index if not exists uq_payments_stripe_event
  on payments (stripe_event_id)
  where stripe_event_id is not null;

-- ============================================================
-- 4. updated_at triggers
-- ============================================================

create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trips_set_updated_at on trips;
create trigger trips_set_updated_at
  before update on trips
  for each row execute procedure set_updated_at();

drop trigger if exists budget_entries_set_updated_at on budget_entries;
create trigger budget_entries_set_updated_at
  before update on budget_entries
  for each row execute procedure set_updated_at();

-- ============================================================
-- 5. Prevent duplicate collaborator invites
-- ============================================================

create unique index if not exists uq_collaborators_trip_user
  on collaborators (trip_id, user_id)
  where user_id is not null;
create unique index if not exists uq_collaborators_trip_email
  on collaborators (trip_id, invited_email)
  where invited_email is not null;

-- ============================================================
-- 6. Promote your own first admin (run manually, once)
-- ============================================================
-- update profiles set role = 'admin' where email = 'you@yourdomain.com';
