> Step 29 cloud update. Production uses Next.js and Gemini. Earlier static hosting and loopback instructions apply to previous releases or development. [Current deployment guide](VERCEL_AI_DEPLOYMENT.md)

# CivicVoice AI production deployment

The release is a static Next.js export. The production application is at `/` and the public judge walkthrough is at `/demo/`. Share the production domain with `/demo/` appended after the owner authorizes deployment and the anonymous-access check passes.

## Sample complaint journey

1. Open `/demo/` and choose English or Tamil. The same fictional streetlight complaint appears in either language.
2. Review the report that a lamp at the fictional Model Lane playground has been out for three nights. Choose **Correct to school gate** and confirm the updated sample details to prepare the petition.
3. Preview the petition and optionally select **Print or save as PDF**. The document carries a demonstration watermark.
4. Select **Record simulated submission**. The app shows **Simulated receipt · DEMO-LIGHT-001**. Restart or reload to return to the sample.

The walkthrough uses fixed fictional data and tab memory. Judges can complete it without signing in, configuring a key, granting microphone access, or entering personal details. It offers no government portal or mail links and calls no submission endpoint. The main application offers separate, user-initiated handoff options and optional local history.

## Build and verify locally

Use Node.js 22 and the checked-in npm lockfile. Leave the Vercel environment variable settings empty. The application has no required environment variables. Keep keys, local drafts and citizen files outside the repository and the export directory. Next.js can embed variables referenced through `NEXT_PUBLIC_*` in the downloaded JavaScript. [Next.js environment variables](https://nextjs.org/docs/app/guides/environment-variables)

```sh
npm ci
npm run lint
npm test
npm run build
npm run typecheck
python -m pip install -r tests/requirements-browser.txt
python -m playwright install chromium
```

Set `CIVICVOICE_BROWSER=chromium` in the shell and run `npm run test:e2e`. The default uses installed Chrome. Set the variable to `msedge` to test installed Edge. The suite serves `out/` over loopback HTTP. For a manual walkthrough, use `python -m http.server 8000 --bind 127.0.0.1 --directory out`, then open `http://localhost:8000/demo/`. The browser handoff scenarios use a fixed fixture date. [Continuous integration](ci.md)

## Local release archive

From a clean checkout run the build above, then `python scripts/package_release.py` with Python 3.13. The script checks route and asset paths, allowed export files, Tamil font weights, notice and Vercel settings. Extract the generated `release/CivicVoice-<short-commit>.zip` to an empty folder. Run `python serve.py` there, open the printed loopback URL, and stop with Ctrl+C. Keep the trailing slash. Use `/` for intake and `/voice/` for diagnostics. The archive includes a SHA-256 manifest for the export. It excludes source, test fixtures, credentials and local history. Local serving does not emulate Vercel headers.

## GitHub push only after authorization

On main, first confirm the repository destination and that the status shows no changed paths. After owner approval, run these commands one at a time. Stop on any error, unexpected destination or divergence. Never force push.

```sh
git status --short --branch
git remote -v
git fetch origin main
git merge-base --is-ancestor origin/main HEAD
git log --oneline origin/main..HEAD
git push --dry-run origin HEAD:main
git push origin HEAD:main
git rev-parse HEAD
```

Check **Actions → Production checks** for that SHA and save the hosted run URL. Confirm any private repository runner quota before starting. Do not enable paid usage.

## Vercel setup after authorization

1. Use a Vercel project eligible for Hobby if the owner confirms personal, non-commercial use. Use the repository root and Node.js 22. The committed configuration sets the **Other** preset, `npm ci`, `npm run build` and output directory `out`. The production build contains static files, three application routes and no server functions, managed database, or paid model integration. Hobby resource and usage limits still apply. [Hobby terms and limits](https://vercel.com/docs/plans/hobby) · [Build settings](https://vercel.com/docs/builds/configure-a-build) · [Node.js versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)
2. Use the approved committed release. Git-triggered Vercel deployments are disabled in `vercel.json`. After approval, link the project through Vercel CLI and explicitly deploy to production with `vercel deploy --prod`. Linking, importing or deploying should take place only after authorization because provider actions can create external resources. [Vercel Git configuration](https://vercel.com/docs/project-configuration/git-configuration) · [CLI deployment](https://vercel.com/docs/cli/deploy)
3. Use **Standard Protection** for the project so the production domain is accessible anonymously while generated preview URLs can require authentication. Use the final production domain in the judge link. In a signed-out/private browser, open `https://<production-domain>/demo/` directly and after reloading. Complete the sample and inspect headers, font requests, console errors and network requests. [Vercel Deployment Protection](https://vercel.com/docs/deployment-protection)
4. On the production root, verify HTTPS and grant microphone access on a supported browser using synthetic speech. Verify denial and the text path too. Check the directory against official sources before any real-world use. Compare the previous known-good deployment before sharing a changed production version. Use the Vercel dashboard to roll back if the hosted checks fail. [Vercel rollback documentation](https://vercel.com/docs/instant-rollback)

The GitHub workflow verifies pull requests and pushes to `main` and supports manual dispatch. It runs the build and test suite with read-only repository permissions. There is no deployment job, Vercel token or production credential in the workflow.

## Microphone, models and Tamil

Step 21 adds `/voice/` for device diagnostics. Include it in authorized HTTPS smoke tests. [Private Android USB test](real-device-testing.md) · [Pending voice acceptance](tamil-voice-test-cases.md)

Microphone capture requires a secure context, browser recognition support and permission. Loopback development is treated as a secure context. The app disables recording on insecure origins and keeps text intake available. Browser voice and recognition availability vary by device and language. Browser recognition can use the browser vendor's network service. The Vercel config allows microphone use on the app's own origin and denies it on the judge route. Hosted header behavior, actual audio and native Safari or mobile browser behavior require post-deployment checks. [MDN microphone security](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia) · [MDN recognition support](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition)

The release loads a small nearest-neighbour classifier alongside deterministic classification and routing rules in the client JavaScript. It has no neural model download. The experimental Whisper worker lives under `prototypes/`, outside the production entry points and export. Tamil uses bundled Noto Sans Tamil assets. Browser font and print checks cover rendering, and earlier PDF diagnostics show limits in extracting Tamil as logical text.

[Production readiness evidence](../codex-evidence/07-deploy/record.md)

## Explicit production commands

After a successful authorized push and separate deployment approval, use the reviewed commit in a clean directory with Vercel CLI installed. In PowerShell, start at the reviewed repository and confirm the expected account and project during linking. Do not import production secrets. Stop on any failed command.

```powershell
$revision = git rev-parse HEAD
git worktree add --detach ../civicvoice-approved $revision
Set-Location ../civicvoice-approved
vercel login
vercel link
vercel deploy --prod
```

Inspect all three signed-out routes, the 404 page, asset response types, Tamil font requests and Permissions-Policy on both `/demo/` and `/voice/`. Save only sanitized production evidence. No command here authorizes publication.
