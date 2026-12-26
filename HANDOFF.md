find the local checkout or pull and build a local git repo on my machine in the documents file

# GymPioneer | Build an open-source iPhone app from Windows

**For each of the three founders:** Attach this whole file to your coding agent on your own computer. Use your own GitHub account. Copy this message to start.

> Follow HANDOFF.md on this computer. Install missing project tools, find or clone GymPioneer, safely pull the latest main, refresh dependencies and verify the iPhone preview workflow. Tell me what changed, where to go and what to do next. Then wait.

**For the coding agent:** Run the setup and update checklist now, including on repeat visits. The prompts after the recap are examples for later. Do not execute them. Focus on iOS only. Verify what this computer can run and report any missing prerequisites.

## What we're building together

GymPioneer is a free, community-driven fitness app for iPhone. We want people to inspect the source, contribute improvements and run their own builds. We plan to distribute through the Apple App Store. Android is deferred. Keep deferred/android/ intact and skip Android setup, features and build checks.

Picture someone between sets, holding a phone in one hand. They want to record what they did and get back to training. Later, they might want to understand how their training and food intake fit together. That context should guide future conversations about the app.

| Inspiration  | What we want to learn from                                          |
| ------------ | ------------------------------------------------------------------- |
| Hevy         | Recording a session in the gym and looking back at training history |
| Strong       | Entering sets, reps and weights with minimal interruption           |
| MyFitnessPal | Making daily nutrition information easier to understand             |

These references explain the vision. They don't establish a backlog or authorize any screens, integrations or features. Use original code and design. Don't copy branding, assets, proprietary datasets or interfaces. Don't assume the team wants subscriptions, accounts, social features, cloud sync or health integrations.

### Where the project stands

The repository uses Expo SDK 58, React Native and strict TypeScript. Expo Go loads the root component in src/App.tsx. It returns null on purpose. There are no screens, accounts, services or data yet. The app is at the foundation stage. Check today's checkout for newer work before describing it.

Expo Go runs our JavaScript inside an existing iPhone app. Windows can run the development server, tests and iOS export. A Mac is unnecessary for this workflow. A signed standalone app is a later milestone.

### What open source means for us

- Keep project code under the existing GNU AGPL-3.0-only license unless the required approvals and rights are secured. Keep LICENSE, attribution and third-party notices intact. Check new dependency licenses, including native SDKs.
- Keep source, build instructions and required public dependencies accessible. A contributor should be able to run a development build without the team's production credentials or a paid hosted build service.
- Apple's iOS build tools and the stores have their own terms. Separate those platform requirements from the license on our code. Before distribution, have the founders review store terms, signing, corresponding source and license compatibility. Don't assume store approval or silently change the license.
- Treat health, nutrition and workout records as private. Use synthetic data. Never put personal records, signing keys, certificates, provisioning profiles, passwords, access tokens or store credentials in Git, issues, screenshots or chat. Don't add analytics, advertising, tracking or unnecessary device permissions.

## First session | Set up this computer

### 0. Check this machine and install missing prerequisites

Run this on each teammate's own computer. Verify the operating system and actual local access before making changes. Keep a before-and-after record. You are authorized to install missing free development tools for this checkout on this machine. Never assume that setting up one computer configured the others.

