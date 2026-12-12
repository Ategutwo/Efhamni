-- =============================================================================
-- Efhamni demo data
--
-- Runs automatically after `npx supabase db reset`.
-- Adds:
--   * Sample specialists and guidance articles that every family can see
--   * A demo family you can sign in to:
--       email:    demo@efhamni.test
--       password: Efhamni-demo
--     Ahmed Hassan, with two children, Omar (born 2019) and Noor (born 2021)
--
-- All people here are made up. Dates are relative to today, so the demo always
-- looks like a family that has been using the app for about two weeks.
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


-- -----------------------------------------------------------------------------
-- Guidance articles (general information, not medical advice)
-- -----------------------------------------------------------------------------

insert into articles (title, summary, category, reading_minutes, body) values
  ('Using a visual schedule', 'Pictures help a child see what is happening now and what comes next.', 'Daily routines', 3,
   'Many autistic children find it easier to follow a day they can see. A visual schedule shows each part of the day as a picture, in order.

Start small. Pick one part of the day that is often hard, such as the morning, and show three to six steps.

Use the same pictures every time, and point to the next picture before each change. The Now and Next board in Efhamni works the same way.

Celebrate finishing, even when some steps were skipped. The goal is a calmer day, not a perfect one.'),

  ('Preparing for a change of plans', 'Small warnings make surprises easier to manage.', 'School and transitions', 3,
   'Unexpected changes can feel very big. Telling your child early, and showing it, often helps.

Use simple words: "First doctor, then park." Show the change on their routine if you can.

Give a warning before the change happens, for example five minutes and then one minute before.

Have something familiar ready, such as a favourite toy or snack, for the new place.'),

  ('When it all gets too much', 'Ideas for sensory overload and big feelings.', 'Sensory comfort', 4,
   'An overwhelmed child is not being naughty. Their body and brain are dealing with too much at once.

Lower the input: fewer words, less noise, softer light. Move to a quieter space if you can.

Stay close and calm. Short phrases such as "You are safe. I am here." are easier to hear than questions.

Afterwards, write down what happened before it started. Over time this shows patterns you can plan for. Your calm plan in Efhamni is a good place to keep what works.'),

  ('Smoother mornings', 'A few ideas for getting out of the door with less stress.', 'Daily routines', 3,
   'Mornings have many steps and a fixed end time, which makes them hard for many families.

Prepare what you can the night before: clothes, bag and breakfast choices.

Keep the order of steps the same every day, and show it with pictures.

Offer two choices instead of open questions: "Blue shirt or green shirt?"

Leave extra time for the hardest step instead of rushing every step.'),

  ('Helping your child ask for a break', 'A break card can replace a meltdown with a request.', 'Communication', 3,
   'Children who cannot yet say "I need a break" may show it with behaviour instead. A break card gives them another way.

Make a simple card with a picture and the word "Break". Keep it where your child can reach it.

Practise when your child is calm: hand over the card, then go together to a quiet place for a short time.

Always honour the card at first, even at awkward moments. It shows your child that asking works.'),

  ('A calmer bedtime', 'Routines and settings that help the body get ready for sleep.', 'Sleep', 3,
   'Sleep problems are common for autistic children, and tired children find the next day harder.

Keep the same steps in the same order every night: bath, pyjamas, teeth, story, lights down.

Dim the lights and turn off screens a while before bed.

Check the room for things that might bother your child, such as noise, light from the window or scratchy sheets.');


-- -----------------------------------------------------------------------------
-- The demo family
-- -----------------------------------------------------------------------------

do $$
declare
  ahmed   uuid := 'd0000000-0000-0000-0000-000000000001';
  omar    uuid := 'c0000000-0000-0000-0000-000000000001';
  noor    uuid := 'c0000000-0000-0000-0000-000000000002';
  morning uuid := 'e0000000-0000-0000-0000-000000000001';
  school  uuid := 'e0000000-0000-0000-0000-000000000002';
  bedtime uuid := 'e0000000-0000-0000-0000-000000000003';
  noor_am uuid := 'e0000000-0000-0000-0000-000000000004';
  break_goal uuid := 'f0000000-0000-0000-0000-000000000001';
begin
  -- The login. Normally Supabase creates this when someone signs up.
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change, email_change_token_new
  ) values (
    '00000000-0000-0000-0000-000000000000', ahmed, 'authenticated', 'authenticated',
    'demo@efhamni.test', extensions.crypt('Efhamni-demo', extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}', '{"full_name":"Ahmed Hassan"}',
    now() - interval '14 days', now(), '', '', '', ''
  );

  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (
    gen_random_uuid(), ahmed, ahmed::text,
    jsonb_build_object('sub', ahmed::text, 'email', 'demo@efhamni.test', 'email_verified', true),
    'email', now(), now() - interval '14 days', now()
  );

  insert into profiles (id, full_name) values (ahmed, 'Ahmed Hassan');

  -- Children
  insert into children (id, parent_id, name, birth_year, communication, sensory_triggers, sensory_supports, interests, priorities) values
    (omar, ahmed, 'Omar', 2019,
     '{"Spoken words","Pictures","Gestures"}', '{"Loud noise","Crowds"}', '{"Quiet space","Ear defenders","Advance warning"}',
     'Trains, building blocks, the swing in the park', '{"Daily routines","Communication","Sleep"}'),
    (noor, ahmed, 'Noor', 2021,
     '{"Sounds","Gestures"}', '{"Bright light","Certain textures"}', '{"Familiar object","Deep pressure"}',
     'Water play, music', '{"Mealtimes","Sensory comfort"}');

  -- Omar's routines
  insert into routines (id, child_id, title, start_time, days) values
    (morning, omar, 'Morning routine', '07:00', '{0,1,2,3,4}'),
    (school,  omar, 'After school',    '14:30', '{0,1,2,3,4}'),
    (bedtime, omar, 'Bedtime',         '19:30', '{0,1,2,3,4,5,6}');

  insert into routine_steps (routine_id, position, title, emoji, instruction) values
    (morning, 0, 'Wake up',       '☀️', 'Open the curtains together.'),
    (morning, 1, 'Toilet',        '🚽', null),
    (morning, 2, 'Get dressed',   '👕', 'Choose between two shirts.'),
    (morning, 3, 'Breakfast',     '🥣', 'Sit at the table.'),
    (morning, 4, 'Brush teeth',   '🪥', 'Count to twenty.'),
    (morning, 5, 'Shoes and bag', '🎒', null),
    (school, 0, 'Snack and a drink', '🍎', null),
    (school, 1, 'Quiet time',        '🎧', 'Ten minutes with headphones.'),
    (school, 2, 'Play outside',      '🌳', null),
    (bedtime, 0, 'Bath',         '🛁', null),
    (bedtime, 1, 'Pyjamas',      '👕', null),
    (bedtime, 2, 'Brush teeth',  '🪥', null),
    (bedtime, 3, 'Story',        '📖', 'One story, chosen together.'),
    (bedtime, 4, 'Lights down',  '🌙', null);

  -- Noor's routine
  insert into routines (id, child_id, title, start_time, days) values
    (noor_am, noor, 'Morning', '07:30', '{0,1,2,3,4,5,6}');

  insert into routine_steps (routine_id, position, title, emoji, instruction) values
    (noor_am, 0, 'Get dressed', '👕', null),
    (noor_am, 1, 'Breakfast',   '🥣', null),
    (noor_am, 2, 'Brush teeth', '🪥', null);

  -- How Omar's routines went: finished most days, and halfway through this morning.
  insert into routine_runs (routine_id, run_date, step_index, skipped_steps, finished, note)
  select morning, current_date - d, 6, case when d = 3 then 1 else 0 end, true,
         case when d = 1 then 'Smooth morning, no reminders needed.' end
  from generate_series(1, 6) as d;

  insert into routine_runs (routine_id, run_date, step_index, skipped_steps, finished)
  select bedtime, current_date - d, 5, 0, true
  from generate_series(1, 6) as d
  where d <> 2;

  insert into routine_runs (routine_id, run_date, step_index, finished)
  values (morning, current_date, 2, false);

  -- Daily check-ins for the last week
  insert into checkins (child_id, checkin_date, feeling, helped, note) values
    (omar, current_date - 1, 'settled',     '{"Visual routine","Quiet space"}', 'Good day at school.'),
    (omar, current_date - 2, 'mixed',       '{"Extra time"}', 'Tired after a busy weekend.'),
    (omar, current_date - 3, 'overwhelmed', '{"Quiet space","Favourite object"}', 'The shopping centre was too loud.'),
    (omar, current_date - 4, 'settled',     '{"Movement","Outdoors"}', null),
    (omar, current_date - 5, 'settled',     '{"Visual routine"}', null),
    (omar, current_date - 6, 'mixed',       '{"One-to-one time"}', null),
    (noor, current_date - 1, 'settled',     '{"Familiar activity"}', null);

  -- Observations
  insert into observations (child_id, title, category, body, happened_at) values
    (omar, 'Used the break card', 'Communication',
     'Used the break card at breakfast when the kitchen got noisy.', now() - interval '1 day'),
    (omar, 'Headphones helped', 'Sensory comfort',
     'Ten minutes with headphones after school made the evening much easier.', now() - interval '2 days'),
    (omar, 'Tried mango', 'Mealtimes',
     'Touched a piece of mango and smelled it. Did not eat it, which is fine.', now() - interval '4 days'),
    (omar, 'Hard bedtime', 'Sleep',
     'Bedtime stopped after teeth. Overtired after a busy day out.', now() - interval '6 days'),
    (omar, 'First "break please"', 'Communication',
     'Asked for a break with words for the first time: "break please".', now() - interval '9 days'),
    (noor, 'Splashing at bath time', 'Play and interests',
     'Loved pouring water between cups. Stayed calm for the whole bath.', now() - interval '3 days');

  -- Goals
  insert into goals (id, child_id, title, focus_area, outcome, support_steps, status, created_at) values
    (break_goal, omar, 'Ask for a break', 'Communication',
     'Omar asks for a break with the card or with words before he gets upset.',
     '{"Keep the break card on the fridge","Practise when he is calm","Always say yes to the card at first"}',
     'working_on', now() - interval '13 days'),
    (gen_random_uuid(), omar, 'Try one new food a week', 'Mealtimes',
     'Omar touches or smells one new food each week, with no pressure to eat it.',
     '{"Put the new food on a separate plate","Eat it ourselves in front of him"}',
     'working_on', now() - interval '12 days'),
    (gen_random_uuid(), omar, 'Brush teeth with less help', 'Daily routines',
     'Omar brushes his teeth with only a picture reminder.',
     '{"Use the counting song","Picture card by the sink"}',
     'celebrated', now() - interval '30 days'),
    (gen_random_uuid(), noor, 'Sit at the table for breakfast', 'Mealtimes',
     'Noor sits at the table for five minutes at breakfast.',
     '{"Use her favourite cup","Timer she can see"}',
     'working_on', now() - interval '10 days');

  -- Calm plan for Omar
  insert into calm_plans (child_id, warning_signs, what_helps, calm_places, words_to_use, contact_name, contact_phone) values
    (omar,
     '{"Covers his ears","Paces up and down","Talks louder and faster"}',
     '{"Headphones (in the blue bag)","Squeezing his trains","Counting slowly together"}',
     '{"The beanbag in his room","The car with the radio off"}',
     '{"Fewer words, more time","You are safe. I am here."}',
     'Teta Mariam (grandmother)', '+962 7 0000 0000');

  -- Saved articles
  insert into saved_articles (user_id, article_id)
  select ahmed, id from articles where title in ('Using a visual schedule', 'When it all gets too much');

  -- Appointments: one coming up, one in the past, one cancelled.
  insert into appointments (parent_id, child_id, specialist_id, service_id, starts_at, status, note) values
    (ahmed, omar, '5a000000-0000-0000-0000-000000000002', '5b000000-0000-0000-0000-000000000003',
     date_trunc('day', now()) + interval '2 days 10 hours', 'booked', 'Would like to talk about getting dressed.'),
    (ahmed, omar, '5a000000-0000-0000-0000-000000000001', '5b000000-0000-0000-0000-000000000001',
     date_trunc('day', now()) - interval '7 days' + interval '11 hours', 'booked', null),
    (ahmed, noor, '5a000000-0000-0000-0000-000000000005', '5b000000-0000-0000-0000-000000000007',
     date_trunc('day', now()) + interval '5 days 13 hours', 'cancelled', null);
end $$;
