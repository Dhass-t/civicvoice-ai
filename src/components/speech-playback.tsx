"use client";

import { createContext, useContext, useImperativeHandle, useEffect, useRef, useState } from "react";
import type { Language } from "../lib/draft";
import { messages } from "../lib/messages";
import { promptUrl, type Prompt } from "../lib/voice";
import { playRecording, playbackProvider, type PlaybackEvent } from "../lib/speech";

export const GuidedSpeech = createContext(false);

type Reading = { id: string; label: string; text: string; prompt?: Prompt };

export function SpeechPlayback({ language, readings, disabled, onBusy, playRef, guideHint, adjustable = true, localOnly = false }: {
  language: Language;
  readings: Reading[];
  disabled?: boolean;
  playRef?: React.RefObject<(() => void) | null>;
  onBusy?: (busy: boolean) => void;
  localOnly?: boolean;
  adjustable?: boolean;
  guideHint?: string;
}) {
  const guided = useContext(GuidedSpeech);
  const prompted = useRef(false);
  const t = messages[language];
  const [voice, setVoice] = useState<SpeechSynthesisVoice>();
  const [status, setStatus] = useState<PlaybackEvent | "starting" | "stopped">();
  const [lastRead, setLastRead] = useState<string>();
  const [rate, setRate] = useState(1);
  const stopPlayback = useRef<ReturnType<typeof playRecording> | null>(null);
  const hasRecording = readings.some(reading => promptUrl(language, reading.prompt));
  const playable = (reading: Reading) => Boolean(voice || promptUrl(language, reading.prompt)) && Boolean(reading.text.trim());
  const replay = readings.find(({ id }) => id === lastRead);
  const busy = status === "starting" || status === "playing" || status === "paused";

  useEffect(() => {
    const provider = playbackProvider(window);
    const refresh = () => setVoice(provider?.voice(language, localOnly));
    const removeListener = provider?.onVoicesChanged(refresh);
    const timers = [0, 500, 2500].map(delay => window.setTimeout(refresh, delay));
    return () => {
      timers.forEach(clearTimeout);
      removeListener?.();
      stopPlayback.current?.();
      stopPlayback.current = null;
    };
  }, [language, localOnly]);

  useImperativeHandle(playRef, () => () => play(replay ?? readings[0]));

  // Only fixed questions may play automatically after the Tamil shortcut.
  // An answer, review, letter or reply always requires a user gesture.
  useEffect(() => {
    const first: Reading = guideHint
      ? {id: "hint", text: guideHint, label: "", prompt: "commands"}
      : readings[0];
    if (!guided || !first?.prompt || prompted.current || !playable(first)) return;
    if (disabled || busy) { prompted.current = true; return; }
    const timer = window.setTimeout(() => {
      prompted.current = true;
      play(first);
    }, 0);
    return () => clearTimeout(timer);
  });

  function play(reading: Reading) {
    const provider = playbackProvider(window);
    const clip = promptUrl(language, reading.prompt);
    if (disabled || busy || !playable(reading) || stopPlayback.current || (localOnly && voice && !voice.localService)) return;
    prompted.current = true;
    setLastRead(reading.id);
    setStatus("starting");
    onBusy?.(true);

    function end(result: "failed" | "finished" | "stopped") {
      stopPlayback.current = null;
      setStatus(result);
      onBusy?.(false);
    }
    let completed = false;
    try {
      const notify = (event: PlaybackEvent) => {
        if (event === "playing" || event === "paused") {
          setStatus(event);
        } else {
          completed = true;
          end(event);
        }
      };
      const stop = provider && voice ? provider.play(reading.text, voice, notify, rate)
        : clip ? playRecording(clip, rate, notify) : undefined;
      if (!stop) end("failed");
      else if (!completed) stopPlayback.current = stop;
    } catch {
      end("failed");
    }
  }

  const statusText = {
    paused: t.paused, starting: t.playbackStarting, playing: t.playbackPlaying, finished: t.playbackFinished,
    failed: t.playbackFailed, stopped: t.playbackStopped,
  };

  return (
    <div className="speech-playback">
      <p>{voice ? (voice.localService ? t.localVoice : t.remoteVoice) : hasRecording ? t.localPrompt : localOnly ? t.noLocalVoice : t.noVoice}</p>
      <div className="actions">
        {readings.map((reading) => (
          <button key={reading.id} className="button secondary" type="button"
            disabled={disabled || busy || !playable(reading)} onClick={() => play(reading)}>
            <span aria-hidden="true">▶</span>{reading.label}
          </button>
        ))}
        {replay && (
          <button className="button secondary" type="button" disabled={disabled || busy || !playable(replay)}
            onClick={() => play(replay)}>{t.replay}</button>
        )}
        {status === "playing" && <button className="button secondary" type="button" onClick={() => stopPlayback.current?.pause()}><span aria-hidden="true">Ⅱ</span>{t.pause}</button>}
        {status === "paused" && <button className="button secondary" type="button" onClick={() => stopPlayback.current?.resume()}><span aria-hidden="true">▶</span>{t.resumeAudio}</button>}
        {busy && <button className="button secondary" type="button" onClick={() => {
          stopPlayback.current?.();
          stopPlayback.current = null;
          setStatus("stopped");
          onBusy?.(false);
        }}><span aria-hidden="true">■</span>{t.stopPlayback}</button>}
      </div>
      {adjustable && (voice || hasRecording) && <label className="speech-speed">{t.speed}
        <select disabled={busy} value={rate} onChange={e => setRate(Number(e.target.value))}>
          {[0.65, 0.8, 1, 1.2].map(speed => <option key={speed} value={speed}>{speed}×</option>)}
        </select>
      </label>}
      <p role="status">{status ? statusText[status] : ""}</p>
    </div>
  );
}
