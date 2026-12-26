# Security policy

During initial development, only the latest commit on the upstream main branch is in scope for fixes. No release lines are supported yet.

## Private reports

Use GitHub's **Security → Report a vulnerability** if available. Otherwise use the private contact below. If neither is available, ask maintainers to enable private reporting without posting vulnerability details.

**Private contact pending founder approval.**

Include the affected commit, environment, impact, minimal reproduction using synthetic data and any suggested mitigation. Remove credentials, tokens, personal data and private logs. Avoid testing against other people's systems. Do not open a public issue or pull request containing exploit details.

Maintainers should acknowledge privately, restrict access to the response team, confirm the issue and coordinate a fix and disclosure with the reporter. No response deadline is promised.

## Client configuration

Browser code and bundled values, including `VITE_*` variables, are public. Keep secrets out of the frontend, local examples and Git history. If a credential leaks, revoke or rotate it immediately and notify maintainers privately.
