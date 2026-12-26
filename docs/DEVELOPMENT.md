# Local development

Install [Git](https://git-scm.com/downloads) and [Node 24 LTS](https://nodejs.org/en/download) (24.15.0 or newer within 24.x) with npm 11. Use PowerShell or Command Prompt on Windows, Terminal on macOS or a Linux shell. Use npm.cmd if Windows blocks npm.ps1.

Skip the first two commands if already cloned. External contributors should clone [their fork](../CONTRIBUTING.md).

    git clone https://github.com/GymPioneer/GymPioneer.git
    cd GymPioneer
    npm ci
    npm run check

Shared checks and the iOS Metro bundle require no phone or environment file. Follow the [React Native setup guide](https://reactnative.dev/docs/set-up-your-environment) for native tools.

## iPhone development on macOS

Use Xcode 16.1 or newer with an iOS Simulator runtime and command line tools. The deployment target is iOS 15.1. Open Xcode to complete setup and install an iPhone runtime. Use a maintained Ruby and Bundler. Check xcodebuild -version, xcrun simctl list devices available, ruby -v and bundle -v.

After npm ci, run these commands at the repository root.

    npm run ios:setup
    npm run ios:build

The first installs the Gemfile dependencies locally and runs CocoaPods. Repeat after native dependency changes. Review and commit Gemfile.lock and ios/Podfile.lock after the first verified Mac setup. The second builds Debug for a generic simulator without signing. It does not launch a device.

Start Metro with npm start. In a second terminal run npm run ios. Alternatively open ios/GymPioneer.xcworkspace in Xcode, choose the GymPioneer scheme and an iPhone simulator, then press Run. No App Store credentials are needed for simulator work.

Windows and Linux contributors can run npm run check. Ask a Mac teammate to verify launch on the same commit. Android is deferred and no Android tools are needed.

## Troubleshooting

- Expect a blank screen. Check Metro and native logs for errors. Stop Metro with Ctrl+C. For stale transforms run npm start -- --reset-cache.
- If Xcode cannot find Node check ios/.xcode.env.local. Reinstall pods after native package changes.
- If npm ci fails check Node, npm and lockfile versions. Avoid copying node_modules across platforms.

## Recommended GitHub setup

These are manual recommendations. Verify them in repository settings after the workflow is available.

1. Protect main with a branch ruleset. Require pull requests, at least one independent approval and passing validate and iOS jobs. Block force pushes and restrict deletion and bypass rights.
2. Enable Actions with read-only defaults. Enable Discussions, vulnerability alerts, Dependabot security and version updates, and private vulnerability reporting where available.
3. Confirm a private reporting route works, fill both reporting contacts and assign approved reviewers in CODEOWNERS. Review access with all founders.
