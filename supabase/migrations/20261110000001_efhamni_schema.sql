-- =============================================================================
-- Efhamni database
--
-- One file, read top to bottom:
--   1. Tables
--   2. Row Level Security (who can see and change which rows)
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


-- -----------------------------------------------------------------------------
-- 2. ROW LEVEL SECURITY
--
-- With RLS on, a table returns nothing until a policy allows it.
-- "using"      decides which existing rows you can see, change or delete.
-- "with check" decides which new or changed rows you are allowed to save.
-- -----------------------------------------------------------------------------

alter table profiles       enable row level security;
alter table children       enable row level security;

-- Your own profile.
create policy "own profile" on profiles for all to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Your own children.
create policy "own children" on children for all to authenticated
  using (parent_id = auth.uid()) with check (parent_id = auth.uid());

-- Let signed-in users use the tables (RLS above still limits which rows).
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
