import Image from "next/image";
import type { MenuItem } from "@/src/types";

const TAG_LABELS: Record<string, string> = {
  veg: "🟢 Veg",
  halal: "Halal",
  gluten_free: "Gluten free",
};

export default function MenuCard({ item }: { item: MenuItem }) {
  const finalPrice = item.price * (1 - item.discount_percent / 100);

  return (
    <div
      className={`rounded-xl border bg-white shadow-sm overflow-hidden ${!item.is_available ? "opacity-60" : ""}`}
    >
      <div className="relative h-44    bg-gray-100 overflow-hidden  border-2 border-black">
        {item.image_url && (
          <Image
            src={item.image_url}
            alt={item.name}
            fill
            className="object-scale-down"
            sizes="(max-width: 768px) "
          />
        )}
        {!item.is_available && (
          <span className="absolute top-2 left-2 rounded bg-red-600 px-2 py-1 text-xs text-white">
            Out of stock
          </span>
        )}
        {item.discount_percent > 0 && (
          <span className="absolute top-2 right-2 rounded bg-green-600 px-2 py-1 text-xs text-white">
            {item.discount_percent}% OFF
          </span>
        )}
      </div>

      <div className="p-4 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold">{item.name}</h3>
          <div className="text-right">
            <div className="font-semibold">₹{finalPrice.toFixed(0)}</div>
            {item.discount_percent > 0 && (
              <div className="text-xs text-gray-400 line-through">
                ₹{item.price}
              </div>
            )}
          </div>
        </div>

        <p className="text-sm text-gray-500">{item.ingredients.join(", ")}</p>

        <div className="flex items-center gap-2 text-sm">
          <span className="text-yellow-500">★ {item.rating_avg}</span>
          <span className="text-gray-400">({item.rating_count})</span>
          {item.spice_level > 0 && <span>{"🌶️".repeat(item.spice_level)}</span>}
        </div>

        <div className="flex flex-wrap gap-1">
          {item.tags.map((t) => (
            <span
              key={t}
              className="rounded-full bg-gray-100 px-2 py-0.5 text-xs"
            >
              {TAG_LABELS[t] ?? t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
