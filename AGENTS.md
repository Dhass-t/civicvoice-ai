# CivicVoice AI contributor instructions

- Build an independent, voice-first Tamil and English civic petition assistant. The product owner is the sole hackathon participant and makes final scope decisions. Read PROJECT_STATE.md at the start of a milestone.
- Work one milestone at a time. The current strict TypeScript Next.js App Router app exports a static site with optional browser-local storage. Validate compatibility before pinning versions. Keep any future server credentials server-side and validate inputs at server boundaries.
- Use deterministic logic for routing, validation, formatting, and state. Keep AI providers swappable and mockable. Ask one clear question at a time, leave unknown facts blank, and require review of extracted facts before rendering. Source every official channel from a verified directory with jurisdiction, category, accepted methods, source URL, date, and verification status.
- Minimize personal data. Keep secrets server-side and citizen files private with authorization, retention limits, and deletion. Validate uploads and keep real citizen data out of logs, fixtures, public artifacts, and Git. Require explicit informed consent for submission, label simulations, and distinguish user-reported submission from official acknowledgement.
- Design for phones, low bandwidth, and limited literacy. Provide spoken guidance, an editable transcript, voice confirmation and correction, an accessible text path, keyboard and screen-reader support, and visible recording and error states. Verify Tamil speech and printed Tamil glyphs with human review.
- Run focused checks per change. At integration milestones run `npm run lint`, `npm test`, `npm run build`, `npm run typecheck`, `npm run test:e2e`, and the classification gate in docs/ci.md. Use synthetic fixtures and mock providers. For documentation-only milestones check Markdown links and the Git diff.
- Before significant work, recommend a model class, reasoning effort, and verification. Start with low effort for simple docs or UI, medium for implementation and testing, and high for architecture, privacy, or difficult multilingual work. Record confirmed settings only and keep app API models separate. Paid calls require owner approval.
- Keep evidence in `codex-evidence/` and update PROJECT_STATE.md at each milestone. Record actual prompts or safe summaries, tools, decisions, checks, failures, limitations, and commit references. Keep citizen identifiers and private reasoning out of the pack.
- A milestone is done when scoped work is usable, relevant checks are recorded, privacy and accessibility requirements have been considered, and remaining gaps are documented. Inspect Git status, preserve user changes, and make focused conventional local commits. Push, publish, or deploy only with explicit authorization. Use simulated submissions in development and automated tests.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
