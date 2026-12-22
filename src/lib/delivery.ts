export type Coords = { lat: number; lng: number };

export type Zone = {
  name: string;
  max_km: number;
  fee: number;
  min_order: number;
  is_active: boolean;
};

export type DeliveryResult =
  | { ok: true; fee: number; zoneName: string; distanceKm: number }
  | { ok: false; reason: "delivery_off" }
  | {
      ok: false;
      reason: "outside_area";
      distanceKm: number;
      maxKm: number | null;
    }
  | {
      ok: false;
      reason: "below_minimum";
      minOrder: number;
      zoneName: string;
      distanceKm: number;
    };

// Straight-line distance between two points on Earth (haversine formula).
export function distanceKm(a: Coords, b: Coords): number {
  const R = 6371; // Earth's radius in km
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;

  return 2 * R * Math.asin(Math.sqrt(h));
}

export function priceDelivery(args: {
  enabled: boolean;
  restaurant: Coords;
  customer: Coords;
  zones: Zone[];
  amount: number; // subtotal after promo discount
  freeOver: number | null;
}): DeliveryResult {
  const { enabled, restaurant, customer, zones, amount, freeOver } = args;

  if (!enabled) return { ok: false, reason: "delivery_off" };

  const distance = distanceKm(restaurant, customer);

  const active = zones
    .filter((z) => z.is_active)
    .sort((a, b) => a.max_km - b.max_km);

  const zone = active.find((z) => z.max_km >= distance);
  if (!zone) {
    return {
      ok: false,
      reason: "outside_area",
      distanceKm: distance,
      maxKm: active.length > 0 ? active[active.length - 1].max_km : null,
    };
  }

  if (amount <= zone.min_order) {
    return {
      ok: false,
      reason: "below_minimum",
      minOrder: zone.min_order,
      zoneName: zone.name,
      distanceKm: distance,
    };
  }

  const free = freeOver !== null && amount >= freeOver;
  return {
    ok: true,
    fee: free ? 0 : zone.fee,
    zoneName: zone.name,
    distanceKm: distance,
  };
}
