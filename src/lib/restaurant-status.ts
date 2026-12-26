import "server-only";
import { supabaseAdmin } from "@/src/lib/supabase-admin";
import {
  describeOpening,
  isOpenNow,
  nextOpening,
  nowInZone,
  type DayHours,
} from "@/src/lib/hours";
import { RESTAURANT_TZ } from "@/src/lib/order-status";
import { cache } from "react";

export type RestaurantStatus = {
  name: string;
  phone: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  hours: DayHours[];
  openNow: boolean;
  paused: boolean;
  canOrder: boolean;
  message: string | null; // what to tell customers when canOrder is false
};

export const getRestaurantStatus = cache(
  async (): Promise<RestaurantStatus | null> => {
    const [settingsRes, hoursRes] = await Promise.all([
      supabaseAdmin
        .from("restaurant_settings")
        .select("name, phone, address, latitude, longitude, orders_paused")
        .eq("id", 1)
        .single(),
      supabaseAdmin
        .from("opening_hours")
        .select("weekday, is_closed, open_time, close_time")
        .order("weekday"),
    ]);

    if (settingsRes.error || hoursRes.error) {
      console.error(settingsRes.error, hoursRes.error);
      return null;
    }

    const s = settingsRes.data;
    const hours: DayHours[] = (hoursRes.data ?? []).map((h) => ({
      weekday: h.weekday,
      is_closed: h.is_closed,
      open_time: String(h.open_time).slice(0, 5),
      close_time: String(h.close_time).slice(0, 5),
    }));

    const now = new Date();
    const openNow = isOpenNow(hours, RESTAURANT_TZ, now);
    const paused = s.orders_paused;

    let message: string | null = null;
    if (paused) {
      message =
        "We've paused new orders for a little while. Please check back soon.";
    } else if (!openNow) {
      const { weekday, minutes } = nowInZone(now, RESTAURANT_TZ);
      const next = nextOpening(hours, weekday, minutes);
      message = next
        ? `We're closed right now. We open ${describeOpening(next, weekday)}.`
        : "We're closed right now.";
    }

    return {
      name: s.name,
      phone: s.phone,
      address: s.address,
      latitude: s.latitude === null ? null : Number(s.latitude),
      longitude: s.longitude === null ? null : Number(s.longitude),
      hours,
      openNow,
      paused,
      canOrder: !paused && openNow,
      message,
    };
  },
);
