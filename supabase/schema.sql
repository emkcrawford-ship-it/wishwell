-- Wishwell Trip Planner — core schema
-- Run against a fresh Supabase Postgres database.
-- Convention: every user-owned table has row-level security enabled.
--
-- This file is the base schema (equivalent to migration 001). Subsequent
-- changes ship as numbered files in supabase/migrations/ — run this file
-- first, then seed.sql, then every file in migrations/ in order.

create extension if not exists "uuid-ossp";

-- ============================================================
-- REFERENCE / CONTENT TABLES (admin-managed, publicly readable)
-- ============================================================

create table destinations (
  id uuid primary key default uuid_generate_v4(),
  slug text unique not null,               -- 'disneyland', 'walt-disney-world'
  name text not null,
  region text,                             -- 'California', 'Florida'
  is_active boolean default true,
  created_at timestamptz default now()
);

create table parks (
  id uuid primary key default uuid_generate_v4(),
  destination_id uuid references destinations(id) on delete cascade,
  slug text unique not null,
  name text not null,
  typical_hours jsonb,                     -- { "open": "08:00", "close": "22:00" }
  created_at timestamptz default now()
);

create table hotels (
  id uuid primary key default uuid_generate_v4(),
  destination_id uuid references destinations(id) on delete cascade,
  name text not null,
  category text check (category in ('value','moderate','deluxe','deluxe_villa','partner','off_property','vacation_rental')),
  walking_distance_minutes int,
  has_shuttle boolean default false,
  has_early_entry boolean default false,
  has_pool boolean default true,
  has_kitchen boolean default false,
  parking_fee_per_night numeric,
  resort_fee_per_night numeric,
  luxury_level int check (luxury_level between 1 and 5),
  best_for text[],                         -- {'young_children','adults','value'}
  notes text,
  source_updated_at date,
  created_at timestamptz default now()
);

create table hotel_pricing (
  id uuid primary key default uuid_generate_v4(),
  hotel_id uuid references hotels(id) on delete cascade,
  season text,                             -- 'value','regular','peak','holiday'
  room_type text,
  price_low numeric,
  price_high numeric,
  source_updated_at date,
  created_at timestamptz default now()
);

create table ticket_types (
  id uuid primary key default uuid_generate_v4(),
  destination_id uuid references destinations(id) on delete cascade,
  name text not null,                      -- '1-Day 1-Park', 'Park Hopper'
  allows_park_hopping boolean default false,
  source_updated_at date,
  created_at timestamptz default now()
);

create table ticket_pricing (
  id uuid primary key default uuid_generate_v4(),
  ticket_type_id uuid references ticket_types(id) on delete cascade,
  num_days int not null,
  age_band text check (age_band in ('adult','child')),
  price numeric not null,
  source_updated_at date,
  created_at timestamptz default now()
);

create table restaurants (
  id uuid primary key default uuid_generate_v4(),
  park_id uuid references parks(id) on delete set null,
  destination_id uuid references destinations(id) on delete cascade,
  name text not null,
  service_type text check (service_type in ('quick_service','table_service','character_meal','lounge')),
  price_level int check (price_level between 1 and 4),
  land text,
  best_for text[],
  drawbacks text,
  reservation_difficulty text check (reservation_difficulty in ('easy','moderate','hard','very_hard')),
  typical_duration_minutes int,
  good_for_arrival_day boolean default false,
  good_for_departure_day boolean default false,
  good_for_midday_break boolean default false,
  source_updated_at date,
  created_at timestamptz default now()
);

create table attractions (
  id uuid primary key default uuid_generate_v4(),
  park_id uuid references parks(id) on delete cascade,
  name text not null,
  land text,
  attraction_type text,
  height_requirement_inches int,
  thrill_level int check (thrill_level between 1 and 5),
  is_dark boolean default false,
  is_loud boolean default false,
  has_drops boolean default false,
  has_spinning boolean default false,
  has_motion_simulation boolean default false,
  has_water_exposure boolean default false,
  sensory_intensity int check (sensory_intensity between 1 and 5),
  typical_duration_minutes int,
  best_time_of_day text,
  child_friendly boolean default true,
  senior_friendly boolean default true,
  pregnancy_advisory boolean default false,
  lightning_lane_relevant boolean default false,
  good_rope_drop_priority boolean default false,
  queue_environment text check (queue_environment in ('indoor','outdoor','mixed')),
  accessibility_notes text,
  user_notes text,
  source_updated_at date,
  created_at timestamptz default now()
);

