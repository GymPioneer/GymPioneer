# Local development

Install [Git](https://git-scm.com/downloads) and [Node 24 LTS](https://nodejs.org/en/download) (24.15.0 or newer within 24.x) with npm 11. Use PowerShell or Command Prompt on Windows, Terminal on macOS or a Linux shell. Use npm.cmd if Windows blocks npm.ps1.

Skip the first two commands if already cloned. External contributors should clone [their fork](../CONTRIBUTING.md).

    git clone https://github.com/GymPioneer/GymPioneer.git
    cd GymPioneer
    npm ci
    npm run check

## Test on an iPhone from Windows, macOS or Linux

The initial checks work without an Expo account. For a physical iPhone, [Expo requires matching sign-ins](https://docs.expo.dev/get-started/start-developing/). Each developer uses a separate personal account. Sign in privately on the PC with npx expo login and verify it with npx expo whoami. Install the current Expo Go on the iPhone and sign in there too.

Connect both devices to one trusted local network. Start npm start and scan the QR code using the iPhone Camera. Choose Expo Go and allow local network access. Watch Metro finish bundling. An empty screen is expected once loading completes. Edit src/App.tsx when ready to work. Fast Refresh normally applies saved edits automatically. Keep the PC awake. Stop with Ctrl+C.

On future days, sync your branch, run npm ci if dependencies changed and use npm start. On PowerShell use npm.cmd start if script execution is blocked. No Xcode, signing key, Android SDK, hosted build or paid Apple account is needed.

## Troubleshooting

- QR code not visible — run npm start interactively in your own terminal. Use the Camera app on iPhone. Avoid sharing the QR or development URL publicly.
- Account error — compare npx expo whoami with the profile in Expo Go. GitHub credentials are separate.
- Connection timeout — check local network access for Expo Go and use a trusted network without guest isolation. Allow Node.js through Windows Firewall on private networks only. Keep the firewall enabled.
- Version mismatch — update Expo Go, run npx expo install --check and check [Expo Go compatibility](https://expo.dev/go). Coordinate dependency upgrades with the team.
- Stale JavaScript — stop the old server and run npm start -- --clear. Check the terminal and Expo Go for errors.
- New native library — verify that Expo Go includes its native code before adding it. Otherwise discuss a development build first. Never use production credentials during setup.

## Dependency maintenance

The npm overrides select patched versions of glob, minimatch and parse5 for transitive tooling. Recheck them during SDK and Jest updates. Remove each override when the upstream packages resolve to patched versions on their own. Verify with npm ci, npm ls --all, npm audit, npx expo install --check and npm run check.

## Recommended GitHub setup

These are manual recommendations. Verify them in repository settings after the workflow is available.

1. Protect main with a branch ruleset. Require pull requests, at least one independent approval and a passing validate job. Block force pushes and restrict deletion and bypass rights.
2. Enable Actions with read-only defaults. Enable Discussions, vulnerability alerts, Dependabot security and version updates, and private vulnerability reporting where available.
3. Confirm a private reporting route works, fill both reporting contacts and assign approved reviewers in CODEOWNERS. Review access with all founders.
