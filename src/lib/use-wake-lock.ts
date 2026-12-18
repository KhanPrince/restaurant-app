"use client";

import { useEffect, useState } from "react";

export function useWakeLock(active: boolean) {
  const [supported, setSupported] = useState(false);
  const [held, setHeld] = useState(false);

  // Checked after mount, so the server and browser render the same HTML.
  useEffect(() => {
    setSupported("wakeLock" in navigator);
  }, []);

  useEffect(() => {
    if (!active || !("wakeLock" in navigator)) return;

    let sentinel: WakeLockSentinel | null = null;
    let cancelled = false;

    async function acquire() {
      try {
        const s = await navigator.wakeLock.request("screen");
        if (cancelled) {
          s.release();
          return;
        }
        sentinel = s;
        setHeld(true);
        s.addEventListener("release", () => setHeld(false));
      } catch {
        setHeld(false); // refused, for example by battery saver
      }
    }

    acquire();

    // The browser drops the lock when the tab is hidden. Take it again on return.
    const onVisible = () => {
      if (
        document.visibilityState === "visible" &&
        (!sentinel || sentinel.released)
      ) {
        acquire();
      }
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
      sentinel?.release();
    };
  }, [active]);

  return { supported, held };
}