create table events (
  id uuid primary key default uuid_generate_v4(),
  destination_id uuid references destinations(id) on delete cascade,
  name text not null,
  starts_on date,
  ends_on date,
  description text,
  affects_crowds boolean default true,
  source_updated_at date,
  created_at timestamptz default now()
);

create table closures (
  id uuid primary key default uuid_generate_v4(),
  attraction_id uuid references attractions(id) on delete cascade,
  starts_on date,
  ends_on date,
  reason text,
  source_updated_at date,
  created_at timestamptz default now()
);

create table planning_tips (
  id uuid primary key default uuid_generate_v4(),
  topic text not null,
  body text not null,
  destination_id uuid references destinations(id),
  published boolean default true,
  created_at timestamptz default now()
);

create table subscription_plans (
  id uuid primary key default uuid_generate_v4(),
  slug text unique not null,               -- 'free', 'trip_concierge'
  name text not null,
  price_cents int not null,
  billing_type text check (billing_type in ('one_time','monthly')),
  stripe_price_id text,
  features jsonb,
  created_at timestamptz default now()
);

create table affiliate_links (
  id uuid primary key default uuid_generate_v4(),
  label text not null,
  url text not null,
  category text,
  clicks int default 0,
  created_at timestamptz default now()
);

create table source_records (
  id uuid primary key default uuid_generate_v4(),
  table_name text not null,
  record_id uuid not null,
  source_name text,
  source_url text,
  captured_at date not null,
  created_at timestamptz default now()
);

-- ============================================================
-- USER-OWNED TABLES
-- ============================================================

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  plan_slug text default 'free' references subscription_plans(slug),
  created_at timestamptz default now()
);

