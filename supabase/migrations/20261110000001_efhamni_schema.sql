-- =============================================================================
-- Efhamni database
--
-- One file, read top to bottom:
--   1. Tables
--   2. Two helper functions used by the security rules
--   3. Row Level Security (who can see and change which rows)
--   4. One function the booking screen uses to find taken time slots
--
-- The app talks to these tables directly with supabase-js, for example:
--   supabase.from('routines').select('*').eq('child_id', childId)
-- Row Level Security makes sure a parent only ever gets their own family's rows.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- 1. TABLES
-- -----------------------------------------------------------------------------

-- The parent's profile. Its id is the same as the id of their login (auth.users).
create table profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  full_name  text not null,
  created_at timestamptz not null default now()
);

-- A child in the family, with what helps them.
create table children (
  id               uuid primary key default gen_random_uuid(),
  parent_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name             text not null,
  birth_year       int,
  communication    text[] not null default '{}',  -- e.g. {"Spoken words","Pictures"}
  sensory_triggers text[] not null default '{}',  -- e.g. {"Loud noise"}
  sensory_supports text[] not null default '{}',  -- e.g. {"Quiet space"}
  interests        text,
  priorities       text[] not null default '{}',  -- up to three focus areas
  created_at       timestamptz not null default now()
);

-- A routine such as "Morning routine".
-- days uses the same numbers as JavaScript's Date.getDay(): 0 = Sunday ... 6 = Saturday.
create table routines (
  id         uuid primary key default gen_random_uuid(),
  child_id   uuid not null references children (id) on delete cascade,
  title      text not null,
  start_time text,                                   -- "07:30", or empty for "any time"
  days       int[] not null default '{0,1,2,3,4,5,6}',
  created_at timestamptz not null default now()
);

-- The steps of a routine, in order.
create table routine_steps (
  id          uuid primary key default gen_random_uuid(),
  routine_id  uuid not null references routines (id) on delete cascade,
  position    int not null,                          -- 0, 1, 2 ...
  title       text not null,
  emoji       text not null default '⭐',
  instruction text
);

-- One row each time a routine is used on a day: how far the child got.
create table routine_runs (
  id            uuid primary key default gen_random_uuid(),
  routine_id    uuid not null references routines (id) on delete cascade,
  run_date      date not null,
  step_index    int not null default 0,              -- steps finished or skipped so far
  skipped_steps int not null default 0,
  finished      boolean not null default false,
  note          text,
  unique (routine_id, run_date)
);

-- How the day went. One check-in per child per day.
create table checkins (
  id           uuid primary key default gen_random_uuid(),
  child_id     uuid not null references children (id) on delete cascade,
  checkin_date date not null,
  feeling      text not null check (feeling in ('settled', 'mixed', 'overwhelmed', 'unsure')),
  helped       text[] not null default '{}',
  note         text,
  unique (child_id, checkin_date)
);

-- A short note about something the parent noticed.
create table observations (
  id          uuid primary key default gen_random_uuid(),
  child_id    uuid not null references children (id) on delete cascade,
  title       text,
  category    text not null,
  body        text not null,
  happened_at timestamptz not null default now()
);

-- Something the family is working towards.
create table goals (
  id            uuid primary key default gen_random_uuid(),
  child_id      uuid not null references children (id) on delete cascade,
  title         text not null,
  focus_area    text not null,
  outcome       text,                                -- what success would look like
  support_steps text[] not null default '{}',        -- what the family will try
  status        text not null default 'working_on'
                check (status in ('working_on', 'paused', 'celebrated')),
  created_at    timestamptz not null default now()
);

-- What to do when things get too much. One calm plan per child.
create table calm_plans (
  child_id      uuid primary key references children (id) on delete cascade,
  warning_signs text[] not null default '{}',
  what_helps    text[] not null default '{}',
  calm_places   text[] not null default '{}',
  words_to_use  text[] not null default '{}',
  contact_name  text,
  contact_phone text,
  updated_at    timestamptz not null default now()
);

-- Guidance articles. Everyone who is signed in can read them.
create table articles (
  id              uuid primary key default gen_random_uuid(),
  title           text not null,
  summary         text not null,
  category        text not null,
  body            text not null,                     -- paragraphs separated by a blank line
  reading_minutes int not null default 3
);

-- Articles a parent has saved for later.
create table saved_articles (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  article_id uuid not null references articles (id) on delete cascade,
  saved_at   timestamptz not null default now(),
  primary key (user_id, article_id)
);

-- Specialists families can book. Everyone who is signed in can read them.
create table specialists (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  profession      text not null,
  bio             text,
  city            text,
  languages       text[] not null default '{}',
  works_online    boolean not null default true,
  works_in_person boolean not null default true
);

