# Android voice acceptance · Step 21

**Physical device results are PENDING.** Use a consenting tester, fictional facts and a quiet space. No account, payment, app key, model download or public deployment is needed. The browser may process microphone audio and remote voice text on vendor servers. Describe this aloud before testing. Do not enter actual case data or keep recordings. Do not submit anything.

## Private HTTPS over USB from Windows

1. Use your own trusted PC and test phone. Have Node 22, Python 3.13, Git for Windows with OpenSSL or OpenSSL 3 on PATH, and [Android SDK Platform-Tools](https://developer.android.com/tools/releases/platform-tools) on PATH. Use Chrome on Android. Follow [Google’s USB debugging instructions](https://developer.android.com/studio/run/device) to enable Developer options and USB debugging. Connect a data cable and authorize only your PC.
2. In PowerShell at the project root, run these commands. If dependencies are absent run `npm ci` first.

   ```powershell
   npm run build
   python -B tests/voice_https.py
   ```

3. Leave that terminal running. The helper serves only `out/` on PC loopback and issues a new one-day localhost certificate each start. It discards the private key files after setup. In another PowerShell window check that exactly the intended phone shows as **device**, then set up [USB reverse forwarding](https://developer.android.com/develop/ui/views/layout/webapps/access-local-server).

   ```powershell
   adb devices
   adb reverse tcp:8443 tcp:8443
   ```

4. Run the exact `adb push` line printed by the helper in the second terminal. It copies only `CivicVoiceUSB.crt` to Downloads. Installing a CA adds device trust. Only do this on a test device you control, using the public certificate you just generated. Never share or install a private key. On Android search Settings for **Install a certificate**, select **CA certificate**, confirm the warning if appropriate and choose **Downloads → CivicVoiceUSB.crt**. Menus vary by manufacturer. If CA installation is prohibited, stop and use an authorized trusted HTTPS environment. Never bypass a browser certificate error.
5. Open **https://localhost:8443/voice/** in Android Chrome. Check that the certificate is accepted and **Secure context** says **Yes**. This is the phone browser connected by USB. A PC browser at the same address is a separate desktop test.
6. Choose Tamil, tap the playback test and ask a fluent listener to repeat what they heard. Test pause, resume, replay, stop and speed. A listed voice or playback completion event alone is insufficient. Tap the microphone, allow access only when prompted and say “மாதிரி தெருவில் தெருவிளக்கு எரியவில்லை”. Verify the transcript, then repeat in English. No microphone label or device identifier is collected. Device and permission detection can be hidden or stale. Reload to refresh. Clear each sample.
7. Open **https://localhost:8443/**. Tap **▶ 🎙 தமிழில் பேசுங்கள்**. If automatic guidance is blocked, tap ▶. Follow the [voice test cases](tamil-voice-test-cases.md). Record metrics separately for Android, browser and voice versions. Check denial and recovery by changing the site's microphone permission, then the phone's Chrome microphone permission if needed. Keep remote voices and device voices separate in the record.
8. Close the test tabs. Remove the specific **CivicVoice one-day USB test** user CA from Settings → Security → Encryption & credentials → Trusted credentials → User (names vary). Delete the public certificate from Downloads. Do not clear other credentials. See [Android certificate management](https://support.google.com/android/answer/2844832?hl=en). Run `adb reverse --remove tcp:8443` and press Ctrl+C in the server terminal. Revoke USB debugging authorization and disable USB debugging. Remove any synthetic PDFs and saved test cases.

## Voice controls

The large microphone dictates an answer. The speech bubble takes one command. ▶ reads instructions or the answer. ■ stops the active recording or sound. Paused playback keeps the microphone disabled until resumed or stopped. Synthesis resumes at the beginning of the interrupted passage. The text path remains available.

Use “ஆம்” / “yes” or “தொடரவும்” / “continue” for an answered field, “இல்லை” / “no” or “திருத்த வேண்டும்” / “correct” to request correction, “மீண்டும் சொல்லுங்கள்” / “repeat”, “பின்னால் செல்லவும்” / “go back”, “தவிர்க்கவும்” / “skip” on optional questions and “நிறுத்து” / “stop” to end a command. Speech does not interrupt playback. Tap ■ first. Dictate the complete replacement answer. Say a numbered choice or review field using the bubble. Checkmarks, review checkbox, petition preparation, approval and print remain touch actions. No voice command submits to an office.

## Missing Tamil voice

Refresh after enabling a Tamil voice in the device speech settings if available. Never substitute English pronunciation. No prerecorded prompts are supplied. For future fixed prompts, obtain consent and usage rights, record a fluent speaker reading the exact public question and controls, verify intelligibility on a phone and register reviewed lowercase MP3 filenames in [voice.ts](../src/lib/voice.ts) under the matching field. Put files in `public/audio/ta/`. Never publish a citizen recording or use a fixed prompt as a transcript, department or petition reading. A helper is needed if dynamic Tamil read-back is unavailable. Mark that run assisted.
