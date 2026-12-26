# GymPioneer contributor guide

GymPioneer is an open-source fitness app for iPhone built with Expo and React Native. Target iOS only. Leave `deferred/android/` untouched and skip its setup, builds, and tests. People should be able to log workouts and meals offline, without an account, ads, or a subscription. Hevy and MyFitnessPal are references for familiar workflows. Create original screens, copy, and assets.

## Start each task

1. Read the user's request and any instructions nearer the files you will edit. Check the working tree and preserve unrelated changes.
2. Read `docs/ROADMAP.md` for the current phase and `README.md` and `docs/DEVELOPMENT.md` for setup. Check the source, package scripts, and lockfile before assuming a feature or command exists.
3. Identify the smallest user-visible outcome and how to verify it. For work spanning several files, share a short plan and proceed. Keep unrelated refactors and future phases out of the change.

## Foundation brief

The Expo app currently starts through `index.js` and renders a blank screen in `src/App.tsx`. The Phase 1 brief below describes future work. Start it only when requested. Track feature status in `docs/ROADMAP.md`.

For a Phase 1 build, deliver a runnable shell with five tabs in this order.

| Tab       | Phase 1 behavior                                                                                                                               |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Home      | Show today's local date, calories, macros, workout status, quick actions, and recent activity.                                                 |
| Workout   | Show start and create actions, routine empty state, exercise library and history entry points.                                                 |
| Nutrition | Support previous day, next day, and return to today. Show calorie and macro totals plus Breakfast, Lunch, Dinner, and Snacks with add actions. |
| Progress  | Show weight, workout, and nutrition sections with meaningful empty states.                                                                     |
| Profile   | Show local profile, persistent unit and appearance preferences, data management entry, About, and app version.                                 |

Use real local values where available. Show unset goals as unset. For unavailable actions, explain what is coming in a labeled placeholder or visibly disable the action with a reason. Never simulate a successful save.

Initialize profile, preferences, exercises, foods, and nutrition goals with versioned migrations. Provide roughly 20 exercises and 15 clearly labeled sample foods for development. Seed once without overwriting edits. Never invent personal history.

Keep original project code under the existing GNU Affero General Public License v3.0 only (`AGPL-3.0-only`). Preserve `LICENSE`, attribution, and `THIRD_PARTY_NOTICES.md`. Check license compatibility before adding dependencies. Stop after Phase 1 unless explicitly asked to continue. Routine editing, live sessions, diary entry, analytics, and sync belong to later tasks.

## Skills to use when available

Choose only skills relevant to the current change. Read the selected skill's instructions before using it. These names are optional local tools. Contributors can follow the same practices without installing them.

| When                                                   | Skill                                        | Expected result                                                |
| ------------------------------------------------------ | -------------------------------------------- | -------------------------------------------------------------- |
| A product decision changes the data model or user flow | `superpowers:brainstorming`                  | Identify tradeoffs and settle the open decision before coding. |
| A feature spans navigation, persistence, and UI        | `superpowers:writing-plans`                  | Break it into independently verifiable steps.                  |
| Adding calculations, validation, or storage behavior   | `superpowers:test-driven-development`        | Write a failing behavior test, implement, then refactor.       |
| Investigating a crash, regression, or flaky test       | `superpowers:systematic-debugging`           | Reproduce, isolate the cause, and add a regression check.      |
| Reviewing a substantial change                         | `mattpocock-skills:code-review`              | Check correctness, data loss risks, and missing tests.         |
| Preparing a completion report                          | `superpowers:verification-before-completion` | Support claims with fresh results.                             |
| Editing this guide                                     | `mattpocock-skills:writing-for-agents`       | Keep instructions short and specific to the repository.        |

For Expo setup, native dependencies, routing, and migrations, consult official documentation matching the project's installed versions. Prefer mobile-specific guidance over web UI conventions.

## Code boundaries

- Use strict TypeScript, React Native, Expo, and npm. The routing and storage conventions below apply when implementing those features. Use Expo Router for Phase 1 navigation. Use `npx expo install` for Expo-managed native packages.
- Keep `app/` focused on routes and layouts. Put screens, hooks, validation, business rules, and repositories under `src/features/<domain>/`. Keep workouts and nutrition independent. Home and Progress can read summaries from both.
- Keep shared UI in `src/components/`, tokens in `src/theme/`, and SQLite setup, Drizzle schema, migrations, and seeds in `src/database/`. Create modules as needed.
- Use SQLite for durable records. Use Zustand for transient UI state. Route reads and writes through feature repositories. Keep calculations pure and testable. Use React Hook Form and Zod for nontrivial forms.
- Use StyleSheet and shared semantic tokens. Start with dark mode and support light mode. Respect safe areas, text scaling, keyboard visibility, screen reader labels, and platform touch targets. Pair color cues with text or icons.

## Protect user data

- Use stable IDs, explicit ordering, enforced foreign keys, and transactions for related writes. Commit migrations with schema changes. Test both a clean install and upgrade from the previous schema using disposable data. Never fix an upgrade by clearing user data.
- Store mass in kg for training and body weight, food mass in grams, distance in meters, and duration in seconds. Convert at input and display boundaries. Round for display only. Test changes between kg and lb.
- Store event instants in UTC. Assign diary entries to the user's selected local calendar day. Test around midnight and daylight-saving changes. Avoid deriving local dates by slicing a UTC timestamp.
- When implementing sessions, snapshot routine details and persist set changes. Derive elapsed time from timestamps. Verify recovery after closing the app. Editing a template must leave past sessions intact.
- When implementing the diary, snapshot serving size, quantity, energy, and macros at logging time. Editing a catalog food must leave past totals intact. Never add exercise calories to goals by default.
- Keep health data out of logs, analytics, screenshots, and committed fixtures. Use synthetic test records. Keep network services optional. Check redistribution rights and record attribution before adding datasets or media.

## Verify and hand off

Run from the repository root. For a clean install, run `npm ci` first. The shared check runs formatting, lint, strict type checks, Jest, and the iOS export.

```sh
npx expo install --check
npm run check
```

For device testing, run `npm start` and scan the QR code with an iPhone running Expo Go on the same trusted Wi-Fi. Report device launch separately from the iOS export. Use Jest and React Native Testing Library. Cover conversions, nutrition math, validation, local dates, and a shared component. Add focused tests for changed behavior.

For Phase 1, open every tab, switch dates across a month boundary, change units and theme, fully close and reopen, and verify preferences persist and seed counts stay stable. Check core navigation offline with the app bundle available. Verify these flows on iPhone.

Review the diff. Update the roadmap for completed work, README for changed setup, and this guide for lasting workflow changes. Report what works, what remains a placeholder, which checks ran, and any untested iOS flows or blockers. Name the next scoped task. Do not publish, deploy, or push without authorization.
