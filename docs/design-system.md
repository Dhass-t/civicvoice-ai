# CivicVoice AI design system

CivicVoice AI helps residents prepare a petition in Tamil or English. The landing page and the handoff identify it as an independent citizen assistance service. Use the CivicVoice name and wordmark, everyday language and quiet visual styling. Reserve government department names for verified routing and handoff information. Avoid seals, government color treatments, official-looking IDs and badges that could be mistaken for endorsement.

## Color and typography

| Role | Color | Use |
| --- | --- | --- |
| Navy | `#14263D` | Headings, body text, header and secondary button labels |
| Deep teal | `#07665B` | Primary buttons with white text, links with an underline, selected control borders |
| Warm off-white | `#FAF7F0` | Page background |
| White | `#FFFFFF` | Panels and form fields |
| Slate | `#435468` | Supporting text and interactive control borders |
| Pale mint | `#DDF1EA` | Selected and completed surfaces with navy text and a visible label |
| Muted red | `#9C2538` | Error text, destructive actions and recording indicator with a text label |
| Focus | `#285AB5` | Three-pixel outer ring with a two-pixel white gap to separate it from colored controls |

Calculated token contrast includes navy on off-white at 14.28:1, white on teal at 6.86:1, error red on off-white at 7.18:1 and the focus ring on white at 6.52:1. Recheck rendered states when the components are implemented.

Use system sans-serif for English and self-host Noto Sans Tamil with Nirmala UI, Latha and sans-serif fallbacks for Tamil. Use regular and semibold weights. Use relative units, avoid forced letter spacing on Tamil, and let labels wrap. Body text starts at 18 px equivalent with 1.6 line height. Use 16 px for secondary text, 22–24 px for section headings and 28–36 px for screen titles. Give Tamil lines room for vowel signs and avoid fixed-height text containers. [Noto Tamil](https://notofonts.github.io/tamil/)

## Responsive layout

| Viewport | Layout |
| --- | --- |
| 320–599 CSS px | Single column, 16 px gutters, full-width primary actions and stacked cards. Keep the label beside or inside its icon control. Allow buttons to grow for wrapped Tamil labels. |
| 600–959 CSS px | 24 px gutters and a centered reading column up to 42 rem. Place short paired controls side by side when they fit. |
| 960 CSS px and wider | 32 px gutters and a shell up to 72 rem. Keep capture and conversation in a centered reading column. Review and petition screens may show a wider main column with related actions or a summary in a second column. |

The main task and its actions stay in reading order across layouts. Collapse a sidebar below the main content as space shrinks. Break long URLs and reference strings. Place completion and recovery actions in the normal page flow so the on-screen keyboard and browser zoom leave the focused control visible.

Use an 8 px spacing rhythm, with 16–24 px within panels and 24–32 px between sections. Panels use a subtle border, a 16 px radius and little or no shadow. Buttons use a 12 px radius and targets of at least 48 × 48 CSS px. Keep navigation to Home, History and Settings, with a labelled Back action during the journey. Show progress using plain phase names such as Describe, Review and Prepare.

## Controls and feedback

| Component | Behavior |
| --- | --- |
| Primary and secondary actions | Give each screen one primary next step. Use filled teal for progression and a strongly outlined secondary action for correction or fallback. Link or button text names the action. |
| Microphone | Use a large, roughly 88 px circular icon with the visible action label. Keep the control in a stable position as the action changes from Start recording to Stop recording. Include a separate Cancel action and a visible recording status. |
| Icon and label | Pair an icon with visible text such as Play question, Edit location or Download PDF. Hide decorative icons from assistive technology. |
| Choice card | Use labelled native radio controls for language or a single channel. A visible radio mark and outline indicate selection. Use the full card as the target. |
| Input and error | Keep field labels visible. Put short hints before entry and errors next to their fields. Provide a recovery action such as Try again or Type instead. Preserve valid entries. |
| Busy and completion | Use a status sentence such as Preparing your PDF. Keep the page and available escape actions usable. Announce the completion once and name the next action clearly. |
| Unavailable action | Explain the reason in nearby visible text and show an available alternative. Use a native disabled button for an actual block and preserve a visible label. |
| Focus, hover and press | Preserve the focus ring independently of hover. Use a darker fill or stronger border for hover and press. Keep the same target size across states. Honor reduced-motion preferences and avoid pulsing or flashing indicators. |

Use short verbs and one question per turn. Keep examples fictional and avoid formal administrative language until the petition preview. Localize all controls and error messages in both languages. Review the Tamil wording with a fluent speaker before release. The [screen flows](user-flows.md) describe how these components fit together.
