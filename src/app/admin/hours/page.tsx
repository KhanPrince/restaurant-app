import { createClient } from "@/src/lib/supabase-server";
import ContactForm, {
  type ContactSettings,
} from "@/src/components/admin/ContactForm";
import HoursForm from "@/src/components/admin/HoursForm";
import type { DayHours } from "@/src/lib/hours";

export default async function AdminHoursPage() {
  const supabase = await createClient();

  const [settingsRes, hoursRes] = await Promise.all([
    supabase
      .from("restaurant_settings")
      .select("name, phone, address, orders_paused")
      .eq("id", 1)
      .single(),
    supabase
      .from("opening_hours")
      .select("weekday, is_closed, open_time, close_time")
      .order("weekday"),
  ]);

  if (settingsRes.error || hoursRes.error) {
    console.error(settingsRes.error, hoursRes.error);
    return <p>Could not load settings.</p>;
  }

  // The database returns "11:00:00"; the time inputs want "11:00".
  const hours: DayHours[] = (hoursRes.data ?? []).map((h) => ({
    weekday: h.weekday,
    is_closed: h.is_closed,
    open_time: String(h.open_time).slice(0, 5),
    close_time: String(h.close_time).slice(0, 5),
  }));

  return (
    <div>
      <h1 className="mb-4 text-xl">Hours and contact</h1>
      <ContactForm settings={settingsRes.data as ContactSettings} />
      <HoursForm hours={hours} />
    </div>
  );
}
