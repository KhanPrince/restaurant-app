"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const REPEAT_MS = 15_000;

export function useOrderAlert(pendingCount: number) {
  const [enabled, setEnabled] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const prevCount = useRef(0);

  // A short three-note chime made with Web Audio, no file needed.
  const beep = useCallback(() => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    const now = ctx.currentTime;

    [880, 660, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + i * 0.22;

      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.4, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);

      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.22);
    });
  }, []);

  // Called from a button click, which is what unlocks audio.
  const start = useCallback(async () => {
    if (!ctxRef.current) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      ctxRef.current = new Ctx();
    }
    await ctxRef.current.resume();
    setEnabled(true);
  }, []);

  const stop = useCallback(() => setEnabled(false), []);

  useEffect(() => {
    if (!enabled || pendingCount === 0) {
      prevCount.current = 0;
      return;
    }

    // Chime right away only when the number of waiting orders went UP.
    if (pendingCount > prevCount.current) beep();
    prevCount.current = pendingCount;

    const id = setInterval(beep, REPEAT_MS);
    return () => clearInterval(id);
  }, [enabled, pendingCount, beep]);

  return { enabled, start, stop, test: beep };
}
