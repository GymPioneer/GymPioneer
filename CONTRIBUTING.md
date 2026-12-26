# Contributing

Read the [code of conduct](CODE_OF_CONDUCT.md). Search existing issues before opening a bug report or feature request. For bugs, include reproducible steps, environment and expected versus actual results. For proposals, explain the problem and alternatives before starting substantial work. Use [private disclosure](SECURITY.md) for security issues.

## First pull request

1. Select **Fork** on GitHub and create a copy under your account. Copy its HTTPS URL from **Code**. Replace YOUR-ACCOUNT below.
2. With [development tools](docs/DEVELOPMENT.md) installed, run

   ```sh
   git clone https://github.com/YOUR-ACCOUNT/GymPioneer.git
   cd GymPioneer
   npm ci
   git switch -c docs/clarify-setup
   ```

3. Choose a descriptive branch name for your change. Keep the diff focused. Update relevant tests and documentation. Explain any new dependency and review its license.
4. Run `npm run format`, `npm run lint`, `npm test` and `npm run check`. Review `git status` and `git diff`. Stage only intended files.
5. Use [Conventional Commits](https://www.conventionalcommits.org/) where possible. For example, for a setup correction run

   ```sh
   git add docs/DEVELOPMENT.md
   git commit -m "docs: clarify setup requirements"
   git push -u origin HEAD
   ```

6. Open a pull request from your fork to upstream `main`. Complete the template, link the issue and include validation results. Respond to review comments by pushing updates to the same branch. The proposed review policy requires passing CI and an independent maintainer approval.

Only submit material you can license under [AGPL-3.0-only](LICENSE). You retain your rights and agree to distribute contributions under those terms. Identify separately licensed third-party material and preserve its notices.

## Mobile verification

Report the commit, iPhone or simulator, iOS version and launch result. Use Expo Go on iPhone. If a device is unavailable, report the shared checks and ask a teammate to scan the QR code from their own checkout. Android work is paused. See [first session](HANDOFF.md) for Git prompts.
