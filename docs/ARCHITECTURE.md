# Mobile architecture

Expo SDK 58 runs the iPhone app in Expo Go. index.js uses registerRootComponent to load src/App.tsx. Expo supplies Metro and Babel defaults. app.json declares iOS as the only active platform.

src/App.tsx manages the five tabs and workout screens. src/model.ts defines routines and completed sessions. Expo SQLite stores a local snapshot after each change. The bundled exercise catalog works offline. The iOS Jest tests cover workout recovery and previous sets. Native compilation and device launch are separate checks.

## Where changes belong

- Keep Expo configuration in app.json. Avoid libraries that require custom native code without a team decision. There is no checked-in Xcode project.
- The five tabs and workout editor live in src/. Keep feature-specific presentation, hooks, types and logic together. Use PascalCase for components and camelCase for functions.
- Promote shared UI to components/ or layouts/, shared hooks to hooks/, reusable types to types/ and pure helpers to utils/ under src/. Reserve app/ for composition, lib/ for adapters, assets/ for resources and services/ for future typed service boundaries. Empty folders contain only .gitkeep.
- Keep privileged operations outside the client. No backend exists. Introduce any future service behind a small typed interface and handle errors at that boundary.
- Check native permissions, iOS compatibility, maintenance and licensing before adding dependencies. Commit the npm lockfile.
