find the local checkout or pull and build a local git repo on my machine in the documents file

# GymPioneer | Open-source mobile app for iPhone and Android

**For each of the three founders:** Attach this whole file to your coding agent on your own computer. Use your own GitHub account. Copy this message to start.

> Follow HANDOFF.md for my first session. Find or clone GymPioneer, check my GitHub connection and tell me what I can build and test on this computer. Explain everything in plain English. Finish with my setup recap and wait for me.

**For the coding agent:** Perform the first-session instructions now. The prompts after the recap are examples for later. Do not execute them. Build an existing mobile target where possible. If one hasn't been created yet, the correct outcome is a verified checkout and a clear explanation of what is missing. Do not start a migration or invent a successful build.

## What we're building together

GymPioneer is a free, community-driven fitness app for **iPhone (iOS)** and **Android phones**. We intend to distribute it through Apple's App Store and Google Play. Our goal is for people to be able to inspect the source, contribute improvements and run their own builds. The phone app is the product. A website is outside the current scope.

Picture someone between sets, holding a phone in one hand. They want to record what they did and get back to training. Later, they might want to understand how their training and food intake fit together. That context should guide future conversations about the app.

| Inspiration  | What we want to learn from                                          |
| ------------ | ------------------------------------------------------------------- |
| Hevy         | Recording a session in the gym and looking back at training history |
| Strong       | Entering sets, reps and weights with minimal interruption           |
| MyFitnessPal | Making daily nutrition information easier to understand             |

These references explain the vision. They don't establish a backlog or authorize any screens, integrations or features. Use original code and design. Don't copy branding, assets, proprietary datasets or interfaces. Don't assume the team wants subscriptions, accounts, social features, cloud sync or health integrations.

### Where the project stands

The repository uses React Native and strict TypeScript. Both the Android project and the iOS project load the same component in src/App.tsx. It returns null on purpose. There are no screens, accounts, services or data yet. The app is at the foundation stage. Check today's checkout for newer work before describing it.

Metro bundles JavaScript for each platform. Android uses Gradle and iOS uses Xcode and CocoaPods. A successful bundle is only one step toward a working phone build. No paid hosted build service is required.

### What open source means for us

- Keep project code under the existing GNU AGPL-3.0-only license unless the required approvals and rights are secured. Keep LICENSE, attribution and third-party notices intact. Check new dependency licenses, including native SDKs.
- Keep source, build instructions and required public dependencies accessible. A contributor should be able to run a development build without the team's production credentials or a paid hosted build service.
- Apple's iOS build tools and the stores have their own terms. Separate those platform requirements from the license on our code. Before distribution, have the founders review store terms, signing, corresponding source and license compatibility. Don't assume store approval or silently change the license.
- Treat health, nutrition and workout records as private. Use synthetic data. Never put personal records, signing keys, certificates, provisioning profiles, passwords, access tokens or store credentials in Git, issues, screenshots or chat. Don't add analytics, advertising, tracking or unnecessary device permissions.

## First session | Set up this computer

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

Each friend needs their own identity. Never reuse another person's account, credentials or Git author details. Check Git, Node.js and npm versions. If tools are missing, explain what needs installing and use the user's preferred installation method. Don't silently change the machine's global configuration.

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

Read the checkout's instructions, including any applicable AGENTS.md, README.md, CONTRIBUTING.md, SECURITY.md and docs/DEVELOPMENT.md. Inspect changes before switching branches or installing packages.

| What you find                                                | What to do                                                                                                                          |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| Fresh clone                                                  | Confirm main tracks the intended remote and compare HEAD with the fetched main commit.                                              |
| Clean local main behind shared main                          | For a direct clone run `git pull --ff-only origin main`. For a fork use the verified upstream remote. Confirm the resulting commit. |
| Uncommitted edits or untracked work                          | Preserve the files. Explain what belongs to the user. Don't stash, discard, stage or commit it automatically.                       |
| A teammate's existing task branch                            | Stay on it. Report how it relates to shared main. Don't pull main into the task branch during onboarding.                           |
| Local commits ahead, diverged history or an unfinished merge | Describe the situation and ask before reconciling. Don't force-push, hard-reset, delete branches or rewrite history.                |