create table trips (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid references profiles(id) on delete cascade not null,
  destination_id uuid references destinations(id),
  name text default 'My Disney Trip',
  status text default 'planning' check (status in ('planning','booked','completed','archived')),
  start_date date,
  end_date date,
  date_flexibility text check (date_flexibility in ('fixed','flexible_week','flexible_month','no_dates_yet')),
  num_adults int default 2,
  num_children int default 0,
  target_budget numeric,
  home_origin text,
  travel_method text check (travel_method in ('flying','driving','undecided')),
  wants_disney_hotel boolean,
  wants_park_hopper boolean,
  priorities jsonb,                        -- free-form questionnaire answers
  answers jsonb,                           -- full raw questionnaire snapshot
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table travelers (
  id uuid primary key default uuid_generate_v4(),
  trip_id uuid references trips(id) on delete cascade not null,
  name text not null,
  age int,
  is_adult boolean default true,
  height_inches int,
  mobility_needs text,
  sensory_preferences text,
  food_allergies text[],
  dietary_restrictions text[],
  favorite_characters text[],
  thrill_tolerance int check (thrill_tolerance between 1 and 5),
  needs_nap boolean default false,
  typical_bedtime time,
  walking_tolerance text check (walking_tolerance in ('low','moderate','high')),
  must_do_attractions text[],
  attractions_to_avoid text[],
  created_at timestamptz default now()
);

create table budget_entries (
  id uuid primary key default uuid_generate_v4(),
  trip_id uuid references trips(id) on delete cascade not null,
  category text not null,                  -- see lib/budget/calculator.ts CATEGORY enum
  estimate_low numeric default 0,
  estimate_expected numeric default 0,
  estimate_high numeric default 0,
  user_override numeric,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table itinerary_days (
  id uuid primary key default uuid_generate_v4(),
  trip_id uuid references trips(id) on delete cascade not null,
  day_number int not null,
  date date,
  park_id uuid references parks(id),
  style text default 'balanced' check (style in ('relaxed','balanced','maximize')),
  created_at timestamptz default now()
);

create table itinerary_blocks (
  id uuid primary key default uuid_generate_v4(),
  itinerary_day_id uuid references itinerary_days(id) on delete cascade not null,
  sort_order int not null,
  block_type text check (block_type in ('wake_up','travel','arrival','attraction','meal','rest','nap','show','parade','shopping','nighttime','transportation','custom')),
  label text not null,
  time_window_start time,
  time_window_end time,
  attraction_id uuid references attractions(id),
  restaurant_id uuid references restaurants(id),
  is_locked boolean default false,
  notes text,
  created_at timestamptz default now()
);

create table reservations (
  id uuid primary key default uuid_generate_v4(),
  trip_id uuid references trips(id) on delete cascade not null,
  reservation_type text check (reservation_type in ('dining','hotel','flight','other')),
  label text not null,
  reservation_time timestamptz,
  confirmation_number text,
  notes text,
  created_at timestamptz default now()
);

create table packing_items (
  id uuid primary key default uuid_generate_v4(),
  trip_id uuid references trips(id) on delete cascade not null,
  category text not null,
  label text not null,
  is_checked boolean default false,
  is_custom boolean default false,
  created_at timestamptz default now()
);

create table planning_tasks (
  id uuid primary key default uuid_generate_v4(),
  trip_id uuid references trips(id) on delete cascade not null,
  label text not null,
  due_date date,
  is_complete boolean default false,
  reminder_enabled boolean default false,
  notes text,
  created_at timestamptz default now()
);

create table ai_conversations (
  id uuid primary key default uuid_generate_v4(),
  trip_id uuid references trips(id) on delete cascade not null,
  role text check (role in ('user','assistant')),
  content text not null,
  created_at timestamptz default now()
);

create table collaborators (
  id uuid primary key default uuid_generate_v4(),
  trip_id uuid references trips(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade,
  invited_email text,
  permission text default 'viewer' check (permission in ('viewer','editor','owner')),
  created_at timestamptz default now()
);

create table votes (
  id uuid primary key default uuid_generate_v4(),
  trip_id uuid references trips(id) on delete cascade not null,
  attraction_id uuid references attractions(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  vote int check (vote in (-1, 1)),
  created_at timestamptz default now()
);

create table notifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references profiles(id) on delete cascade not null,
  trip_id uuid references trips(id) on delete cascade,
  message text not null,
  is_read boolean default false,
  created_at timestamptz default now()
);

create table payments (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references profiles(id) on delete cascade not null,
  stripe_checkout_session_id text,
  amount_cents int,
  plan_slug text references subscription_plans(slug),
  status text check (status in ('pending','paid','refunded','failed')),
  created_at timestamptz default now()
);

create table user_feedback (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references profiles(id) on delete set null,
  trip_id uuid references trips(id) on delete set null,
  message text not null,
  category text,
  created_at timestamptz default now()
);

create table accuracy_reports (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references profiles(id) on delete set null,
  table_name text not null,
  record_id uuid,
  description text not null,
  status text default 'open' check (status in ('open','reviewing','resolved','dismissed')),
  created_at timestamptz default now()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table profiles enable row level security;
alter table trips enable row level security;
alter table travelers enable row level security;
alter table budget_entries enable row level security;
alter table itinerary_days enable row level security;
alter table itinerary_blocks enable row level security;
alter table reservations enable row level security;
alter table packing_items enable row level security;
alter table planning_tasks enable row level security;
alter table ai_conversations enable row level security;
alter table collaborators enable row level security;
alter table votes enable row level security;
alter table notifications enable row level security;
alter table payments enable row level security;
alter table user_feedback enable row level security;
alter table accuracy_reports enable row level security;

-- Helper: does the current user own or collaborate on this trip?
create or replace function is_trip_member(_trip_id uuid)
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from trips t where t.id = _trip_id and t.owner_id = auth.uid()
    union
    select 1 from collaborators c where c.trip_id = _trip_id and c.user_id = auth.uid()
  );
$$;

create policy "profiles_self" on profiles
  for all using (id = auth.uid()) with check (id = auth.uid());

create policy "trips_owner_or_collaborator_select" on trips
  for select using (owner_id = auth.uid() or is_trip_member(id));
create policy "trips_owner_insert" on trips
  for insert with check (owner_id = auth.uid());
create policy "trips_owner_update" on trips
  for update using (owner_id = auth.uid());
create policy "trips_owner_delete" on trips
  for delete using (owner_id = auth.uid());

-- Generic pattern applied to all trip-scoped child tables
create policy "travelers_member" on travelers for all
  using (is_trip_member(trip_id)) with check (is_trip_member(trip_id));
create policy "budget_entries_member" on budget_entries for all
  using (is_trip_member(trip_id)) with check (is_trip_member(trip_id));
create policy "itinerary_days_member" on itinerary_days for all
  using (is_trip_member(trip_id)) with check (is_trip_member(trip_id));
create policy "itinerary_blocks_member" on itinerary_blocks for all
  using (is_trip_member((select trip_id from itinerary_days d where d.id = itinerary_day_id)))
  with check (is_trip_member((select trip_id from itinerary_days d where d.id = itinerary_day_id)));
create policy "reservations_member" on reservations for all
  using (is_trip_member(trip_id)) with check (is_trip_member(trip_id));
create policy "packing_items_member" on packing_items for all
  using (is_trip_member(trip_id)) with check (is_trip_member(trip_id));
create policy "planning_tasks_member" on planning_tasks for all
  using (is_trip_member(trip_id)) with check (is_trip_member(trip_id));
create policy "ai_conversations_member" on ai_conversations for all
  using (is_trip_member(trip_id)) with check (is_trip_member(trip_id));
create policy "collaborators_member" on collaborators for select
  using (is_trip_member(trip_id));
create policy "collaborators_owner_write" on collaborators for all
  using (exists (select 1 from trips t where t.id = trip_id and t.owner_id = auth.uid()));
create policy "votes_member" on votes for all
  using (is_trip_member(trip_id)) with check (is_trip_member(trip_id));

create policy "notifications_self" on notifications
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "payments_self" on payments
  for select using (user_id = auth.uid());
create policy "user_feedback_self_insert" on user_feedback
  for insert with check (user_id = auth.uid() or user_id is null);
create policy "user_feedback_self_select" on user_feedback
  for select using (user_id = auth.uid());
create policy "accuracy_reports_self_insert" on accuracy_reports
  for insert with check (true);
create policy "accuracy_reports_self_select" on accuracy_reports
  for select using (user_id = auth.uid());

-- Reference tables are public-read, admin-write only (service role bypasses RLS).
alter table destinations enable row level security;
alter table parks enable row level security;
alter table hotels enable row level security;
alter table hotel_pricing enable row level security;
alter table ticket_types enable row level security;
alter table ticket_pricing enable row level security;
alter table restaurants enable row level security;
alter table attractions enable row level security;
alter table events enable row level security;
alter table closures enable row level security;
alter table planning_tips enable row level security;
alter table subscription_plans enable row level security;

create policy "public_read_destinations" on destinations for select using (true);
create policy "public_read_parks" on parks for select using (true);
create policy "public_read_hotels" on hotels for select using (true);
create policy "public_read_hotel_pricing" on hotel_pricing for select using (true);
create policy "public_read_ticket_types" on ticket_types for select using (true);
create policy "public_read_ticket_pricing" on ticket_pricing for select using (true);
create policy "public_read_restaurants" on restaurants for select using (true);
create policy "public_read_attractions" on attractions for select using (true);
create policy "public_read_events" on events for select using (true);
create policy "public_read_closures" on closures for select using (true);
create policy "public_read_planning_tips" on planning_tips for select using (published = true);
create policy "public_read_subscription_plans" on subscription_plans for select using (true);

-- Auto-create a profile row whenever a new auth user signs up.
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();
