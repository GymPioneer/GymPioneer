# Local development

Install [Git](https://git-scm.com/downloads) and [Node.js 24 LTS](https://nodejs.org/en/download) including npm. Use 24.15.0 or a newer 24.x patch or minor. The lockfile was generated with npm 11.

- Windows — use Git for Windows and the Node installer. Reopen PowerShell or Command Prompt after installation. If script policy blocks npm, use `npm.cmd`.
- macOS — install Git via Command Line Tools or the Git installer and Node via the macOS package. Open Terminal.
- Linux — use your distribution's Git package and an appropriate Node 24 build for your architecture. Check the version before using distribution packages.

Check `git --version`, `node --version` and `npm --version`. In an existing checkout skip the first two commands. For contributions clone [your fork](../CONTRIBUTING.md) instead. A clone only includes work already pushed to that remote.

```sh
git clone https://github.com/GymPioneer/GymPioneer.git
cd GymPioneer
npm ci
npm run dev
```

Open the printed address. An empty page at / is expected. Try /missing to check routing. Stop with Ctrl+C. No configuration or accounts are required. Values exposed through Vite are visible in the browser.

Run `npm run check` before review. Use `npm run preview` after a successful build. A future static host must serve index.html for unmatched application URLs so browser routing works on reload. Preview is for local inspection.

## Troubleshooting

- Missing packages or native binaries — check your Node version and run `npm ci` on the target OS. Avoid copying node_modules between platforms.
- Lockfile mismatch — pull the matching package files. For intentional dependency edits, run `npm install` and review both files.
- Port busy — use the URL printed by Vite or pass `npm run dev -- --port 5180`.
- Formatting failures — run `npm run format` and check the diff. Use LF endings. Match import filename case exactly for Linux CI.
- Unexpected blank screen — inspect the browser console and terminal, then run `npm test` and `npm run typecheck`.

## Recommended GitHub setup

These are manual recommendations. Verify them in repository settings after the workflow is available.

1. Protect main with a branch ruleset. Require pull requests, at least one independent approval and the passing validate job. Block force pushes and restrict deletion and bypass rights.
2. Enable Actions with read-only defaults. Enable Discussions, vulnerability alerts, Dependabot security and version updates, and private vulnerability reporting where available.
3. Confirm a private reporting route works, fill both reporting contacts and assign approved reviewers in CODEOWNERS. Review access with all founders.
