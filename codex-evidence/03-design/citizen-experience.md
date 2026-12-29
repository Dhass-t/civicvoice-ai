# Citizen experience design evidence

On 2026-12-29 the owner requested a professional, mobile-first experience for residents with limited digital literacy, with twelve screens and WCAG 2.2 AA acceptance criteria. The work used the project requirements, proposed success metrics and feasibility results. W3C's specification and guidance informed the accessibility criteria, and the Noto Tamil project informed the typography choice.

Created the [design system](../../docs/design-system.md), [user flows](../../docs/user-flows.md) and [accessibility criteria](../../docs/accessibility.md). The specifications use a shared draft for speech and text, an explicit reviewed state before routing, and verified handoff instructions. Designed reply explanation for a later release in line with the MVP requirements.

Calculated thirteen palette contrast pairs using WCAG relative luminance. Eight text pairs exceeded 4.5:1, and five focus and selection pairs exceeded 3:1. Checked all twelve screen labels, the Tamil language label, the Mermaid code fence and internal links. The first Tamil-label assertion failed because the shell transformed the inline test literal. The same check using Unicode escapes passed. Browser implementation, accessibility testing and resident observations are pending.

The milestone started from `2eb9e60`. Locate the local commit with `git log --oneline -- codex-evidence/03-design/citizen-experience.md`.
