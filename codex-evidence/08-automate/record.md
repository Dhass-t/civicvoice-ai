# Automation evidence

The owner requested GitHub checks for installation, lint, types, unit and integration coverage, accessibility, build and classification. The existing workflow was extended with regression thresholds and diagnostic artifacts. The browser harness fixes the date and time zone for synthetic directory checks. Model and reasoning settings were unconfirmed.

- Parsed workflow YAML locally and checked triggers, read-only permissions, the regression command and report retention condition.
- Local lint, type checking and 46 Node tests passed in the working tree. The 100-case gate passed with 97 exact classifications and zero incorrect routes. Changing one synthetic label in an isolated copy produced a nonzero exit and retained the JSON report.
- Bundled Chromium passed 14/14 scenarios against the existing production export, including the local reply work. The clean release snapshot with the updated harness passed [13/13 scenarios](browser.json), including the axe checks. [Existing clean installation and production build evidence](../07-deploy/record.md)
- GitHub-hosted execution and artifact upload remain unverified. The local validation did not push, dispatch, deploy, or call paid providers.

[Workflow runbook](../../docs/ci.md)
