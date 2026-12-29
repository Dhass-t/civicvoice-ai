# Citizen screens and user flows

The first release prioritizes Tamil or English complaint capture, fact confirmation, verified routing, a printable petition and citizen-led handoff. History and settings support that journey. Government reply explanation is a later design with its own acceptance criteria.

```mermaid
flowchart TD
  Home[Landing] --> Language[Choose language]
  Language --> Capture[Speak or type your complaint]
  Capture --> Questions[Answer any follow-up questions]
  Questions --> Review[Check your complaint]
  Capture -->|Enough details| Review
  Review -->|Correct a fact| Questions
  Review --> Route[Find a department]
  Route -->|Clarify location or ownership| Questions
  Route --> Preview[Preview petition]
  Preview --> Export[Download or print]
  Export --> Handoff[How to submit]
  Preview --> Handoff
  Handoff --> History[Save or update local history]
  History --> Reply[Understand a reply - later]
  Settings[Settings and privacy] -.-> Language
```

In the active journey, Back returns to the previous step and preserves confirmed answers and unsubmitted edits. A material change to an issue, location, requested action or routing detail invalidates the earlier confirmation and preview. After the new review, regenerate the draft and route. A language change preserves facts in their original wording and updates the interface and document labels. An existing transcript remains editable. Provide a visible route back to Home and explain when leaving will discard a draft held only in memory.

## Screens 1–6 · Describe and confirm

| Screen | Default experience and action | Interaction and recovery |
| --- | --- | --- |
| 1. Landing | Stacked title, one-sentence purpose and Start a complaint. A short caption explains that the service prepares a petition for the resident to submit. History and Settings are secondary text links. | Start takes the resident to language selection. If a saved draft exists, show Resume draft below Start. If loading saved data fails, keep Start available and offer to retry retrieval. |
| 2. Language selection | Large radio cards labelled **தமிழ்** and **English**, each marked with its language. Choose one and Continue. Display bilingual instructions before selection. | Continue without a choice shows an inline message and focuses the group. Playback samples are optional and have visible captions. Missing Tamil speech capability leaves Tamil UI and text entry available. |
| 3. Speak your complaint | Place a short prompt above a large Start recording button and a labelled Type instead action. An example mentions a civic problem and its location. Show the speech processing disclosure and request browser permission only on the resident's action. | Show waiting for permission, recording, processing, cancelled, and transcript ready. Let the resident stop, discard, replay when possible, edit or retry. Permission denial, silence, unsupported language and service timeout each explain the problem and keep the text path available. |
| 4. AI follow-up conversation | Use the heading Answer a few questions. Show one current question and short prior answers. Ask for a missing fact such as the street or a landmark. Use voice or text and offer a choice list when appropriate. | Replay the question and offer I don't know for unknowns. Explain the minimum needed for routing and move to a fallback when it is missing. Keep prior answers after an error. On timeout, retain the draft and provide a retry or simple form for the current question. |
| 5. Complaint confirmation | Show the category, issue, location, duration if known, requested action and any provided sender or prior reference. Provide Read my complaint and field-specific actions such as Edit location. Use These details are correct as the action to continue. | Missing required details have a visible action to fill them. A spoken confirmation, where supported, prompts the resident to verify the recognized choice before continuing. A tap or keyboard gives equivalent control. Send keyboard and screen-reader focus back to the updated field after an inline edit. |
| 6. Department identification | Show the verified authority, jurisdiction, reason it applies and a labelled official source link. Name the action Continue to petition. | If ownership is unclear, ask one useful clarification. When it remains unclear, identify the verified general channel and explain the uncertainty. Out-of-area cases receive an explicit coverage message and any applicable verified general channel. Keep the draft available when a specific recipient cannot be verified. |

## Screens 7–12 · Prepare, hand off and follow up

| Screen | Default experience and action | Interaction and recovery |
| --- | --- | --- |
| 7. Petition preview | Show the petition in semantic HTML with recipient, subject and confirmed facts. Label it Draft petition. Offer Read petition, Edit details and Prepare PDF. | On phones, keep the preview above actions in normal scroll order. On wide screens, place actions beside the preview. When the draft changes, require fresh confirmation and regenerate it. If generation fails, keep confirmed details visible and offer retry. |
| 8. PDF download | Offer Save as PDF or Print using the supported browser path. Keep Open text version visible. Label a direct download only where supported. | Explain the browser save dialog. Confirm only the observed step, such as Print dialog opened or Download started. On cancellation, unavailable export or an error, retain the preview and offer retry and the text version. |
| 9. Submission assistance | List only verified options for the selected route. Give each method a clear action such as Open official portal, Call the department or Print for delivery. Show what to bring and how to retain a receipt. | Show the official destination before leaving CivicVoice. Use an explicit action to continue and explain any expected external login or OTP. Offer verified alternatives if a channel is unavailable. Opening a link or saving a PDF leaves the complaint status unchanged. Label simulated results as practice and request confirmation before a simulation. |
| 10. Complaint history | Show saved-on-this-device cases with a plain issue title, date and status. Give Open draft or View details as the row action. | An empty history offers Start a complaint. Resume and deletion operate on the selected case, with confirmation for deletion. Show citizen-reported status and a receipt reference only if supplied. On local storage errors, explain that saved cases could not be read and keep the current session usable. |
| 11. Government reply explanation | Later release. Provide the original text beside an explanation on wide screens and below it on phones. Lead with any requested action or due date explicitly present in the original. Link each claim to the relevant excerpt and offer optional playback. | Show unreadable or incomplete material as such and allow replacement or retry. Flag uncertain instructions and leave missing dates open. Explain what will be processed before accepting a document. The original remains readable if explanation or playback fails. |
| 12. Settings and privacy | Group language, speech preferences and local draft controls. Explain what stays on the device and when browser speech may contact its provider. Save on this device is an explicit choice. | Provide Delete this draft and Clear saved history with scope and confirmation. Keep Cancel accessible and return focus to the invoking control. Explain that clearing local data leaves downloaded copies on the device. If storage or permission changes fail, show the actual state and a recovery action. |

The text path covers all core screens. The supported voice path lets the resident tap, speak, hear and correct critical facts without typing. It requires a working recognition service and a matching readback voice on the test device. If either is unavailable, state what is available and offer readable text or helper-assisted review. Browser print and official portal interactions may have their own input requirements. [Feasibility report](feasibility-report.md)