-- What a specialist offers, e.g. "First assessment, 60 minutes, online".
create table services (
  id               uuid primary key default gen_random_uuid(),
  specialist_id    uuid not null references specialists (id) on delete cascade,
  title            text not null,
  duration_minutes int not null,
  mode             text not null check (mode in ('online', 'in_person'))
);

-- A booked appointment.
create table appointments (
  id            uuid primary key default gen_random_uuid(),
  parent_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  child_id      uuid not null references children (id) on delete cascade,
  specialist_id uuid not null references specialists (id),
  service_id    uuid not null references services (id),
  starts_at     timestamptz not null,
  status        text not null default 'booked' check (status in ('booked', 'cancelled')),
  note          text,
  created_at    timestamptz not null default now()
);

-- A specialist cannot have two booked appointments at the same time.
-- If two parents try to book the same slot, the second insert fails with error 23505.
create unique index one_booking_per_slot
  on appointments (specialist_id, starts_at)
  where status = 'booked';


-- -----------------------------------------------------------------------------
-- 2. HELPER FUNCTIONS FOR THE SECURITY RULES
-- -----------------------------------------------------------------------------

-- true when the child belongs to the signed-in parent.
create function is_my_child(check_child_id uuid) returns boolean
language sql stable as $$
  select exists (
    select 1 from children
    where id = check_child_id and parent_id = auth.uid()
  );
$$;

-- true when the routine belongs to one of the signed-in parent's children.
create function is_my_routine(check_routine_id uuid) returns boolean
language sql stable as $$
  select exists (
    select 1 from routines
    where id = check_routine_id and is_my_child(child_id)
  );
$$;


-- -----------------------------------------------------------------------------
-- 3. ROW LEVEL SECURITY
--
-- With RLS on, a table returns nothing until a policy allows it.
-- "using"      decides which existing rows you can see, change or delete.
-- "with check" decides which new or changed rows you are allowed to save.
-- -----------------------------------------------------------------------------

alter table profiles       enable row level security;
alter table children       enable row level security;
alter table routines       enable row level security;
alter table routine_steps  enable row level security;
alter table routine_runs   enable row level security;
alter table checkins       enable row level security;
alter table observations   enable row level security;
alter table goals          enable row level security;
alter table calm_plans     enable row level security;
alter table articles       enable row level security;
alter table saved_articles enable row level security;
alter table specialists    enable row level security;
alter table services       enable row level security;
alter table appointments   enable row level security;

-- Your own profile.
create policy "own profile" on profiles for all to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Your own children.
create policy "own children" on children for all to authenticated
  using (parent_id = auth.uid()) with check (parent_id = auth.uid());

-- Everything that belongs to one of your children.
create policy "own routines" on routines for all to authenticated
  using (is_my_child(child_id)) with check (is_my_child(child_id));

create policy "own routine steps" on routine_steps for all to authenticated
  using (is_my_routine(routine_id)) with check (is_my_routine(routine_id));

create policy "own routine runs" on routine_runs for all to authenticated
  using (is_my_routine(routine_id)) with check (is_my_routine(routine_id));

create policy "own checkins" on checkins for all to authenticated
  using (is_my_child(child_id)) with check (is_my_child(child_id));

create policy "own observations" on observations for all to authenticated
  using (is_my_child(child_id)) with check (is_my_child(child_id));

create policy "own goals" on goals for all to authenticated
  using (is_my_child(child_id)) with check (is_my_child(child_id));

create policy "own calm plans" on calm_plans for all to authenticated
  using (is_my_child(child_id)) with check (is_my_child(child_id));

-- Your own saved articles.
create policy "own saved articles" on saved_articles for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Your own appointments, and only for your own children.
create policy "own appointments" on appointments for all to authenticated
  using (parent_id = auth.uid())
  with check (parent_id = auth.uid() and is_my_child(child_id));

-- Shared, read-only lists. Only the database admin adds to these.
create policy "read articles" on articles for select to authenticated using (true);
create policy "read specialists" on specialists for select to authenticated using (true);
create policy "read services" on services for select to authenticated using (true);

-- Let signed-in users use the tables (RLS above still limits which rows).
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;


-- -----------------------------------------------------------------------------
-- 4. TAKEN TIME SLOTS
--
-- The booking screen needs to know which times a specialist already has booked,
-- but RLS hides other families' appointments. This function returns only the
-- start times - never who booked them. "security definer" lets it look at every
-- appointment, and it is the only place that does.
-- -----------------------------------------------------------------------------

create function booked_times(for_specialist uuid, from_time timestamptz, to_time timestamptz)
returns setof timestamptz
language sql stable security definer set search_path = public as $$
  select starts_at from appointments
  where specialist_id = for_specialist
    and status = 'booked'
    and starts_at >= from_time
    and starts_at < to_time;
$$;

revoke execute on function booked_times(uuid, timestamptz, timestamptz) from public, anon;
grant execute on function booked_times(uuid, timestamptz, timestamptz) to authenticated;
