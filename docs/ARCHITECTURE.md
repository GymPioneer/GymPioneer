# Architecture

Vite transforms `index.html` and `src/main.tsx`. React mounts in strict mode. `App.tsx` owns the browser router and main landmark. `routes/AppRoutes.tsx` maps the root to a page returning null and unmatched paths to a heading. Tailwind's Vite plugin processes `styles/global.css`, including Preflight for the global reset.

## Module boundaries

- Keep route entry points in `pages/` and URL mappings in `routes/`. Use `layouts/` for shared page structure when needed.
- Reserve `app/` for shared application setup. Keep the entry point small.
- Start new domain work in `features/<name>/`. Keep its UI, logic, types and hooks together. Pass data into presentation components and isolate side effects. Avoid imports into another feature's internals.
- Promote reused components to `components/`, hooks to `hooks/`, shared types to `types/` and pure helpers to `utils/`. Use PascalCase for components and camelCase for functions.
- Use `assets/` for imported files and `public/` for files that must retain their names. Everything in public is served as-is.
- Reserve `lib/` for third-party adapters and `services/` for future external boundaries. No backend exists. If introduced, place network calls and response validation behind typed functions. Keep privileged operations and secrets on the server.
- Keep cross-application smoke tests in `tests/`. Empty folders are tracked with .gitkeep until needed.

Prefer platform APIs and small modules. Before adding a package, check maintenance, bundle impact, peer requirements and license. Use npm, commit the lockfile and update notices with dependency changes. Document significant trade-offs in [decision records](decisions/README.md).
