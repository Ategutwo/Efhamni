-- =============================================================================
-- Efhamni database
--
-- One file, read top to bottom:
--   1. Tables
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
