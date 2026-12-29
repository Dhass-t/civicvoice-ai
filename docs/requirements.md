# MVP requirements

Architecture proposal dated 2026-12-29. The owner has expanded the MVP to five categories. The pilot remains within Greater Chennai Corporation limits, with Tamil and English interfaces. Statewide coverage requires additional verified jurisdiction records.

| Category | Required clarification | Routing gate |
| --- | --- | --- |
| Drinking water | Supply interruption, quality or leak, exact locality | Verify water service operator and accepted channel |
| Streetlights | Landmark and affected light or street | Verify municipal ownership |
| Road maintenance | Road name, landmark and defect | Identify municipal versus other road authority |
| Garbage collection | Missed collection or accumulated waste and location | Verify local collection responsibility |
| Drainage | Storm-water blockage versus sewer overflow | Resolve drainage versus sewerage operator before routing |

Every category supports guided intake, correction, confirmed facts, Tamil or English petition preparation, and a verified general fallback when specific ownership is uncertain. Directory completion is a release gate. Existing research provides source leads, not a populated production directory.

Ask one question at a time. Collect sender details only for the chosen channel, issue, location, duration if known, requested action and optional prior reference. Read back critical fields, allow corrections and require explicit final confirmation. Any correction invalidates the previous confirmation and generated petition.

Provide large labelled controls, keyboard access, visible recording state, cancel and retry, plain language and accessible text input. Zero typing is a supported-device acceptance target through petition review and handoff. Browser permissions, print dialogs and external portal authentication may require interaction. Test the entire boundary and report failures.

MVP persistence is optional on-device draft saving and deletion. Tracking records are citizen-entered with evidence provenance. Submission is a simulated receipt or instructions for a verified portal, phone or physical route. Email preparation can be added only for a directory entry explicitly accepting email. Actual government sending and automatic status integration require later work.

Reply understanding, attachment storage, automatic reminders, cloud sync and local generative models are deferred. A simple follow-up draft may reuse confirmed facts and a citizen-provided reference.

Acceptance requires all five categories in synthetic routing tests, safe ambiguous/out-of-area handling, accurate confirmed facts, readable Tamil print output, and tested speech correction on named devices. Use the existing [success metrics](success-metrics.md). No performance or accuracy targets have been achieved yet.
