# GymPioneer

A free, community-driven fitness app for iOS and Android in initial development. The app opens to an intentionally blank surface. No features, account, backend, analytics or hosted build service are required.

**New teammate?** Give [HANDOFF.md](HANDOFF.md) to your coding agent or follow the [development guide](docs/DEVELOPMENT.md).

## Start locally

Install Git, Node.js 24 LTS (24.15.0 or newer within 24.x) and npm. From the repository root run

    npm ci
    npm run check

Set up your [native toolchain](docs/DEVELOPMENT.md) first. Start Metro with `npm start`. In a second terminal run `npm run android` with an Android emulator open, or `npm run ios` on a Mac after installing pods.

## Development commands

| Command                                    | Purpose                                                                   |
| ------------------------------------------ | ------------------------------------------------------------------------- |
| npm run check                              | Format check, ESLint, strict TypeScript, Jest and both JavaScript bundles |
| npm run build                              | Generate production Metro bundles in build/android and build/ios          |
| npm test                                   | Run the blank-root smoke test                                             |
| npm run test:watch / npm run test:coverage | Watch changes or collect coverage                                         |
| npm run lint / npm run lint:fix            | Inspect or fix lint issues                                                |
| npm run format / npm run format:check      | Write or check formatting                                                 |
| npm run typecheck                          | Check TypeScript without emitting files                                   |

Native compilation requires the respective platform toolchain. This repository has no production signing or store deployment configured.

## Project map

React Native and React share TypeScript code in src/. Native startup lives in android/ and ios/. Metro and Babel process the entry point in index.js. tests/ contains Jest tests. .github/ holds collaboration templates and CI.

Read the [architecture](docs/ARCHITECTURE.md), [roadmap](docs/ROADMAP.md), [contribution guide](CONTRIBUTING.md), [code of conduct](CODE_OF_CONDUCT.md) and [proposed governance](GOVERNANCE.md). Follow [SECURITY.md](SECURITY.md) for private reporting.

## License

Project code is licensed under the [GNU Affero General Public License version 3 only](LICENSE) (AGPL-3.0-only). Keep the license and provide corresponding source when distributing covered binaries. Review [third-party notices](THIRD_PARTY_NOTICES.md) before redistribution.
