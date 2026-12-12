# Efhamni: week 1 snapshot (21 – 27 Sep)

> **This is a reconstructed snapshot, not the original history.**
> It was made on 11 December 2026 from the finished app on `main` (commit `04d3e0b`), which was
> committed in one go. It shows the code as [the team plan](docs/TEAM_PLAN.md) has it at the end
> of week 1. Switch branch to `week-01` ... `week-12` to see other weeks; the finished app is on `main`.

**Efhamni** (افهمني, "understand me") is a mobile app for parents and caregivers of autistic
children, built with React Native (Expo) and Supabase.

## Planned for week 1

- **Member A:** Expo project, Welcome screen
- **Member B:** Theme and shared components
- **Member C:** Supabase project, first tables
- **Demo at the end of the week:** The app opens on a phone

## What works in this snapshot

- Week 1: The app opens on a phone and shows the Welcome screen
- Week 1: Shared colours and components: buttons, cards, text fields, choice chips
- Week 1: Local Supabase database with the first tables: `profiles` and `children`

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
