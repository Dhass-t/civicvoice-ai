# Complaint dictation

Starting at `b030b98`, investigated early cutoff and incorrect text. The first final phrase aborted capture. Added continuous complaint input with a five minute limit, bounded silent restarts, explicit stop, and append on resume. Commands and short answers remain single responses. Browser speech processing and disclosure remain in place. Hiding the page cancels recording. Typed corrections remain available after stop.

PowerShell, Git, Node and Playwright checks passed. Static build, lint, typecheck, 353 tests and five synthetic assistant downloads passed. The first browser assertion lost the textarea by exact label after text appeared. Switched to its accessible textbox role and reran successfully. Simulated English and Tamil recognition covered cumulative results, corrections, stop and append. Node tests covered pause restart and network interruption. Actual microphone quality, Tamil recognition and mobile browser behavior still need device review.