If local work prevents a safe update, report exactly which revision you tested. Never describe an older checkout as current. Don't disturb a running development server or replace a customized dependency installation without checking first.

### 4. Install and verify the mobile checkout

From the folder containing package.json, app.json, android/ and ios/, read README.md and docs/DEVELOPMENT.md. If these are missing, check whether the user is on an old branch or in the wrong directory. Don't overwrite work or generate another project.

Use Node.js 24 LTS (24.15 or newer within 24.x) with npm. Check scripts first. Run npm ci and then npm run check from the root. On Windows use npm.cmd if PowerShell blocks npm.ps1. The clean install replaces node_modules. The checks cover formatting, lint, strict types, Jest and two production JavaScript bundles. They do not install the app on a phone.

In one terminal, npm start runs Metro. In another, npm run android targets a running Android emulator or authorized device. For iOS on a compatible Mac, run bundle install from the root, cd ios, bundle exec pod install, then cd .. and npm run ios. See the development guide for prerequisites. Run only the commands appropriate to this machine after checking the next section.

### 5. Check this teammate's mobile development options

Identify the operating system, CPU architecture, installed tools and available test devices. Explain the practical options for this person. Never assume all three friends own Macs, Android phones or iPhones. Don't install a large SDK or emulator, accept license agreements, change global settings or enroll in a developer program without asking first.

| Computer | Android development                                                          | Local iOS development                                                                                  |
| -------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Windows  | Compatible Android SDK and JDK, with an emulator or authorized Android phone | Shared code and platform-independent checks. Use a compatible Mac for native iOS builds and Simulator. |
| macOS    | Compatible Android SDK and JDK, with an emulator or authorized Android phone | Compatible Xcode and iOS Simulator. A physical iPhone also needs appropriate signing and trust.        |
| Linux    | Compatible Android SDK and JDK, with an emulator or authorized Android phone | Shared code and platform-independent checks. Use a compatible Mac for native iOS builds and Simulator. |

**Android checks.** For an Android target, inspect the Gradle wrapper, required Java version and SDK levels. Check installed tools with java -version and adb version where relevant. Check whether an authorized device or Android Virtual Device is available. Don't expose device serial numbers in the recap. Ask before enabling debugging or installing anything on a physical phone.

**iOS checks.** On a Mac, check xcodebuild -version and xcrun simctl list devices available. Check project-specific tooling such as CocoaPods only when the project requires it. Prefer a simulator for initial verification. On Windows or Linux, say that native iOS validation needs a Mac. Continue useful work on Android or shared code. Don't claim that a missing Mac is an app failure.

**Team workflow.** If only one founder has a Mac, the others can push a task branch and ask that teammate to test the same commit on iOS. Record the commit, device or simulator, OS version, steps and result in the PR. Leave untested platforms clearly marked.

