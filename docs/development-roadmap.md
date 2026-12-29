# Development roadmap

Relative schedule only. Workshop date and deadline remain pending. Architecture is proposed and implementation has not started.

| Period | Deliverable | Exit evidence |
| --- | --- | --- |
| Days 1?3 | Citizen interviews and verify five-category pilot channels | Anonymized findings, source-backed directory candidates and scope decisions |
| Days 4?5 | Tamil speech, device voice and print feasibility spikes; optional tiny Whisper comparison | Device capability table, real artifact bytes, recorded failures and decision on supported voice mode |
| Days 6?10 | Accessible guided form, speech adapters, rule suggestions and field confirmation | Keyboard, screen-reader and synthetic correction checks |
| Days 11?15 | Verified directory, deterministic Tamil/English templates and print export | All categories, ambiguous routing and Tamil print fixtures pass review |
| Days 16?19 | Optional IndexedDB saving, deletion, import/export, citizen status notes and simulation | Migration, quota, concurrent edit and duplicate simulation tests |
| Days 20?24 | Independent evaluation and usability review | Held-out multilingual fixtures and participant task observations using success metrics |
| Days 25?27 | Review privacy, accessibility, reliability and free-host eligibility | Reviewed release gates and reproducible build |
| Days 28?30 | Authorized deployment or runnable release, final evidence and demo | Actual smoke results, known limitations and incremental commit history |

Use mock speech and synthetic citizen data in routine tests. Vitest covers domain rules, directory validation and state transitions. Playwright and axe cover supported browser flows and accessible alternatives. Real microphone, Tamil voice and physical print checks are manual release gates. Paid evaluation calls require explicit approval.

Next authorized implementation milestone should begin with feasibility checks and directory verification. Pin dependency versions at that point. Keep the five-category commitment in requirements even if advanced inference is deferred.
