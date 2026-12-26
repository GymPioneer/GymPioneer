# Third-party notices

The [lockfile](package-lock.json) identifies exact versions. The direct dependencies were checked against their installed license metadata. The following permissive terms are compatible with this project's AGPL-3.0-only use. Third-party code retains its own terms.

| Packages                                                                         | Purpose                                                        | License    |
| -------------------------------------------------------------------------------- | -------------------------------------------------------------- | ---------- |
| react, react-dom, react-router                                                   | Rendering and browser routing                                  | MIT        |
| vite, @vitejs/plugin-react                                                       | Development server, React transforms and build                 | MIT        |
| tailwindcss, @tailwindcss/vite                                                   | CSS reset, utilities and compilation                           | MIT        |
| typescript                                                                       | Static checking                                                | Apache-2.0 |
| @types/node, @types/react, @types/react-dom                                      | Tooling and React declarations                                 | MIT        |
| eslint, @eslint/js, typescript-eslint, eslint-plugin-react-hooks, globals        | Static analysis, TypeScript parsing, hooks and browser globals | MIT        |
| prettier                                                                         | Formatting                                                     | MIT        |
| vitest, @vitest/coverage-v8, jsdom, @testing-library/react, @testing-library/dom | Tests, coverage, DOM simulation and queries                    | MIT        |

Keep MIT copyright and permission notices with copies or substantial portions. The build includes [runtime and CSS notices](public/THIRD_PARTY_LICENSES.txt). Refresh these from installed package licenses whenever dependencies change. Review transitive and bundled code before redistribution.

TypeScript is a development tool. If redistributing it, include the [Apache 2.0 license](https://www.apache.org/licenses/LICENSE-2.0), preserve required notices including applicable NOTICE content, and mark modified files. Review tool licenses separately if distributing the toolchain.

The [Contributor Covenant](CODE_OF_CONDUCT.md) is separately attributed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Preserve attribution and identify changes.