Reference guides when relevant: [React Native environment setup](https://reactnative.dev/docs/set-up-your-environment), [Android Studio](https://developer.android.com/studio/install) and [Xcode](https://developer.apple.com/xcode/). Match instructions to the repository's selected version.

### 6. Build and test existing mobile targets only

1. Review the installation result from step 4. Don't regenerate a lockfile, upgrade dependencies or run automatic fixes to make a check pass.
2. Review the check results from step 4. State which checks ran, failed or were skipped. Don't edit tracked files to fix unrelated issues.
3. Use the actual documented debug build command for each supported platform on this machine. Record the working directory and exact successful command so the user can repeat it. Don't guess that npm run android or npm run ios exists.
4. If a compatible simulator or emulator is available, launch the development app and check the expected initial screen and runtime errors. Use a physical phone only with the owner's permission. Don't uninstall an existing app or erase its data. A running JavaScript server, a successful compilation and a verified app launch are three different results.
5. Report how to relaunch the app and stop any processes you started. Check git status again. Identify generated or changed files without discarding the user's work. Keep local SDK paths, build output and secrets out of commits.
6. If a platform cannot run, give the smallest concrete next step. For example, “Android compiled, but I couldn't open it because no emulator or authorized phone was available.” Never mark an untested platform as passing.

### 7. Keep onboarding separate from a release

Local setup never includes publishing. Do not register bundle IDs, select permanent package names, create store accounts, pay fees, generate production signing keys, upload a build, start TestFlight or Google Play testing, or publish anything. Those decisions need separate authorization.

Before a future release, the founders should agree on who controls the store accounts, who can sign releases, how access is recovered, how privacy disclosures are verified and how users obtain the matching source. Check [Apple Developer membership](https://developer.apple.com/programs/whats-included/) and [Google Play registration](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en) at that time. A free app can still have distribution costs.

For future implementation, review docs/ARCHITECTURE.md, docs/decisions/, GOVERNANCE.md, SECURITY.md, LICENSE and THIRD_PARTY_NOTICES.md. Flag web-specific instructions that need updating later. Keep changes small, preserve accessibility and check native dependencies for both platforms. Don't request camera, location, notification or health permissions without an approved use case.

## Required first-session reply

Give the user a short, friendly recap using actual findings. Fill every line. Use “not checked” or “blocked” with the reason when needed.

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
> **Project status** — React Native version, shared check results and both bundle results.
>
> **Android** — Tooling, build result, emulator or phone launch result, and exact restart steps or blocker.
>
> **iPhone** — Tooling, build result, simulator or device launch result, and exact restart steps or blocker.
>
> **Your next decision** — Explain which phone target can be tested here and whether another teammate needs to verify the other platform. Don't begin that work.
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

> Check my setup against docs/DEVELOPMENT.md. Show me the commands for my computer. Start Metro and launch the app in an available simulator or emulator. Confirm that the blank surface is intentional, check for runtime errors and explain how to stop it. Don't add a welcome screen.

**Ask a teammate to verify the other platform**

> Write me a message I can send to a friend asking them to test [branch] at [commit] on [iOS or Android]. Include the exact setup commands from our repo, expected behavior and what to report back. Don't send it for me.

### A normal day working together

**1. Find my project and get caught up**

> Find my GymPioneer checkout, show me the folder and current branch, and check for unsaved work. Fetch the newest shared main. If my checkout is clean and it's safe, update local main by fast-forward only. Tell me what changed since last time. Don't overwrite anything.

**2. Start one task**

> I want to work on [describe one change]. Check for overlapping work or open PRs first. Start a new, clearly named branch from the latest shared main. Explain your plan in plain English and wait before coding.

**3. Make the change and let me try it**

> Implement the agreed change only. Follow our project conventions and update relevant tests or docs. Run the checks and show me how to try it on my phone or emulator. Tell me which platforms you actually tested. Don't commit or push yet.

**4. Review what changed**

> Show me which files changed, what each change does, what you tested and anything risky. Separate our task from any edits that were already on my machine. Don't modify anything.

**5. Save my work locally**

> Check that I'm on my task branch. Stage only the changes for [task], review the staged diff for secrets or unrelated edits, run the checks defined for this app and create one clear Conventional Commit if the checks pass. Give me the commit ID. Don't push yet.

**6. Share my branch with my friends**

> Push my current task branch to my verified GitHub remote and set its tracking branch if needed. Don't push to main or force-push. Verify the remote commit matches my local one and give me the branch link.

**7. Ask for a review**

> Open a pull request from my pushed branch into GymPioneer/GymPioneer main. Check for an existing PR first. Use our template, explain why the change matters and list the tests actually run. Include separate Android and iOS results, device or simulator details, and anything still untested. Give me the PR link and wait for review. Don't merge.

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
