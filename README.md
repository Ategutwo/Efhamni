# Efhamni: week 9 snapshot (16 – 22 Nov)

> **This is a reconstructed snapshot, not the original history.**
> It was made on 11 December 2026 from the finished app on `main` (commit `04d3e0b`), which was
> committed in one go. It shows the code as [the team plan](docs/TEAM_PLAN.md) has it at the end
> of week 9. Switch branch to `week-01` ... `week-12` to see other weeks; the finished app is on `main`.

**Efhamni** (افهمني, "understand me") is a mobile app for parents and caregivers of autistic
children, built with React Native (Expo) and Supabase.

## Planned for week 9

- **Member A:** Empty and error states, own screens
- **Member B:** Empty and error states, own screens
- **Member C:** Second-family security test: no data leaks between families
- **Demo at the end of the week:** Every screen with no data and with bad input

No new app code this week. This week of the plan is checking empty and error states and testing that families cannot see each other's data. The empty and error messages are already part of each screen. The code is the same as in week 8.

## What works in this snapshot

- Week 1: The app opens on a phone and shows the Welcome screen
- Week 1: Shared colours and components: buttons, cards, text fields, choice chips
- Week 1: Local Supabase database with the first tables: `profiles` and `children`
- Week 2: Create an account, sign in, reset a password and sign out
- Week 2: The five tabs (each one says "coming soon" until it is built)
- Week 2: Security rules on `profiles` and `children`: a parent only sees their own family
- Week 3: First-time family setup: parent name and first child
- Week 3: Switching between children
- Week 3: Routines: list, view, create, edit and delete, with picture steps (`routines`, `routine_steps`)
- Week 4: Running a routine step by step on the Now & next board, then the "All done" screen (`routine_runs`)
- Week 4: Daily check-in (`checkins`), opened from the Progress tab
- Week 5: Observation journal: add, edit and delete notes (`observations`)
- Week 5: Today dashboard: today's routines and the check-in (the corner button signs out until Settings arrives)
- Week 5: Care tab: find a specialist by name, profession and online or in person (`specialists`, `services`, with sample specialists in the demo data)
- Week 6: Goals: list, detail, create, edit and change status (`goals`)
- Week 6: This week planner
- Week 6: Specialist profile and booking; a time that is already taken cannot be booked (`appointments`, `booked_times`)
- Week 7: Progress overview: the last seven days at a glance
- Week 7: Learn: guidance articles and saved articles (`articles`, `saved_articles`, with sample articles)
- Week 7: Appointments: list, change the time, cancel; the next appointment shows on Today
- Week 8: Settings and child profiles
- Week 8: Calm plan (`calm_plans`)
- Week 8: The demo family: tap **Try the demo**, or sign in as `demo@efhamni.test` / `Efhamni-demo`

## Running it

You need [Node.js](https://nodejs.org) 20 or newer, [Docker Desktop](https://www.docker.com/products/docker-desktop/) (running)
and the **Expo Go** app on your phone, on the same Wi-Fi as your computer.

```bash
npm install                 # 1. install the app's packages
copy .env.example .env      # 2. Windows (use "cp" on Mac)
npx supabase start          # 3. start the database
npx expo start              # 4. start the app, then scan the QR code with Expo Go
```

When you switch to another week, run `npx supabase db reset` so the database matches that week.

Demo login: `demo@efhamni.test` / `Efhamni-demo` (Ahmed Hassan, with Omar and Noor).
