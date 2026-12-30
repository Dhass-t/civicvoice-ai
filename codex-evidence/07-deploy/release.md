# Release preparation · Steps 25–27

Started from a clean working tree at `8845b77`. Reviewed AGENTS.md, milestone history, ignored files and changed paths. No history rewrite. The earlier separate reply changes shipped in `3d55e16`. The only tracked environment file is the comment-only example. Local credentials, exports, recordings under private/, generated reports and release ZIPs stay outside Git. The Tamil font license is copied verbatim from the installed package.

In a fresh `git clone --no-local` at `537f878` on Windows, `npm ci --no-audit --no-fund --prefer-offline --fetch-retries=1` installed 365 packages under Node 22.14.0, npm 10.9.2. Lint, 65 Node tests, build and types passed. Git stayed clean. ESLint 9 deprecation and experimental Node TypeScript/module warnings remain. The build is reproducible at the functional level. Next generates varying build IDs.

Checked 318 local links in 49 Markdown files following Step 24. Git fsck and diff whitespace checks passed. A local pattern scan covering private key headers, common AWS, OpenAI, Google and GitHub key formats and long quoted credential assignments found zero matches in workspace sources, reachable Git objects and the 39-file export before adding the font notice. This heuristic cannot exclude every secret. No credential values were logged.
