# Architecture evidence

Date 2026-12-29. The owner requested a zero-additional-cost architecture covering five civic categories, six design documents, interfaces, diagrams and a local commit.

Read AGENTS.md, project state and relevant problem research. Used public official documentation for Next.js, Tailwind, MDN browser APIs, Hugging Face model execution and artifacts, Whisper, Noto fonts, Supabase and Vercel. Source links are embedded alongside the claims in the design documents.

Created requirements.md, architecture.md, data-model.md, cost-analysis.md, technical-risks.md and development-roadmap.md under docs. Decisions AD-01 through AD-06 and alternatives are recorded in architecture.md. Updated project state and model ledger.

Selected a static application with optional local storage. Browser speech requires consent and device checks. Local Whisper remains conditional on testing. The expanded five-category requirement supersedes the earlier two-category proposal. Directory population, Tamil voice quality, PDF output and hosting eligibility are pending.

Verification checks cover required files, Markdown internal links and Git whitespace. Mermaid diagrams and TypeScript contracts received textual review only. They have not been rendered or compiled. No application dependencies, scaffold, model downloads or paid calls were introduced.

Starting commit is 354bacc. Find the design milestone using git log --oneline -- codex-evidence/03-design/record.md.
