# Step 29 validation

Implementation commit `ecc7112` follows the deployed Step 28 baseline `78dec7c`. All data used in the automated and live model runs was synthetic. The original petition.pdf was unavailable. The regression uses the owner's transcription.

| Check | Observed local result |
| --- | --- |
| Node tests | 345 passed, zero failed or skipped. Includes the 232 baseline tests and 113 new tests. |
| Transcript variations | 10 multilingual issue combinations crossed with 10 durations, 100 passing cases. These measure scripted coverage, not field accuracy. |
| Engineering | Lint including server code, type checking, production static build and release packaging passed. The static package contained 57 assets. |
| Classification | All three repository evaluation gates passed. The scripted handoff gate completed 89 of 89 eligible cases. |
| Browser journey | 19 of 19 Chrome scenarios passed, including accessibility and simulated speech. The four focused Firefox and WebKit scenarios each passed. |
| Downloads | 15 downloaded petitions in Chromium and 15 in WebKit, 30 pages in each engine. All passed the parser and MIME checks. |
| New workflow | Five one-page downloads from the assistant, including a Tamil petition. All five opened in the parser. The rendered contact sheet showed separate address blocks, bold subjects, readable paragraphs and no visible clipping or overlap. PyMuPDF and pypdf both extracted the exact Tamil street phrase மாதிரி தெரு. |
| Live local inference | Qwen3.5 4B via LM Studio returned validated JSON for extraction, composition and independent review. A Chromium run through Next.js reported 150, 469 and 1,033 tokens for the three stages. The reviewer rejected the proposed prose. Citizen confirmation and download succeeded with the deterministic letter. |
| Other providers | Gemini transport tested with a mock. Ollama failure, deadline, invalid JSON and fallback tested with mocks. No Gemini key or running Ollama model was available for live acceptance. |

## Regression and repairs

The transcribed sender was empty, the recipient sounded like “don't panchayat”, and the subject dropped the roads complaint. The regression detects both categories and marks the sender missing. The assistant proposes possible recognition corrections and requires a choice for 45 years versus 4–5 years. In the verified English example the reviewed text “no street lights no roads” produced “The affected area lacks street lighting and roads.” The subject retained both issues. A previous complaint answer of No omitted the reference. The verified Singampunari designation can appear in a draft. Its missing postal address blocks final approval.

The first local inference timed out. Constraining the output to a JSON schema and restricting generation allowed all three stages to return. A browser observer initially attempted to read the redirect body. Using the canonical API URL and inspecting successful responses fixed the evidence capture.

The first Tamil download failed because the font shaper required a generator runtime. Adding the dependency restored file generation. Early search results placed certain Tamil vowel marks before their consonants in pypdf. Keeping the source code-point order in the selectable layer fixed the exact-phrase regression while preserving the browser-shaped visible line. A prefilled street textarea also exposed an unstable accessible label. Giving each field an explicit label fixed keyboard and browser targeting.

## Acceptance boundaries

The live model run establishes working server transport and a rejected-prose fallback. Live model acceptance of a professionally adequate English or Tamil draft still needs evaluation. Phone recognition accuracy, Tamil read-back, translations, recipient acceptance, and native printing need human review. The original PDF was unavailable for pixel comparison. The formal assistant is an additional entry point. The classic guided journey retains its original logic. Preparation and approval in the additional workflow require an applicable directory record and review by the citizen.

The district sources differ on the Collectorate PIN. The record uses the district's dedicated [contact page](https://sivaganga.nic.in/contact-us/). Confirm the applicable postal route before real-world use. Directory coverage is limited to reviewed records. Synthetic results do not measure statewide office coverage or citizen usability.