| Required for iPhone preview                                    | Verify                                               | If missing or incompatible                                                                                     |
| -------------------------------------------------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Git                                                            | git --version                                        | Install [Git](https://git-scm.com/downloads) before cloning.                                                   |
| Node.js                                                        | node --version                                       | Use Node 24.15.0 or later within 24.x for this version of the project. Verify against package.json after sync. |
| npm and npx                                                    | npm --version and npx --version                      | Use the versions bundled with [Node 24](https://nodejs.org/en/download), tested with npm 11.                   |
| Expo CLI, React Native, TypeScript, Metro, Jest and lint tools | npm ls --depth=0 and npx expo --version after step 4 | Install locally from package-lock.json with npm ci. Avoid global expo-cli.                                     |
| Expo Go on the iPhone                                          | Check the device or ask for confirmation             | Use the [App Store](https://apps.apple.com/app/expo-go/id982107779) on the phone. See step 5.                  |

**Install, then verify.** Use the existing version manager or a trusted package manager on the detected OS. Check for an installed tool missing from PATH before reinstalling. Reuse a compatible installation. Preserve versions used by other projects. Prefer a per-user or per-project installation. Never bypass administrator controls, accept terms for someone else or change execution policies. If permission is required, explain the specific installer and let the user approve it. Continue independent checks.

- **Windows:** For missing Git, use `winget install --id Git.Git --exact` if WinGet is present. For Node use an existing version manager to select 24.x or the official signed Node 24 installer matching the CPU. Avoid unversioned latest packages that might install another major. Reopen the terminal or refresh PATH. Use npm.cmd and npx.cmd if PowerShell blocks scripts.
- **macOS:** Use the existing package manager or official installers. With Homebrew available, install only missing packages with brew install git or brew install node@24. Follow the package's PATH instructions for the current shell.
- **Linux:** Use the distribution's package manager for Git. For Node use a compatible distribution package or the official Node 24 build for this architecture. If nvm is already present, nvm install 24 followed by nvm use 24 selects that line.
- Rerun all four version checks. If blocked, state the exact missing tool, attempted fix and next action. Never ask users to paste passwords or tokens.

**Which iOS tools belong here?** The default task is Expo Go on a physical iPhone. Windows, macOS and Linux can run Metro, automated checks and the iOS export. Skip Android Studio, Java, Ruby, CocoaPods and Xcode for that workflow. No editor, GitHub CLI, cloud build subscription or paid Apple membership is required.

For an explicitly requested **Mac simulator** setup, check Xcode, its command line tools and an installed iOS runtime with xcodebuild -version and xcrun simctl list devices available. Use Apple's [Xcode](https://developer.apple.com/xcode/) and its platform settings to install missing components with the user's approval. Run npm run ios after step 4. A standalone native binary is a separate task. Local native compilation requires a compatible Mac, the native build toolchain and CocoaPods. Distribution requires signing. Do not generate native projects, start cloud builds or request signing credentials during onboarding.

### 1. Find the right folder before downloading anything

1. Check whether you can actually access the user's computer. A cloud workspace is a separate machine. If you only have remote access, explain that limitation and give the user a short prompt to resume in a local desktop agent. Never describe a cloud path as their local checkout.
2. Resolve the user's real Documents folder. On Windows, PowerShell can use `[Environment]::GetFolderPath('MyDocuments')` to account for OneDrive or redirection. On macOS use `~/Documents`. On Linux check `xdg-user-dir DOCUMENTS` when available and confirm the result. Never hard-code a teammate's username or drive.
3. Check the current workspace and likely project folders under Documents, including Documents/Codex. Look for an existing Git checkout, including nested directories. Skip dependencies, build outputs and archived copies. A folder named GymPioneer alone isn't proof.
4. For each likely checkout, check the Git root, branch, working changes and remote repository. Use `git rev-parse --show-toplevel`, `git status --short --branch`, `git branch -vv` and `git remote get-url origin`. Check upstream too if present. Redact embedded credentials before showing URLs. HTTPS and SSH can identify the same project.
5. Reuse a verified checkout. If multiple copies contain work, identify their paths, branches and changes, then ask which one to use. If the only copy is outside Documents, preserve it and ask before moving or duplicating it. Never overwrite a nonempty folder, turn a ZIP extraction into a second unrelated repository, or run `git init` inside a checkout.
6. If no checkout exists, open the actual Documents folder and run the following in an unused destination.

```sh
git clone https://github.com/GymPioneer/GymPioneer.git GymPioneer
cd GymPioneer
```

Record the absolute path returned by `git rev-parse --show-toplevel`. Use this folder for the rest of the session. Use the tracked HANDOFF.md in the repository as the shared reference.

### 2. Verify the person, the repository and the connection separately

Each friend needs their own identity. Never reuse another person's account, credentials or Git author details. Check Git, Node.js and npm versions. Install missing prerequisites as described in step 0. Don't silently change the machine's global configuration.

```sh
git --version
node --version
npm --version
git config --get user.name
git config --get user.email
git remote
git branch -vv
```

- **Commit identity** determines the author shown in Git history. Check that the effective name and email belong to this user. If missing or wrong, ask which name and verified GitHub email or GitHub-provided no-reply address to use. Set them for this repository only with `git config --local user.name "YOUR NAME"` and `git config --local user.email "YOUR EMAIL"` after getting the real values. Never save the literal examples. Avoid repeating private email addresses in the recap.
- **Repository connection** tells us where the code came from. For a direct checkout, origin should point to GymPioneer/GymPioneer. For an intentional fork, origin is the user's fork and upstream is GymPioneer/GymPioneer. Preserve existing remotes. If one is missing, verify the checkout and intended arrangement before adding it. Ask before replacing a different destination.
- **Read access** means the shared repository responds. For a direct checkout, run `git ls-remote origin refs/heads/main` and `git fetch origin main`. For a fork, substitute upstream. Record the fetched main commit. If fetch fails, distinguish a network problem from an authentication or permissions problem.
- **GitHub sign-in** identifies the account used for a particular connection. If GitHub CLI is already available, use `gh auth status` and `gh api user --jq .login`. Never print tokens. Otherwise use available authenticated GitHub tools or the user's normal credential manager. Let the user complete any browser sign-in privately. GitHub CLI is optional.
- **Write access** is separate. If available, use `gh repo view GymPioneer/GymPioneer --json viewerPermission --jq .viewerPermission` or the equivalent authenticated repository permission check. WRITE, MAINTAIN or ADMIN indicates repository-level write permission for that account. Branch rules and Git credentials may still restrict a push. Reading a public repo proves neither sign-in nor write access. If you can't verify permission, report “unverified”. Never create a test commit, branch on GitHub or push just to prove access.

If access is missing, check for a pending invitation to the correct account. Explain whether a maintainer needs to invite this friend or whether they can use a fork. Don't create a fork or change permissions during setup. Continue with local checks when possible.

### 3. Bring the local copy up to date safely

Run this on every visit. Record git rev-parse HEAD before updating. Fetch the verified shared remote first. On a clean direct checkout of main, execute the following from the project root. For a fork replace origin with the verified upstream remote.

```sh
git status --short --branch
git fetch origin main
git rev-list --left-right --count HEAD...FETCH_HEAD
```

The counts show local-only commits first and remote-only commits second. If the first is zero and there are no local changes or operations in progress, run `git pull --ff-only origin main`. Verify git rev-parse HEAD matches git rev-parse FETCH_HEAD. Report both the old and new short commit IDs. When they differ, summarize the incoming changes from the old commit to HEAD. If they match, say already current. Never reset, force or merge unrelated changes just to match main. Follow the exceptions below.

Read the checkout's instructions, including any applicable AGENTS.md, README.md, CONTRIBUTING.md, SECURITY.md and docs/DEVELOPMENT.md. Inspect changes before switching branches or installing packages.

| What you find                                                | What to do                                                                                                                          |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| Fresh clone                                                  | Confirm main tracks the intended remote and compare HEAD with the fetched main commit.                                              |
| Clean local main behind shared main                          | For a direct clone run `git pull --ff-only origin main`. For a fork use the verified upstream remote. Confirm the resulting commit. |
| Uncommitted edits or untracked work                          | Preserve the files. Explain what belongs to the user. Don't stash, discard, stage or commit it automatically.                       |
| A teammate's existing task branch                            | Stay on it. Report how it relates to shared main. Don't pull main into the task branch during onboarding.                           |
| Local commits ahead, diverged history or an unfinished merge | Describe the situation and ask before reconciling. Don't force-push, hard-reset, delete branches or rewrite history.                |

If local work prevents a safe update, report exactly which revision you tested. Never describe an older checkout as current. Don't disturb a running development server or replace a customized dependency installation without checking first.

### 4. Refresh and test the checkout on this computer

Read README.md and docs/DEVELOPMENT.md. Confirm package.json, app.json, index.js and src/App.tsx exist. Expo manages the native runtime. Do not create an ios/ folder or run prebuild, CocoaPods, EAS Build or Xcode setup. Leave deferred/android/ alone.

Use Node.js 24 LTS (24.15 or newer within 24.x) and npm. Inspect the scripts before running the checklist below. On Windows use npm.cmd or npx.cmd if PowerShell blocks scripts. Preserve the lockfile and report failed steps. The checks cover formatting, lint, strict types, Jest and an Expo iOS export. An export alone cannot verify a phone launch.

After syncing, review the current package.json, setup guide and tracked instructions. If earlier requirements changed, use the checked-out project versions. Run from the repository root after inspecting the install scripts. npm ci replaces node_modules. If a server is active, coordinate a restart before replacing its dependencies.

```sh
npm ci
npm ls --depth=0
npx expo --version
npx expo install --check
npm run check
```

Run the install and checks once per setup. If npm ci fails, stop dependent commands and diagnose the first error. Do not install arbitrary packages through npx, upgrade the SDK or run npm audit fix --force. For a routine refresh on an unchanged checkout, reuse an already verified dependency tree when npm ls and Expo compatibility checks pass. Report install versus reuse. Confirm the iOS export exists in dist/ and explain that it is not a signed IPA.

### 5. Pair this PC with this teammate's iPhone

1. Explain that each teammate uses their own GitHub account for source code and their own Expo account for iPhone previews. These accounts are independent. Never ask for passwords or one-time codes in chat.
2. Ask the user to install or update [Expo Go](https://apps.apple.com/app/expo-go/id982107779) on the iPhone and connect it to the same trusted Wi-Fi as the PC. No paid Apple developer membership is required.
3. Check the current Expo CLI identity with npx expo whoami. If necessary, have the user run npx expo login privately in their terminal. Sign in to Expo Go on the iPhone with that same Expo account. Never switch accounts without asking.
4. Start npm start in a visible terminal at the repository root. Leave it open. If you cannot show the QR code, give the user the exact folder and command to run locally. Avoid duplicate servers. Use the LAN address, not localhost, for the phone.
5. Have the user scan the terminal QR code with the iPhone Camera, open Expo Go and allow local network access. Keep the QR code private. Do not disable firewall protection or expose the project over a tunnel without permission.

### 6. Verify what actually works

Check Metro for an iOS bundle request and errors. Ask whether the user sees the blank screen after loading, with no error overlay. Do not add a demo message to prove it. If you cannot see the phone and the user hasn't confirmed the result, say "iPhone launch unverified" in the recap. If the phone is unavailable, finish the remaining checks anyway.

Use [troubleshooting](docs/DEVELOPMENT.md) for Wi-Fi, firewall, account or SDK mismatch issues. Explain Fast Refresh, how to restart with npm start and how to stop with Ctrl+C. Check git status again and preserve all existing work. Report any generated files.

### 7. Keep onboarding separate from a release

Local setup never includes publishing. Do not register bundle IDs, select permanent package names, create store accounts, pay fees, generate production signing keys, upload a build, start TestFlight testing, or publish anything. Those decisions need separate authorization.

Before a future release, the founders should agree on who controls the store accounts, who can sign releases, how access is recovered, how privacy disclosures are verified and how users obtain the matching source. Check [Apple Developer membership](https://developer.apple.com/programs/whats-included/) at that time. A free app can still have distribution costs.

For future implementation, review docs/ARCHITECTURE.md, docs/decisions/, GOVERNANCE.md, SECURITY.md, LICENSE and THIRD_PARTY_NOTICES.md. Check Expo Go compatibility before adding any native module. Keep changes small, preserve accessibility and check native dependencies for iOS. Don't request camera, location, notification or health permissions without an approved use case.

## Required reply after every setup or update

Give the user a short, friendly recap using actual findings. Fill every line. Use “not checked” or “blocked” with the reason when needed.

> **Readiness** — Report separately whether code editing, automated checks, Expo Go testing and phone launch are ready, blocked or unverified. Name this computer by OS only.
>
> **Tools** — List the versions found, what you installed or repaired and any permissions still needed. Separate optional Mac tools from missing requirements.
>
> **Sync** — Report whether you cloned, pulled, were already current or preserved local work. Include previous and current commit IDs and a short summary of incoming changes.
>
> **Where to go** — Give a clickable local project folder, a quoted cd command for that exact path, the [shared repo](https://github.com/GymPioneer/GymPioneer), and the next command. Explain how to open src/App.tsx in the user's editor, find the QR code, scan it and stop Metro. If sign-in is missing, lead with npx expo login. If ready, lead with npm start. Never give another teammate's local path.
>
> **What we're building** — Explain GymPioneer in two sentences, separating our long-term idea from what runs today.
>
> **Your local copy** — Full absolute folder path, whether it was found or cloned, and the command to reopen it with the path quoted.
>
> **Shared GitHub repo** — https://github.com/GymPioneer/GymPioneer and the actual fetch and push destinations, including any fork.
>
> **Connection** — Read access, signed-in GitHub username if verified, local author identity status and write permission. Say what was verified separately.
>
> **Your branch** — Current branch, short commit, whether it matches shared main, and any existing local changes.
>
> **Project status** — Expo SDK and React Native versions, shared checks and iOS export result.
>
> **iPhone** — Expo sign-in status, Metro status, QR scan and confirmed or unverified iPhone launch. Include restart steps.
>
> **Your next decision** — Explain the smallest step still needed to test on this iPhone.
>
> **What I changed** — Summarize local setup actions, anything still blocked and the smallest next step to resolve it. State whether anything changed on GitHub.
>
> **What you can say next** — Give copyable prompts for starting a task, saving a commit, pushing a branch, opening a pull request and updating from main. Use the user's real branch and remote where known.
>
> **I'm ready and waiting for your next instruction.**

**Stop after the recap.** Do not pick a task, design the app, implement a feature, create a work branch, commit, push, open a pull request or merge during setup. If absolutely necessary, pause for a missing decision or sign-in, then finish the remaining setup when the user responds.

---

## Teammate cheat sheet | Use after setup

You can talk to your agent in ordinary language. Copy one prompt at a time. Replace words in square brackets with what you want. If you're unsure, start with “Show me what changed and explain it without changing anything.”

### The five things worth remembering

| Term                | In everyday language                                                               |
| ------------------- | ---------------------------------------------------------------------------------- |
| Clone               | Download the project and its history to your computer once.                        |
| Branch              | A named place to work on one task without changing everyone's main version.        |
| Commit              | Save a named checkpoint on your computer. Your friends can't see it on GitHub yet. |
| Push                | Upload your commits to a branch on GitHub. That alone doesn't put them into main.  |
| Pull request, or PR | Ask the team to review a branch. Merging an approved PR combines it with main.     |

**Pull** brings remote changes to your computer. **Pull request** asks the team to bring your changes into the shared project. The similar names confuse almost everyone at first.

### Try the app together

> Check my setup against docs/DEVELOPMENT.md. Show me the commands for my computer. Start Expo Go mode on my PC and help me scan the QR code on my iPhone. Confirm that the blank surface is intentional, check for runtime errors and explain how to stop it. Don't add a welcome screen.

**Ask a teammate to verify an iPhone preview**

> Write me a message I can send to a friend asking them to test [branch] at [commit] in Expo Go on an iPhone. Include the exact setup commands from our repo, expected behavior and what to report back. Don't send it for me.

### A normal day working together

**1. Find my project and get caught up**

> Find my GymPioneer checkout, show me the folder and current branch, and check for unsaved work. Fetch the newest shared main. If my checkout is clean and it's safe, update local main by fast-forward only. Tell me what changed since last time. Don't overwrite anything.

**2. Start one task**

> I want to work on [describe one change]. Check for overlapping work or open PRs first. Start a new, clearly named branch from the latest shared main. Explain your plan in plain English and wait before coding.

**3. Make the change and let me try it**

> Implement the agreed change only. Follow our project conventions and update relevant tests or docs. Run the checks and show me how to try it in Expo Go on an iPhone. Tell me what you actually tested. Don't commit or push yet.

**4. Review what changed**

> Show me which files changed, what each change does, what you tested and anything risky. Separate our task from any edits that were already on my machine. Don't modify anything.

**5. Save my work locally**

> Check that I'm on my task branch. Stage only the changes for [task], review the staged diff for secrets or unrelated edits, run the checks defined for this app and create one clear Conventional Commit if the checks pass. Give me the commit ID. Don't push yet.

**6. Share my branch with my friends**

> Push my current task branch to my verified GitHub remote and set its tracking branch if needed. Don't push to main or force-push. Verify the remote commit matches my local one and give me the branch link.

**7. Ask for a review**

> Open a pull request from my pushed branch into GymPioneer/GymPioneer main. Check for an existing PR first. Use our template, explain why the change matters and list the tests actually run. Include iOS results, Expo Go and iOS versions, and anything still untested. Give me the PR link and wait for review. Don't merge.

**8. Respond to feedback**

> Read the feedback on PR [number or link]. Summarize what the reviewer wants and flag anything unclear. Make the agreed fixes on the same branch, rerun the checks, commit and push to update that PR. Don't open a second PR or merge.

**9. Review a friend's work**

> Review [PR link] without changing the code. Explain what it does, check for bugs or missing tests, and tell me how to try it locally without touching my current work. Draft review comments for me. Don't submit a review or approve it yet.

**10. Merge when the team agrees**

> Check PR [number] for an independent approval, passing required checks, unresolved comments and conflicts. If everything is ready and I have permission, merge it into main using the repository's allowed method. Verify the result and send me the link. If something blocks it, explain what needs to happen. Don't bypass protections.

**11. Get everyone's merged work**

> My PR has merged. Check for local changes first, switch to main if safe, fetch and fast-forward to the shared version. Refresh dependencies if the lockfile changed, run the checks and tell me whether I'm up to date. Leave my old branch alone.

### When something goes wrong

- **“I edited main by accident.”** — “Inspect my changes and commits. Help me move my work onto a new branch without losing anything. Explain the recovery plan before changing history.”
- **“My friend and I edited the same file.”** — “Show me both versions of the conflict in plain English. Explain what each person was trying to do and how we can keep both changes. Wait for my choice before resolving it.”
- **“GitHub says permission denied.”** — “Check which account and remote I'm using. Tell me whether I need to sign in, accept an invitation, use a fork or ask for access. Don't print any credentials.”
- **“I want to undo something.”** — “Show me whether this change is uncommitted, committed locally, pushed or merged. Explain the safest way to undo only my change without losing anyone else's work. Wait before acting.”
- **“I'm done for today.”** — “Tell me what is saved locally, what is on GitHub, what still needs review and where to resume. Give me a short prompt to paste into my next session.”

### How the three of us stay coordinated

Agree on who owns a task before starting it. Keep one task per branch. Tell the others when a change affects shared routing, dependencies or project structure. Push work you want others to see and send the PR link when it's ready. A commit sitting only on your computer is invisible to your teammates.

The proposed workflow is one independent maintainer approval and passing CI before merging. Check current team decisions and actual GitHub settings. If there's no agreement yet, ask the other two founders before changing shared rules. Keep private information and credentials out of team messages.
