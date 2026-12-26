# Mobile architecture

iOS is the only active target. AppDelegate and SceneDelegate handle startup. The iOS host requests the GymPioneer component registered by index.js using app.json. Keep these names aligned. Metro resolves the entry point and Babel transforms TypeScript and JSX.

src/App.tsx returns null. This is intentional. No router, storage, remote service or state library is installed. The smoke test mounts the root with the React Native Jest preset. Native compilation and device launch are separate checks.

## Where changes belong

- Keep native configuration, signing boundaries and platform entry points under ios/. Leave android/ untouched until support resumes. Prefer shared TypeScript when behavior is identical.
- Start new work under src/features/ only when approved. Keep feature-specific presentation, hooks, types and logic together. Use PascalCase for components and camelCase for functions.
- Promote shared UI to components/ or layouts/, shared hooks to hooks/, reusable types to types/ and pure helpers to utils/ under src/. Reserve app/ for composition, lib/ for adapters, assets/ for resources and services/ for future typed service boundaries. Empty folders contain only .gitkeep.
- Keep privileged operations outside the client. No backend exists. Introduce any future service behind a small typed interface and handle errors at that boundary.
- Check native permissions, iOS compatibility, maintenance and licensing before adding dependencies. Commit the npm lockfile. Record consequential decisions in [ADRs](decisions/README.md).
