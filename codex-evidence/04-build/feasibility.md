# Standalone feasibility prototype

On 2026-12-29 the owner requested an isolated diagnostic page covering eight browser capabilities before application development. The prototype includes recognition and playback providers, an opt-in worker for local Whisper, a rule classifier, and a print specimen.

Used Codex to inspect source documentation, edit browser modules, run Node checks, and exercise Chrome and Edge with DevTools against a loopback server. The initial Node runner could not spawn a subprocess in the sandbox. Running the same test module in-process passed ten checks. Browser verification recovered from a Windows JavaScript MIME mismatch by making the loopback server serve modules explicitly. A fresh DevTools tab resolved the Edge navigation issue and user activation enabled the English playback check.

The [feasibility report](../../docs/feasibility-report.md) records observed results for each capability, the PDF extraction issue, and the physical device work. Tests used fictional samples. Find the milestone commit with `git log --oneline -- codex-evidence/04-build/feasibility.md`.
