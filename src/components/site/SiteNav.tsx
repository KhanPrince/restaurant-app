import { getRestaurantStatus } from "@/src/lib/restaurant-status";
import NavClient from "./NavClient";

export default async function SiteNav() {
  const status = await getRestaurantStatus();

  return (
    <NavClient
      canOrder={status?.canOrder ?? false}
      openNow={status?.openNow ?? false}
      paused={status?.paused ?? false}
      message={status?.message ?? null}
    />
  );
}
