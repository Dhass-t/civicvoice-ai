# GitHub Actions checks

For additional local compatibility checks after building, run `python -m playwright install firefox webkit` followed by `python -X utf8 tests/engine_smoke.py`. This runs four scenarios per engine, including keyboard and axe checks. It excludes PDF generation and live microphone tests. The hosted workflow uses Chromium.

Production checks runs for pull requests, pushes to `main`, and manual dispatch. The workflow uses Ubuntu 24.04, Node 22.14.0, Python 3.13.1, the npm lockfile and the Chromium build selected by the pinned Playwright version. It has read-only repository permissions and requires no paid API or deployment credentials. [Workflow](../.github/workflows/production-checks.yml)

The job installs dependencies with `npm ci`, lints the app, runs Node unit and integration tests, checks classification, builds the static export, and checks TypeScript with the generated Next.js types. Playwright then serves the export over loopback and runs integration and axe accessibility checks. Browser scenarios use synthetic records, mock speech and submissions, and a fixed UTC date within the routing fixture's verification window. The pinned date applies to tests only.

The 100-complaint gate requires at least 97 exact labels, with floors of 36 English, 31 Tamil and 30 mixed-language cases. It requires all 89 expected handoffs, 20 missing-location detections, 11 safe blocks, 10 duplicate rejections and zero incorrect routes. Timing is reported and has no pass threshold.

For a failed run, open the first failed step and correct its cause before rerunning. Classification failures include per-case results and browser failures include the failed scenario and locator details when available. The job attempts to retain generated JSON reports for seven days even if a later step fails. A failure before report generation can leave no artifact. Retry infrastructure failures after checking the logs. Changes to the fixture or thresholds should be reviewed with the corresponding evidence.

After creating `test-results/`, run `node --experimental-strip-types evaluation/run.mjs test-results/classification.json --check` locally. This passes the gate flag directly to the evaluator. In Windows PowerShell the npm wrapper can consume `--check`, leaving only a report. Actions also invokes Node directly. Use the production build and set `CIVICVOICE_BROWSER=chromium` for the same browser suite. [Local build steps](deployment.md)

The workflow also checks the [two additional sets](ai-evaluation.md). Run the following after the original classification gate. Archive checks require a fresh production build.

```sh
node --experimental-strip-types evaluation/holdout.mjs test-results/holdout.json --check
node --experimental-strip-types evaluation/holdout.mjs test-results/unseen.json --unseen --check
python scripts/package_release.py
```

Minimum exact labels, locations, blank locations and reply deadline fields are 32/35/21/6 matches on the challenge and 20/24/17/4 on the second set, respectively. The hybrid must also equal or exceed each rules baseline. Four JSON reports are selected for retention. No site upload or deployment occurs.
