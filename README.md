# GymPioneer

GymPioneer is a free, open-source fitness app in initial development for **iPhone**. The React Native root intentionally renders nothing. There are no fitness features, accounts, backend services or trackers.

**iOS is the only active target.** The Android project stays in the repository for later. You don't need Android tools to contribute.

## First session

Give [HANDOFF.md](HANDOFF.md) to your coding agent for guided setup, GitHub verification and beginner Git prompts. For manual setup see [development](docs/DEVELOPMENT.md).

### All contributors

Install Git, Node.js 24 LTS (24.15.0 or newer within 24.x) and npm. Run these commands from the checkout root on macOS, Windows or Linux.

    npm ci
    npm run check

The checks cover Prettier, ESLint, strict TypeScript, Jest and the production iOS JavaScript bundle. Windows and Linux can run these checks. Native compilation and Simulator require macOS.

### Launch on an iPhone simulator

Install Xcode with an iOS runtime, Ruby and Bundler. On the Mac, run

    npm run ios:setup
    npm start

Leave Metro running. In a second terminal at the repository root run

    npm run ios

Expect an empty surface without a React Native error overlay. For Xcode debugging open ios/GymPioneer.xcworkspace after setup. No paid developer account or production signing key is needed for simulator builds.

## Commands

| Command                                    | Purpose                                                            |
| ------------------------------------------ | ------------------------------------------------------------------ |
| npm run ios:setup                          | Install Ruby dependencies and CocoaPods on macOS                   |
| npm run ios:build                          | Compile an unsigned Debug simulator build without launching        |
| npm run build                              | Write the production JavaScript bundle to build/ios/index.jsbundle |
| npm test                                   | Run the root smoke test                                            |
| npm run test:watch / npm run test:coverage | Watch tests or collect coverage                                    |
| npm run lint / npm run lint:fix            | Inspect or fix lint issues                                         |
| npm run format / npm run format:check      | Write or check formatting                                          |
| npm run typecheck                          | Check TypeScript without emitting files                            |

## Project map

index.js registers src/App.tsx. The Xcode project lives in ios/. tests/ contains Jest checks. GitHub Actions validates changes and compiles the simulator target without publishing. See the [architecture](docs/ARCHITECTURE.md), [roadmap](docs/ROADMAP.md) and [decisions](docs/decisions/README.md).

## Contributing and licensing

Read the [contribution guide](CONTRIBUTING.md), [code of conduct](CODE_OF_CONDUCT.md) and [proposed governance](GOVERNANCE.md). Follow [SECURITY.md](SECURITY.md) for private reporting.

Project code uses [GNU AGPL version 3 only](LICENSE) (AGPL-3.0-only). Preserve the license and provide corresponding source when distributing covered binaries. See [third-party notices](THIRD_PARTY_NOTICES.md).
