import { updateItem } from "@/src/app/admin/menu/actions";
import { MenuItem } from "@/src/types";
import Image from "next/image";

export default function EditMenuCard({ item }: { item: MenuItem }) {
  return (
    <div className="rounded-xl aspect-auto border border-slate-800 bg-slate shadow-sm overflow-hidden">
      <div className="relative h-60    bg-gray-100 overflow-hidden  border-2 border-slate-600 rounded-t-xl">
        {item.image_url && (
          <Image
            src={item.image_url}
            alt={item.name}
            fill
            className=" aspect-4/3 h-full w-full object-cover object-center"
            sizes="(max-width: 768px) "
          />
        )}
      </div>
      <form
        key={item.id}
        action={updateItem}
        className="flex flex-wrap items-center gap-4 rounded border p-3"
      >
        {/* image , available, discount% */}

        <input type="hidden" name="id" value={item.id} />

        <span className="w-40 font-medium">{item.name}</span>

        <label className="flex items-center gap-1 text-sm">
          Price
          <input
            name="price"
            type="number"
            step="1"
            min="1"
            defaultValue={item.price}
            className="w-24 rounded border p-1"
          />
        </label>

        <label className="flex items-center gap-1 text-sm">
          Discount %
          <input
            name="discount_percent"
            type="number"
            min="0"
            max="100"
            defaultValue={item.discount_percent}
            className="w-20 rounded border p-1"
          />
        </label>

        <label className="flex items-center gap-1 text-sm">
          <input
            name="is_available"
            type="checkbox"
            defaultChecked={item.is_available}
          />
          In stock
        </label>

        <label className="flex items-center gap-1 text-sm">
          <input
            name="is_special"
            type="checkbox"
            defaultChecked={item.is_special}
          />
          Daily special
        </label>

        <button className="rounded bg-blue-600 px-3 py-1 text-sm text-white">
          Update
        </button>
      </form>
    </div>
  );
}
