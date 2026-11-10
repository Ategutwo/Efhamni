# Efhamni team plan

Three members, twelve weeks: **21 September to 13 December 2026**, with a short demonstration
to the supervisor at the end of every week.

## Who owns what

Each member owns a slice of the app from the screen down to the database table, so the three
of us can work at the same time without getting in each other's way.

| Member | Area                       | Screens                                                                  | Tables                                                        |
| ------ | -------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------- |
| **A**  | Family and progress        | Welcome, Sign in, Create account, Forgot password, Setup, Progress, Daily check-in, Observations, Goals, Settings, Child profiles | `profiles`, `children`, `checkins`, `observations`, `goals`   |
| **B**  | Daily life and learning    | Today, Routines, Routine editor, Now & next, Routine finished, This week, Learn, Article, Saved, Calm plan | `routines`, `routine_steps`, `routine_runs`, `articles`, `saved_articles`, `calm_plans` |
| **C**  | Care and the database      | Find a specialist, Specialist, Book appointment, Booked, Appointments    | `specialists`, `services`, `appointments`, plus the security rules and demo data for every table |

Shared files (`src/components/ui.js`, `src/theme.js`, `src/navigation/AppNavigator.js`) are
changed by agreement at the weekly meeting.

## Week by week

| Week | Dates           | Member A                                  | Member B                                       | Member C                                                 | Demo at the end of the week                        |
| ---- | --------------- | ----------------------------------------- | ---------------------------------------------- | -------------------------------------------------------- | -------------------------------------------------- |
| 1    | 21 – 27 Sep     | Expo project, Welcome screen              | Theme and shared components                    | Supabase project, first tables                           | The app opens on a phone                           |
| 2    | 28 Sep – 4 Oct  | Sign in, Create account, Forgot password  | Navigation and the five tabs                   | `profiles` and `children`, security rules                | Sign up and sign in with a real account            |
| 3    | 5 – 11 Oct      | Setup screen, child switching             | Routine list and editor                        | Routine tables and their security rules                  | A new family sets up and creates a routine         |
| 4    | 12 – 18 Oct     | Daily check-in                            | Now & next board, Routine finished             | `routine_runs`, `checkins`                               | A child runs a routine step by step                |
| 5    | 19 – 25 Oct     | Observation journal                       | Today dashboard                                | `specialists`, `services`, Find a specialist             | Today shows the day's routines and check-in        |
| 6    | 26 Oct – 1 Nov  | Goals: list, detail, editor               | This week planner                              | Specialist profile, Book appointment, `booked_times`     | Book a session; a taken time cannot be booked      |
| 7    | 2 – 8 Nov       | Progress overview                         | Learn: articles and saved                      | Appointments: change time and cancel                     | A week of progress at a glance                     |
| 8    | 9 – 15 Nov      | Settings and child profiles               | Calm plan and editor                           | Demo family seed (Ahmed, Omar and Noor)                  | Full demo with the demo login                      |
| 9    | 16 – 22 Nov     | Empty and error states, own screens       | Empty and error states, own screens            | Second-family security test: no data leaks between families | Every screen with no data and with bad input    |
| 10   | 23 – 29 Nov     | Testing on Android and iPhone             | Testing on Android and iPhone                  | Testing with a hosted Supabase project                   | Bug list closed                                    |
| 11   | 30 Nov – 6 Dec  | Report: family and progress chapters      | Report: routines and learning chapters         | Report: database and security chapters                   | Draft report                                       |
| 12   | 7 – 13 Dec      | Final fixes and rehearsal                 | Final fixes and rehearsal                      | Final fixes and rehearsal                                | Final presentation                                 |

## Checking a feature works

There are no automated tests. Before each demo the owner walks through their screens with the
demo login (`demo@efhamni.test` / `Efhamni-demo`) and with a brand-new account:

1. **Data shows.** The screen loads the demo family's data, and switching between Omar and Noor changes it.
2. **Saving works.** Add, change and delete a record, then leave and come back: the change is still there.
3. **Empty is fine.** A new account sees a friendly empty message, not a blank screen or an error.
4. **Families are private.** Signed in as the new account, none of Ahmed's data appears anywhere.
5. **Reset.** `npx supabase db reset` puts the demo family back for the next person.
