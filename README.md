# Efhamni: week 2 snapshot (28 Sep – 4 Oct)

> **This is a reconstructed snapshot, not the original history.**
> It was made on 11 December 2026 from the finished app on `main` (commit `04d3e0b`), which was
> committed in one go. It shows the code as [the team plan](docs/TEAM_PLAN.md) has it at the end
> of week 2. Switch branch to `week-01` ... `week-12` to see other weeks; the finished app is on `main`.

**Efhamni** (افهمني, "understand me") is a mobile app for parents and caregivers of autistic
children, built with React Native (Expo) and Supabase.

## Planned for week 2

- **Member A:** Sign in, Create account, Forgot password
- **Member B:** Navigation and the five tabs
- **Member C:** `profiles` and `children`, security rules
- **Demo at the end of the week:** Sign up and sign in with a real account

## What works in this snapshot

- Week 1: The app opens on a phone and shows the Welcome screen
- Week 1: Shared colours and components: buttons, cards, text fields, choice chips
- Week 1: Local Supabase database with the first tables: `profiles` and `children`
- Week 2: Create an account, sign in, reset a password and sign out
- Week 2: The five tabs (each one says "coming soon" until it is built)
- Week 2: Security rules on `profiles` and `children`: a parent only sees their own family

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

There is no demo family yet (it arrives in week 8): create an account on the Welcome screen.
