# GymPioneer

A free, open-source fitness app for iPhone in initial development. The app intentionally renders a blank screen. There are no product features, accounts inside the app, trackers or backend services.

**Develop on Windows and test on a real iPhone.** The project uses Expo SDK 58, React Native, React and strict TypeScript. Expo Go supplies the native runtime. No Mac, Xcode, paid Apple membership or hosted build is needed for this preview.

## First run

1. Install Git, Node.js 24 LTS (24.15 or newer in 24.x) with npm, and [Expo Go on your iPhone](https://apps.apple.com/app/expo-go/id982107779).
2. Connect both devices to the same trusted Wi-Fi. If you already have a checkout, open it and skip the first two commands.

   ```sh
   git clone https://github.com/GymPioneer/GymPioneer.git
   cd GymPioneer
   npm ci
   npx expo login
   npm start
   ```

3. Sign in to Expo Go with the **same personal Expo account** used by the CLI. Each teammate uses their own account. Open the iPhone Camera, scan the terminal QR code and tap the Expo Go prompt. Allow local network access.
4. Wait for Metro to finish bundling. A blank surface without an error overlay is expected. Save a source edit to use Fast Refresh. Keep the terminal open during testing. Press Ctrl+C to stop.

See [Expo's iPhone sign-in instructions](https://docs.expo.dev/get-started/start-developing/), the [Windows troubleshooting guide](docs/DEVELOPMENT.md) and [HANDOFF.md](HANDOFF.md) for coding agents and beginner Git prompts.

## Commands

| Command                                    | Purpose                                             |
| ------------------------------------------ | --------------------------------------------------- |
| npm start                                  | Show the Expo Go QR code on the local network       |
| npm run ios                                | Open Expo Go in an optional Mac simulator           |
| npm run check                              | Check formatting, lint, types, tests and iOS export |
| npm run build                              | Export the iOS JavaScript and assets into dist/     |
| npm test                                   | Mount the blank root using Jest                     |
| npm run test:watch / npm run test:coverage | Watch tests or collect coverage                     |
| npm run lint / npm run lint:fix            | Inspect or fix lint issues                          |
| npm run format / npm run format:check      | Write or check formatting                           |
| npm run typecheck                          | Check strict TypeScript                             |

GitHub Actions runs the shared checks. The export does not create a signed iPhone app. Expo Go supports the native modules included in its runtime. Custom native modules and store distribution require a separate native build workflow.

## Project map

index.js registers src/App.tsx. app.json configures Expo. tests/ contains the smoke test. The Android scaffold is parked in deferred/android/ for later. See [architecture](docs/ARCHITECTURE.md), [roadmap](docs/ROADMAP.md) and [decisions](docs/decisions/README.md).

## Contributing and licensing

Read the [contribution guide](CONTRIBUTING.md), [code of conduct](CODE_OF_CONDUCT.md) and [proposed governance](GOVERNANCE.md). Follow [SECURITY.md](SECURITY.md) for private reporting.

Project code uses [GNU AGPL version 3 only](LICENSE) (AGPL-3.0-only). Keep the license and provide corresponding source when distributing covered binaries. See [third-party notices](THIRD_PARTY_NOTICES.md).
