# Local development

Install [Git](https://git-scm.com/downloads) and [Node 24 LTS](https://nodejs.org/en/download) (24.15.0 or newer within 24.x) with npm 11. Use PowerShell or Command Prompt on Windows, Terminal on macOS or a Linux shell. Use npm.cmd if Windows blocks npm.ps1.

Skip the first two commands if already cloned. External contributors should clone [their fork](../CONTRIBUTING.md).

    git clone https://github.com/GymPioneer/GymPioneer.git
    cd GymPioneer
    npm ci
    npm run check

Shared checks and Metro bundles require no phone or environment file. Follow the [React Native setup guide](https://reactnative.dev/docs/set-up-your-environment) for native tools.

## Android on Windows, macOS or Linux

Install JDK 17 and Android Studio. Set JAVA_HOME and ANDROID_HOME and put platform-tools on PATH. Use SDK Manager for SDK Platform 37.0 (platforms;android-37.0), Build Tools 37.0.0, NDK 28.2.13676358 and CMake 3.22.1. Start an emulator or authorize a test phone. Verify with adb devices.

Run npm start at the root and npm run android in a second terminal. For compilation alone change to android/ and run ./gradlew :app:assembleDebug on macOS or Linux or ./gradlew.bat :app:assembleDebug in PowerShell. Use the automatically generated local debug key. No release signing is configured.

## iOS on macOS

Install compatible Xcode, command line tools, an iOS simulator runtime, Ruby and Bundler. Open Xcode to complete setup. From the root run

    bundle config set --local path vendor/bundle
    bundle install
    cd ios
    bundle exec pod install
    cd ..

Start npm start at the root and npm run ios in a second terminal. Open ios/GymPioneer.xcworkspace in Xcode after installing pods. Review and commit Gemfile.lock and ios/Podfile.lock after the first verified Mac setup.

## Troubleshooting

- Expect a blank screen. Check Metro and native logs for errors. Stop Metro with Ctrl+C. For stale transforms run npm start -- --reset-cache.
- If Android cannot find its SDK check ANDROID_HOME or untracked android/local.properties. For Windows path length errors try a shorter checkout path.
- If Xcode cannot find Node check ios/.xcode.env.local. Reinstall pods after native package changes.
- If npm ci fails check Node, npm and lockfile versions. Avoid copying node_modules across platforms.

## Recommended GitHub setup

These are manual recommendations. Verify them in repository settings after the workflow is available.

1. Protect main with a branch ruleset. Require pull requests, at least one independent approval and passing validate, Android and iOS jobs. Block force pushes and restrict deletion and bypass rights.
2. Enable Actions with read-only defaults. Enable Discussions, vulnerability alerts, Dependabot security and version updates, and private vulnerability reporting where available.
3. Confirm a private reporting route works, fill both reporting contacts and assign approved reviewers in CODEOWNERS. Review access with all founders.
