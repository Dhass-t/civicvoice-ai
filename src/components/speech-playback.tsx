"use client";

import { useEffect, useRef, useState } from "react";
import type { Language } from "../lib/draft";
import { messages } from "../lib/messages";
import { playbackProvider, type PlaybackEvent } from "../lib/speech";

type Reading = { id: string; label: string; text: string };

export function SpeechPlayback({ language, readings, disabled, onBusy, localOnly = false }: {
  language: Language;
  readings: Reading[];
  disabled?: boolean;
  onBusy?: (busy: boolean) => void;
  localOnly?: boolean;
}) {
  const t = messages[language];
  const [voice, setVoice] = useState<SpeechSynthesisVoice>();
  const [status, setStatus] = useState<PlaybackEvent | "starting" | "stopped">();
  const [lastRead, setLastRead] = useState<string>();
  const stopPlayback = useRef<(() => void) | null>(null);
  const replay = readings.find(({ id }) => id === lastRead);
  const busy = status === "starting" || status === "playing";

  useEffect(() => {
    const provider = playbackProvider(window);
    const refresh = () => setVoice(provider?.voice(language, localOnly));
    const removeListener = provider?.onVoicesChanged(refresh);
    const initial = window.setTimeout(refresh, 0);
    return () => {
      clearTimeout(initial);
      removeListener?.();
      stopPlayback.current?.();
    };
  }, [language, localOnly]);

  function play(reading: Reading) {
    const provider = playbackProvider(window);
    if (!provider || !voice || (localOnly && !voice.localService) || !reading.text.trim() || stopPlayback.current) return;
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
      const stop = provider.play(reading.text, voice, (event) => {
        if (event === "playing") {
          setStatus(event);
        } else {
          completed = true;
          end(event);
        }
      });
      if (!completed) stopPlayback.current = () => { stop(); end("stopped"); };
    } catch {
      end("failed");
    }
  }

  const statusText = {
    starting: t.playbackStarting, playing: t.playbackPlaying, finished: t.playbackFinished,
    failed: t.playbackFailed, stopped: t.playbackStopped,
  };

  return (
    <div className="speech-playback">
      <p>{voice ? (voice.localService ? t.localVoice : t.remoteVoice) : localOnly ? t.noLocalVoice : t.noVoice}</p>
      <div className="actions">
        {readings.map((reading) => (
          <button key={reading.id} className="button secondary" type="button"
            disabled={disabled || busy || !voice || !reading.text.trim()} onClick={() => play(reading)}>
            {reading.label}
          </button>
        ))}
        {replay && (
          <button className="button secondary" type="button" disabled={disabled || busy || !voice || !replay.text.trim()}
            onClick={() => play(replay)}>{t.replay}</button>
        )}
        {busy && <button className="button secondary" type="button" onClick={() => stopPlayback.current?.()}>{t.stopPlayback}</button>}
      </div>
      <p role="status">{status ? statusText[status] : ""}</p>
    </div>
  );
}
