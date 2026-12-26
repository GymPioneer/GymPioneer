# GymPioneer

GymPioneer is in initial development. The mission is to build a free, community-driven fitness application that anyone can inspect, modify and run without a paid service.

The current application renders an intentionally blank home page. Unknown paths show "Page not found". There are no product features, accounts, backend services or tracking.

## Run locally

Install Git and Node.js 24 LTS (24.15.0 or newer within 24.x) with npm. From the repository root run

```sh
npm ci
npm run dev
```

Open the local URL Vite prints. No environment file is required. See [development](docs/DEVELOPMENT.md) for platform setup and troubleshooting.

## Commands

| Command                                   | Purpose                                                            |
| ----------------------------------------- | ------------------------------------------------------------------ |
| `npm run dev`                             | Start Vite with live updates                                       |
| `npm run build`                           | Generate production assets in `dist/`                              |
| `npm run preview`                         | Serve the last build locally                                       |
| `npm run lint` / `npm run lint:fix`       | Check ESLint rules or apply safe fixes                             |
| `npm run format` / `npm run format:check` | Write or verify Prettier formatting                                |
| `npm run typecheck`                       | Check strict TypeScript without emitting files                     |
| `npm run test` / `npm run test:watch`     | Run the smoke test once or watch changes                           |
| `npm run test:coverage`                   | Generate a coverage report                                         |
| `npm run check`                           | Check formatting, lint, types, tests and production build in order |

## Project map

- `src/` contains React, TypeScript, React Router and Tailwind CSS. See [architecture](docs/ARCHITECTURE.md).
- `public/` holds static files copied unchanged by Vite.
- `tests/` uses Vitest, jsdom and React Testing Library.
- `.github/` contains GitHub Actions CI, Dependabot and contribution templates.
- `docs/` contains the [roadmap](docs/ROADMAP.md) and [decision records](docs/decisions/README.md).

## Participate

Read the [contribution guide](CONTRIBUTING.md), [code of conduct](CODE_OF_CONDUCT.md) and [proposed governance](GOVERNANCE.md). Report vulnerabilities privately using [SECURITY.md](SECURITY.md).

## License

Project code is licensed under the [GNU Affero General Public License version 3 only](LICENSE) (AGPL-3.0-only). When running a modified version over a network, offer interacting users access to its corresponding source as required by section 13. See [third-party notices](THIRD_PARTY_NOTICES.md) for separately licensed material.
