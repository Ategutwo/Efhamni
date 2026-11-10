# Efhamni

**Efhamni** (افهمني) means _"understand me"_ in Arabic. It is a mobile app for parents
and caregivers of autistic children. It helps a family:

- **Plan the day** with simple picture routines, shown to the child as a big
  _Now & next_ board
- **Notice progress** with a daily check-in, an observation journal and goals
- **Stay calm in hard moments** with a personal calm plan and short guidance articles
- **Get support** by finding a specialist and booking, moving or cancelling an appointment

Efhamni is the simplified version of our first design, _Day by Day_. It has the same purpose
and the same screens, but chat was removed and the code was rebuilt to be as plain as possible:
React Native screens that talk to Supabase directly.

---

## How it is built

| Part     | What we use                                                        |
| -------- | ------------------------------------------------------------------ |
| App      | React Native with Expo (JavaScript), React Navigation for screens  |
| Database | Supabase (PostgreSQL), called directly with `supabase-js`          |
| Login    | Supabase Auth (email and password)                                 |
| Security | Row Level Security in the database: a family only sees its own data |

There is no separate server and no extra layers. A screen loads its data like this:

```js
const { data, error } = await supabase
  .from('goals')
  .select('*')
  .eq('child_id', child.id);
```

and saves like this:

```js
await supabase.from('goals').insert({ child_id: child.id, title: 'Ask for a break', focus_area: 'Communication' });
```

The database itself makes sure a parent can only read and change their own family's rows
(see section 3 of [the schema file](supabase/migrations/20261110000001_efhamni_schema.sql)).

---

## Running it

### You need

- [Node.js](https://nodejs.org) 20 or newer
- [Docker Desktop](https://www.docker.com/products/docker-desktop/), running (for the local database)
- The **Expo Go** app on your phone, with the phone on the same Wi-Fi as your computer

### Steps

```bash
npm install                 # 1. install the app's packages
copy .env.example .env      # 2. Windows (use "cp" on Mac)
npx supabase start          # 3. start the database (the first time downloads a lot, be patient)
npx expo start              # 4. start the app, then scan the QR code with Expo Go
```

`npx supabase start` creates every table and fills in the demo data automatically.
The `.env.example` file already holds the right values for the local database.

### Demo login

On the Welcome screen tap **Try the demo**, or sign in with:

- Email: `demo@efhamni.test`
- Password: `Efhamni-demo`

This is **Ahmed Hassan**, with two children: **Omar** (born 2019) and **Noor** (born 2021).
Omar has three routines (his morning routine is half done today), a week of check-ins,
observations, goals, a calm plan and appointments with sample specialists such as
**Karim Nasser** and **Dr. Rania Haddad**. All names are made up.

To put the demo back the way it started: `npx supabase db reset`.

### Looking at the database

Open **Supabase Studio** at <http://localhost:54723> to see every table and row.
Emails the app sends (such as password resets) appear at <http://localhost:54724>.

### Using a hosted Supabase project instead

1. Create a project at [supabase.com](https://supabase.com).
2. In the dashboard open **SQL Editor**, paste and run
   `supabase/migrations/20261110000001_efhamni_schema.sql`, then `supabase/seed.sql`.
3. Put the project's URL and anon (publishable) key in `.env`
   (**Project Settings → API**).
4. Optional: under **Authentication → Sign In / Providers → Email**, turn off
   _Confirm email_ so new accounts can sign in straight away.

A hosted project also works with `npx expo start --tunnel`, for when the phone and the
computer are not on the same Wi-Fi.

---

## Where things are

```
App.js                      Starts the app
src/
  lib/
    supabase.js             The one Supabase client every screen uses
    dates.js                Date and time helpers ("Tue 10 Nov", "09:30")
    options.js              Fixed lists: feelings, focus areas, professions, step pictures
  context/
    AppContext.js           Who is signed in, their profile, children and the selected child
  components/
    ui.js                   Buttons, cards, text fields, choice chips, child switcher
  navigation/
    AppNavigator.js         Every screen, and which ones show when signed in or out
  screens/
    auth/                   Welcome, Sign in, Create account, Forgot password
    setup/                  First-time family setup
    today/                  Today dashboard
    routines/               Routine list, detail, editor, Now & next, finished, this week
    progress/               Progress overview, check-in, observations, goals
    learn/                  Articles, saved articles, calm plan
    care/                   Specialists, booking, appointments
    settings/               Settings, child profiles
  theme.js                  Colours and spacing
supabase/
  migrations/               The database: tables, security rules, one booking function
  seed.sql                  Demo family, sample specialists and articles
  config.toml               Local database settings (ports 547xx)
docs/
  TEAM_PLAN.md              Who builds what, week by week
```

Every screen follows the same pattern, so once you have read one you can read them all:

1. `useState` for the data on the screen
2. `useFocusEffect` to load it from Supabase each time the screen opens
3. small `async` functions that save to Supabase and then go back or reload

## The database

| Table            | Holds                                                          |
| ---------------- | -------------------------------------------------------------- |
| `profiles`       | The parent's name                                              |
| `children`       | Each child, with communication, sensory needs and priorities   |
| `routines`       | A routine's name, start time and days                          |
| `routine_steps`  | The steps of a routine, in order, each with a picture          |
| `routine_runs`   | How far a routine got on a given day                           |
| `checkins`       | One check-in per child per day: feeling and what helped        |
| `observations`   | Notes about moments worth remembering                          |
| `goals`          | Goals, what the family will try, and status                    |
| `calm_plans`     | One calm plan per child                                        |
| `articles`       | Guidance articles (read-only for families)                     |
| `saved_articles` | Articles a parent saved                                        |
| `specialists`    | Specialists families can book (read-only for families)         |
| `services`       | What each specialist offers, how long, online or in person     |
| `appointments`   | Booked and cancelled appointments                              |

## Simpler than Day by Day

| Day by Day                                                          | Efhamni                                         |
| ------------------------------------------------------------------- | ----------------------------------------------- |
| Chat with specialists, attachments                                  | Removed                                         |
| Video appointments, preparation notes, session summaries            | Removed (booking, moving and cancelling stay)   |
| Offline queue and sync, encrypted local database                    | Removed: the app reads and writes online        |
| Data exports, record sharing, inviting other caregivers             | Removed                                         |
| Reminders and notifications                                         | Removed                                         |
| Domain, application, port and adapter layers (about 60,000 lines)   | Screens call Supabase directly (about 4,000)    |
| 27 database migrations                                              | 1 schema file                                   |
