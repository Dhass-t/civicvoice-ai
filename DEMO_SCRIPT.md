# Three minutes with a Tamil-speaking resident

**Stage setup** · Use fictional details throughout. With the extracted package, run `python serve.py`. Keep the printed `/demo/` address ready in a second tab. Open `/voice/` on the same host to check support, then `/` for the live path. If the device has no Tamil recognition, use the narrated simulation below from the start. Do not present supplied transcripts as live recognition.

Use the main app at [localhost](http://localhost:3000/) after `npm ci` and `npm run dev` on Node 22. Rehearse on a device with Tamil recognition and check for a Tamil playback voice. Use only fictional details. Zero typing means speaking and tapping. The resident still makes the decisions. Never open a live portal or send a message.

| Time | Resident and screen | Presenter |
| --- | --- | --- |
| 0:00–0:20 | Tap **Start a complaint → தமிழ் → Continue**. | “Imagine walking past a school after dark. A streetlight has been out for three days. Can I prepare a Tamil petition without typing?” Explain that the browser may send audio to its speech provider. Proceed only with consent. |
| 0:20–0:45 | Tap **பதிவைத் தொடங்கவும்**, allow the microphone and say “தெருவிளக்கு எரியவில்லை” (The streetlight is out). Check the transcript and tap **தொடரவும்**. | “I can check what the browser heard before I use it. The app uses rules to suggest streetlights.” If asked, select the streetlight category. |
| 0:45–1:10 | Record “மாதிரி தெரு”. Before continuing, tap **மீண்டும் பதிவு செய்யவும்** and say “மாதிரி தெரு பள்ளி அருகில்” (near the school on Sample Street). Check the replacement and continue. | “The street alone is vague. I’ve added the school by saying the whole answer again.” |
| 1:10–1:40 | Record each answer separately and continue after each. District “சென்னை”. Authority “பெருநகர சென்னை மாநகராட்சி”. Tap **பெருநகர சென்னை மாநகராட்சி சேவை**. Duration “மூன்று நாட்களாக”. Skip the unknown previous reference. Record “தெருவிளக்கை சரிசெய்யவும்” and continue. | “In this example the resident knows who maintains the light. Where ownership is unknown, leave it open. We have no previous complaint number.” |
| 1:40–2:05 | Check the facts, especially the landmark. Use **புகாரைக் கேளுங்கள்** if Tamil playback works. Tap **இந்த விவரங்கள் சரியானவை** only after checking. Look for GCC and 1913. | “The resident confirms the facts. The directory suggests a channel. It cannot verify the owner of this particular lamp.” If the route differs, explain the fallback shown. |
| 2:05–2:40 | Tap **மனு தயாரிக்கவும்**. Review the petition visually or use **மனுவைக் கேட்கவும்**. Check the review box and tap **மனுவை அங்கீகரிக்கவும்**. Show **அச்சிடவும் அல்லது PDF ஆகச் சேமிக்கவும்**. | “இதுதான் என் மனு. இன்னும் அனுப்பவில்லை.” (This is my petition. I haven’t sent it yet.) “The petition is ready for browser printing. The receiving office may require further details.” |
| 2:40–3:00 | Leave the approved petition on screen. | “No typing, no automatic filing. The resident decides how to hand it over. Any saved status is self-reported. A separate demo gives a fictional receipt. Our automated test supplies Tamil transcripts, so it cannot measure accent recognition.” |

## If the microphone is unavailable

Say “This is a prepared example. I’ll narrate the resident’s words and show the actual review controls.” If only playback fails, identify your own voice as human narration.

| Time | Microphone-free demonstration |
| --- | --- |
| 0:00–0:45 | Open `/demo/`, tap **தமிழ்** and read the fictional streetlight complaint. Point out that it starts with a playground. |
| 0:45–1:25 | Say “மைதானம் இல்லை. பள்ளி வாசல்.” Tap **பள்ளி வாசலுக்கு மாற்றவும்**. Show both the corrected complaint and location. Explain that this sample correction is prewritten. |
| 1:25–2:20 | Confirm the sample. Show the school gate on the marked petition and the print preview. Cancel printing. Explain that the main app requires approval and offers a separate searchable text copy. |
| 2:20–3:00 | Tap **மாதிரி சமர்ப்பிப்பைப் பதிவு செய்யவும்**. Point to `DEMO-LIGHT-001`. Say “இது பயிற்சி மட்டுமே. புகார் அனுப்பப்படவில்லை.” The receipt is fictional. Restart to show that the correction clears. |

[Browser scenario](tests/browser_qa.py) · [Current checks](codex-evidence/05-test/final.md)
