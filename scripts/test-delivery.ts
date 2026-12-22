import assert from "node:assert/strict";
import { distanceKm, priceDelivery, type Zone } from "../src/lib/delivery";

const restaurant = { lat: 0, lng: 0 };
const at = (lat: number) => ({ lat, lng: 0 });

// One degree of latitude is about 111.195 km.
assert.ok(Math.abs(distanceKm(at(0), at(1)) - 111.195) < 0.05);
assert.ok(distanceKm(at(0), at(0)) === 0);

const zones: Zone[] = [
  { name: "Nearby", max_km: 3, fee: 30, min_order: 200, is_active: true },
  { name: "Further", max_km: 6, fee: 60, min_order: 400, is_active: true },
];

const base = { enabled: true, restaurant, zones, freeOver: null };

// Inside the first zone
let r = priceDelivery({ ...base, customer: at(0.02), amount: 300 });
assert.ok(r.ok && r.fee === 30 && r.zoneName === "Nearby");

// First zone, order too small
r = priceDelivery({ ...base, customer: at(0.02), amount: 150 });
assert.ok(!r.ok && r.reason === "below_minimum" && r.minOrder === 200);

// Second zone
r = priceDelivery({ ...base, customer: at(0.045), amount: 500 });
assert.ok(r.ok && r.fee === 60 && r.zoneName === "Further");

// Second zone has a higher minimum
r = priceDelivery({ ...base, customer: at(0.045), amount: 300 });
assert.ok(!r.ok && r.reason === "below_minimum" && r.minOrder === 400);

// Too far
r = priceDelivery({ ...base, customer: at(0.1), amount: 5000 });
assert.ok(!r.ok && r.reason === "outside_area" && r.maxKm === 6);

// Free delivery threshold
r = priceDelivery({
  ...base,
  freeOver: 1000,
  customer: at(0.045),
  amount: 1200,
});
assert.ok(r.ok && r.fee === 0);

// Exactly at the minimum is allowed
r = priceDelivery({ ...base, customer: at(0.02), amount: 200 });
assert.ok(r.ok);

// An inactive zone is ignored
const nearbyOff = zones.map((z) =>
  z.name === "Nearby" ? { ...z, is_active: false } : z,
);
r = priceDelivery({
  ...base,
  zones: nearbyOff,
  customer: at(0.02),
  amount: 500,
});
assert.ok(r.ok && r.zoneName === "Further" && r.fee === 60);

// Delivery switched off
r = priceDelivery({ ...base, enabled: false, customer: at(0.02), amount: 500 });
assert.ok(!r.ok && r.reason === "delivery_off");

// No zones at all
r = priceDelivery({ ...base, zones: [], customer: at(0.02), amount: 500 });
assert.ok(!r.ok && r.reason === "outside_area" && r.maxKm === null);

console.log("All delivery tests passed ✓");
