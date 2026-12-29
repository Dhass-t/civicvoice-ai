# Data model

Store a versioned local database with complaints, events and settings. Keep model binaries in a separate cache. Raw microphone audio is discarded after recognition. The default session is in memory, with an explicit choice to save on the device.

| Entity | Fields and invariants |
| --- | --- |
| Complaint | UUID, schemaVersion, revision, language, category, original narrative, confirmed fields, optional sender, location, duration, requested action, prior references, evidence descriptions, createdAt, updatedAt |
| ConfirmedComplaint | Complaint plus confirmedRevision and confirmedAt. Generation requires confirmedRevision equal to revision |
| DirectoryEntry | Stable ID, department name, jurisdiction boundaries, supported categories, asset constraints, accepted submission methods, official contacts, source URLs, checkedAt, reviewDueAt, verification status and directory version |
| VerifiedRoute | Entry ID and immutable snapshot, selected method, supporting jurisdiction facts. Only currently verified eligible entries pass validation |
| PetitionDocument | Complaint ID and revision, language, template version, directory version, document sections and creation date |
| SubmissionPlan | Method, verified destination, instructions, petition revision and consent text |
| StatusEvent | UUID, complaint ID, previous and next status, timestamp, actor, source type, optional acknowledgement reference and note |
| SimulatedReceipt | Attempt ID, complaint revision, simulated flag and timestamp. Stored separately from official status evidence |

```mermaid
erDiagram
  COMPLAINT ||--o{ STATUS_EVENT : records
  COMPLAINT ||--o{ PETITION_DOCUMENT : generates
  DIRECTORY_ENTRY ||--o{ PETITION_DOCUMENT : supplies_recipient
  PETITION_DOCUMENT ||--o{ SUBMISSION_PLAN : supports
```

Statuses are Draft, Ready for review, Submitted, Acknowledged, In progress, Resolved and Follow-up required. Generation moves a complete draft to review. Submitted requires an explicit citizen report of submission. Acknowledged requires a provided reference or response. Later statuses retain a user-reported label and source. Simulations leave the official status unchanged. A correction returns the active petition to draft and retains historical events.

Use IndexedDB transactions for complaint revision and event updates. Reject stale writes from another tab and ask which version to retain. Migrations run atomically with a schema version and a recovery export on failure. Catch quota and blocked-upgrade errors and preserve the current in-memory work. Export and import use validated JSON with a version and size limit. Deleting a complaint deletes its related documents and events.

Browser storage can be evicted and is accessible to scripts on the same origin. Offer explicit deletion, a shared-device session mode and a clear explanation of local saving. Request persistent storage only after saving is chosen, handle refusal and provide a downloadable backup. Render text safely and restrict external scripts. A downloaded backup or PDF remains under the citizen's control. [MDN storage quotas](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)
