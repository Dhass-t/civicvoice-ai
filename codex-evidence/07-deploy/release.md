# Release preparation · Steps 25–27

## Verified distribution

Final local checks resolved 355 relative Markdown links across 51 files. The repeated credential-pattern scan returned zero matches in workspace source, reachable Git objects and the 40-file production export. This was a heuristic check only.

The local clone was fast-forwarded to `5765f91` without changing the lockfile. [Final verification](../05-test/final.md) used this revision. The ZIP contains the 40-file, 914,556-byte static export, launcher, manifest and instructions. Archive size 342,632 bytes. SHA-256 of this build is `182d7f9254af2a16a39281ea60bb9f4c6d546c1610638763200e86831cf26e27`. The archive stays in the ignored release folder. [Rebuild and publish instructions](../../docs/deployment.md)

Extracted the ZIP into an empty directory, started the bundled loopback server and fetched all three routes and all files, checking every digest. A PowerShell pipe converted the expected receipt separator to a question mark, causing the first test locator to fail. With Unicode escapes, English and Tamil school-gate corrections, receipt creation and English restart passed at 320 pixels with no page errors. The archive was unchanged.

## Initial checkout

Started from a clean working tree at `8845b77`. Reviewed AGENTS.md, milestone history, ignored files and changed paths. No history rewrite. The earlier separate reply changes shipped in `3d55e16`. The only tracked environment file is the comment-only example. Local credentials, exports, recordings under private/, generated reports and release ZIPs stay outside Git. The Tamil font license is copied verbatim from the installed package.

In a fresh `git clone --no-local` at `537f878` on Windows, `npm ci --no-audit --no-fund --prefer-offline --fetch-retries=1` installed 365 packages under Node 22.14.0, npm 10.9.2. Lint, 65 Node tests, build and types passed. Git stayed clean. ESLint 9 deprecation and experimental Node TypeScript/module warnings remain. The build is reproducible at the functional level. Next generates varying build IDs.

Checked 318 local links in 49 Markdown files following Step 24. Git fsck and diff whitespace checks passed. A local pattern scan covering private key headers, common AWS, OpenAI, Google and GitHub key formats and long quoted credential assignments found zero matches in workspace sources, reachable Git objects and the 39-file export before adding the font notice. This heuristic cannot exclude every secret. No credential values were logged.
