# GymPioneer · iOS

GymPioneer is an offline iPhone workout tracker. Build routines, schedule training days, log sets and rest times, and review progress. The library includes 897 exercises. Workout data stays on your device and can be backed up from Tools.

See the [architecture](docs/ARCHITECTURE.md) and [feature roadmap](docs/ROADMAP.md).

## Tech stack

Expo SDK 58, React Native, strict TypeScript, Metro, Jest and Expo Go. ESLint, Prettier and GitHub Actions cover quality checks.

## Run locally

Use Node 24.15 or newer in the 24.x line and npm 11. Fork or clone this repository, open its root in a terminal and run `npm ci`.

Install Expo Go on an iPhone compatible with the installed Expo SDK. Connect the phone and PC to the same trusted Wi-Fi, run `npm start`, and scan the QR code with the iPhone camera. Allow local network access.

## Verify changes

Run `npm run check` for formatting, lint, types, tests and the iOS JavaScript export. Launch the app on the target device as a separate runtime check.

## Contributing and license

Read [AGENTS.md](AGENTS.md) for prompt-driven development, [CONTRIBUTING.md](CONTRIBUTING.md) for pull requests, [the code of conduct](CODE_OF_CONDUCT.md) and [SECURITY.md](SECURITY.md). Original project code uses [AGPL-3.0-only](LICENSE). Retain third-party licenses and attribution when redistributing dependencies.
