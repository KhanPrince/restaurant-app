"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { createBrowserSupabase } from "@/src/lib/supabase-browser";

export type LiveStatus = "connecting" | "live" | "offline";

export function useLiveOrders(): LiveStatus {
  const router = useRouter();
  const [status, setStatus] = useState<LiveStatus>("connecting");

  useEffect(() => {
    const supabase = createBrowserSupabase();
    let cancelled = false;
    let channel: RealtimeChannel | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const refreshSoon = () => {
      clearTimeout(timer);
      timer = setTimeout(() => router.refresh(), 300);
    };

    async function start() {
      // Give Realtime the staff login BEFORE subscribing.
      const { data } = await supabase.auth.getSession();
      if (cancelled) return;
      if (data.session) supabase.realtime.setAuth(data.session.access_token);

      channel = supabase
        .channel("kitchen-orders")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "orders" },
          (payload) => {
            console.log("realtime event:", payload.eventType);
            refreshSoon();
          },
        )
        .subscribe((s, err) => {
          console.log("realtime status:", s, err ?? "");
          if (s === "SUBSCRIBED") {
            setStatus("live");
            refreshSoon();
          } else if (
            s === "CHANNEL_ERROR" ||
            s === "TIMED_OUT" ||
            s === "CLOSED"
          ) {
            setStatus("offline");
          }
        });
    }

    start();

    // When the login token refreshes, hand the new one to Realtime.
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session) supabase.realtime.setAuth(session.access_token);
      },
    );

    const poll = setInterval(refreshSoon, 30_000);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      clearInterval(poll);
      authListener.subscription.unsubscribe();
      if (channel) supabase.removeChannel(channel);
    };
  }, [router]);

  return status;
}
