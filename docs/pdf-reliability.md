# PDF reliability · Step 28

Previously the print action waited for fonts and called window.print(). The browser or OS created the final file. The app had no access to those saved bytes. Existing tests called Playwright's PDF renderer after approval. They demonstrated A4 layout but bypassed the native Save as PDF destination. The reported zero-byte mobile file was unavailable for inspection, so its origin remains undetermined.

**Download PDF** now waits for Tamil fonts, shapes lines on a local canvas, wraps long tokens by grapheme, paginates and serializes a complete A4 document using pdf-lib. The client checks the signature and reloads the serialized document before creating the application/pdf Blob. The generated link stays available while the approved version is current. After a generation error, retry or use the separate print control. Generation uses tab memory and no external service.

The downloadable copy contains page images. It preserves Tamil shaping but its text is not searchable or selectable. Browser print retains vector text and embedded fonts where supported. Tamil copy extraction in that path remains unreliable. **Download text (.txt)** supplies the approved wording in UTF-8.

Run `python -X utf8 tests/step28_browser.py` after the build. Use `STEP28_ENGINE=webkit` for WebKit. The test captures the actual download, opens its file, checks the MIME at Blob creation, signature, EOF marker, pypdf strict parsing, A4 dimensions and page images. A long Tamil case uses 105 lines. [Results and limitations](real-world-acceptance.md). Verify native phone storage, opening and hard copy with a participant before release.
