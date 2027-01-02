"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Language } from "../../src/lib/draft";
import { recognitionProvider, playbackProvider } from "../../src/lib/speech";
import { VoiceGuide } from "../../src/components/capture";
import { messages } from "../../src/lib/messages";

export default function VoiceDiagnostics() {
  const [language, setLanguage] = useState<Language>("ta-IN");
  const [transcript, setTranscript] = useState("");
  const [busy,setBusy]=useState(false);
  const [info, setInfo] = useState<Record<string, string>>({});
  const tamil = language === "ta-IN";
  const t = messages[language];

  useEffect(() => {
    let live = true;
    const provider = playbackProvider(window);
    const agent = navigator.userAgent;
    const platform = /Android|iPhone|iPad|Windows|Linux|Macintosh/i.exec(agent)?.[0] ?? "Other";
    const browser = /EdgA?\//.test(agent) ? "Edge" : /Firefox/.test(agent) ? "Firefox" :
      /Chrome|CriOS/.test(agent) ? "Chrome family" : /Safari/.test(agent) ? "Safari" : "Other";
    function refresh() {
      function voice(locale: Language) {
        const match = provider?.voice(locale);
        return match ? match.lang + (match.localService ? " · local" : " · remote") : "No matching voice detected";
      }
      setInfo(previous => ({
        ...previous, "Browser / Platform": browser + " · " + platform,
        "Secure context": window.isSecureContext ? "Yes" : "No",
        "Recognition API": recognitionProvider() ? "Detected" : "Unavailable",
        "Tamil voice": voice("ta-IN"), "English voice": voice("en-IN"),
      }));
    }
    async function devices() {
      let status = "Unknown";
      try {
        const inputs = await navigator.mediaDevices?.enumerateDevices();
        if (inputs) status = inputs.some(device => device.kind === "audioinput") ? "Detected" : "Hidden or unavailable";
        const permission = await navigator.permissions.query({name: "microphone" as PermissionName});
        status += " · " + permission.state;
      } catch { /* Some browsers hide microphone information until permission. */ }
      if (live) setInfo(previous => ({...previous, Microphone: status}));
    }
    const timers = [0, 600, 3000].map(ms => setTimeout(refresh, ms));
    const remove = provider?.onVoicesChanged(refresh);
    void devices();
    window.addEventListener("focus", devices);
    navigator.mediaDevices?.addEventListener?.("devicechange", devices);
    return () => {
      live = false;
      timers.forEach(clearTimeout);
      remove?.();
      window.removeEventListener("focus", devices);
      navigator.mediaDevices?.removeEventListener?.("devicechange", devices);
    };
  }, [transcript]);

  return <main className="shell journey" id="main">
    <Link className="button secondary" href="/" prefetch={false}>← CivicVoice AI</Link>
    <h1>Voice test · <span lang="ta-IN">குரல் சோதனை</span></h1>
    <p>Use fictional details only. Device detection does not prove speech works.</p>
    <div className="actions">
      {(["ta-IN", "en-IN"] as const).map(locale => <button className="button secondary" key={locale}
        disabled={busy} aria-pressed={locale === language} lang={locale} onClick={() => {
          setLanguage(locale);
          setTranscript("");
        }}>{locale === "ta-IN" ? "தமிழ்" : "English"}</button>)}
    </div>
    <dl className="review-card">
      {Object.entries({...info, Language: language}).map(([name,value]) =>
        <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
    </dl>
    <section lang={language}>
      <p>{tamil ? "சோதனைக்கு மாதிரி விவரங்களை மட்டும் சொல்லுங்கள்." : "Say a sample sentence."}</p>
      <VoiceGuide key={language} language={language} onCapture={setBusy} complaint={transcript} update={setTranscript} readings={[
        {id: "test", label: tamil ? "ஒலியைச் சோதிக்கவும்" : "Test playback",
          text: tamil ? "மாதிரி தெருவில் தெருவிளக்கு எரியவில்லை." : "A streetlight is out on Sample Street."},
        {id: "answer", label: t.listenTranscript, text: transcript},
      ]}/>
      <h2>{tamil ? "பேச்சு உரை" : "Transcript"}</h2>
      <p role="status" className="voice-transcript">{transcript || "—"}</p>
      <button type="button" disabled={busy} className="button secondary" onClick={() => setTranscript("")}>{tamil ? "உரையை நீக்கவும்" : "Clear transcript"}</button>
    </section>
  </main>;
}
