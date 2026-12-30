# Production readiness · 30 December 2026

See [current release checks](release.md) for the integrated candidate. Step 26 validated the static configuration against the clean checkout at `4e18303`. The packaging script checked HTML asset references, both Tamil weights, the font notice, microphone policy declarations and ZIP integrity. It packaged 40 files from the export. Header enforcement and public routes require an authorized deployment. [Release instructions](../../docs/deployment.md)

## Original release preparation

The owner requested Vercel preparation, a public judge experience, production checks, GitHub configuration, and local commits. Authorization to publish is pending. The checks used baseline `3f1cf7a` and deployment commit `5355502`. The existing local reply-assistance changes were included in a separate working-tree run and stayed outside the release snapshot. Model and reasoning settings were unconfirmed.

| Check | Observed result |
| --- | --- |
| Clean installation | `npm ci --cache .npm-cache --no-audit --no-fund` installed 365 packages in 43 seconds into a new validation directory with its own cache. Node 22.14.0 and npm 10.9.2 were used. npm reported an ESLint 9 deprecation notice. |
| Committed production export | Built from a Git archive after the fresh install. Lint, TypeScript and 38/38 Node tests passed. Next.js emitted a nested-lockfile warning because the validation directory lived inside the workspace. The working tree also built and passed 46/46 Node tests. |
| Browser compatibility and responsive layout | The clean build passed 13/13 scenarios in [Chrome 159](production-chrome.json) and 13/13 in [Edge 159](production-edge.json) on Windows. The working tree passed 14/14 in Chrome, including the separate reply work. The judge scenario checked 320, 390 and 1024 CSS pixels and Tamil at 320. |
| Microphone | The simulated insecure-context test disabled recording and allowed text intake. The recognizer-denial test used a mock. The app was served over loopback. Hosted HTTPS, microphone permissions with real speech, Firefox, Safari and physical mobile devices remain unverified. |
| Judge walkthrough and Tamil | A fresh browser loaded `/demo/` directly, switched language, loaded its bundled Tamil font, reviewed the petition, recorded the simulated receipt and reset on reload. The test found no outbound requests, submit forms or contact links in the walkthrough and no IndexedDB database after simulation. The bilingual print checks found Tamil fonts in the generated PDF. |
| Environment, models, secrets and data | The committed app requires zero environment variables. The production export lacked a harmless build canary, common credential signatures, model assets, source maps and Whisper-worker references. The tracked snapshot scan found no credential-signature matches or tracked private-data paths. The demo uses generated fictional text. Pattern scanning has limited coverage of unusual secrets or unlabeled personal information. [Export scan](export-scan.json) |
| Hobby and configuration | 31 static files, 874,587 bytes in the export. No function or database is required. Assessed against documented Hobby limits and personal non-commercial eligibility. GitHub workflow and Vercel configuration are committed. Execution on GitHub, real Vercel headers, signed-out access and account eligibility require a hosted run. |

Reviewed official Vercel configuration, protection and plan documentation and MDN microphone requirements. Local commands used Git, npm, Next.js, Playwright and a Python source and export scan. No external publication, Vercel project connection or government submission occurred.

[Deployment runbook](../../docs/deployment.md)
