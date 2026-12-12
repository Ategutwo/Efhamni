-- =============================================================================
-- Efhamni demo data
--
-- Runs automatically after `npx supabase db reset`.
-- Adds:
--   * Sample specialists and guidance articles that every family can see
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
