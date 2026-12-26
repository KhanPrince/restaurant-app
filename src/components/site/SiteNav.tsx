import { getRestaurantStatus } from "@/src/lib/restaurant-status";
import AppNavbar from "../AppNavbar";

export default async function SiteNav() {
  const status = await getRestaurantStatus();
  return (
    <AppNavbar
      section="site"
      homeHref="/"
      siteStatus={
        status
          ? {
              canOrder: status.canOrder,
              openNow: status.openNow,
              paused: status.paused,
              message: status.message,
            }
          : null
      }
    />
  );
}
