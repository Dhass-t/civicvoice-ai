# Voice acceptance

The assistant reuses the browser recognition and playback components with en-IN and ta-IN. The recording UI displays interim text. Only finalized results update answers. A shared audio lock prevents recording during playback. Each reply can be recorded again. The assistant can read the full petition and individual paragraphs with the existing rate, pause, resume and repeat controls.

Automated regression scenarios use synthetic recognition events. Earlier failures reproduced partial and duplicate result delivery. Final transcripts are delivered once. The app retains a text path for denied permission, unsupported recognition and unavailable voices.

Real Tamil microphone accuracy, regional pronunciation, long natural pauses, audibility, native PDF opening and comprehension still require physical-device and citizen acceptance. Whisper remains an experimental transcription path. The available browser simulations do not establish that an additional local audio model improves recognition.

