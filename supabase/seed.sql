-- =============================================================================
-- Efhamni demo data
--
-- Runs automatically after `npx supabase db reset`.
-- Adds:
--   * Sample specialists that every family can see
--
-- All people here are made up.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- Specialists (sample profiles - not real practitioners)
-- -----------------------------------------------------------------------------

insert into specialists (id, name, profession, bio, city, languages, works_online, works_in_person) values
  ('5a000000-0000-0000-0000-000000000001', 'Dr. Rania Haddad', 'Speech and language therapy',
   'Helps children find ways to communicate, with words, pictures or signs. Sample profile for the demo.',
   'Amman', '{Arabic,English}', true, true),
  ('5a000000-0000-0000-0000-000000000002', 'Karim Nasser', 'Occupational therapy',
   'Works on everyday skills such as dressing, eating and handling busy places. Sample profile for the demo.',
   'Dubai', '{Arabic,English}', true, true),
  ('5a000000-0000-0000-0000-000000000003', 'Dr. Yasmin Khalil', 'Psychology',
   'Supports children and parents with feelings, worries and big changes. Sample profile for the demo.',
   'Cairo', '{Arabic,English,French}', true, false),
  ('5a000000-0000-0000-0000-000000000004', 'Samir Aziz', 'Behaviour support',
   'Helps families understand what a child is telling them through their behaviour. Sample profile for the demo.',
   'Riyadh', '{Arabic}', false, true),
  ('5a000000-0000-0000-0000-000000000005', 'Huda Mansour', 'Family support',
   'A listening ear and practical help for parents and brothers and sisters. Sample profile for the demo.',
   'Beirut', '{Arabic,English}', true, true);

insert into services (id, specialist_id, title, duration_minutes, mode) values
  ('5b000000-0000-0000-0000-000000000001', '5a000000-0000-0000-0000-000000000001', 'First assessment', 60, 'in_person'),
  ('5b000000-0000-0000-0000-000000000002', '5a000000-0000-0000-0000-000000000001', 'Follow-up session', 45, 'online'),
  ('5b000000-0000-0000-0000-000000000003', '5a000000-0000-0000-0000-000000000002', 'Occupational therapy session', 50, 'in_person'),
  ('5b000000-0000-0000-0000-000000000004', '5a000000-0000-0000-0000-000000000002', 'Parent coaching call', 30, 'online'),
  ('5b000000-0000-0000-0000-000000000005', '5a000000-0000-0000-0000-000000000003', 'Online consultation', 50, 'online'),
  ('5b000000-0000-0000-0000-000000000006', '5a000000-0000-0000-0000-000000000004', 'Home visit', 60, 'in_person'),
  ('5b000000-0000-0000-0000-000000000007', '5a000000-0000-0000-0000-000000000005', 'Parent support chat', 30, 'online'),
  ('5b000000-0000-0000-0000-000000000008', '5a000000-0000-0000-0000-000000000005', 'Family meeting', 60, 'in_person');
