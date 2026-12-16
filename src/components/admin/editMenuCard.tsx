"use client";

import { useActionState } from "react";
import { updateItem, type UpdateState } from "@/src/app/admin/menu/actions";
import { MenuItem, Topping } from "@/src/types";
import Image from "next/image";
import ItemToppingsForm from "@/src/components/admin/AdminToppingsForm";

export default function EditMenuCard({
  item,
  toppings,
  selectedToppingIds,
}: {
  item: MenuItem;
  toppings: Topping[];
  selectedToppingIds: number[];
}) {
  const [state, formAction, isPending] = useActionState<UpdateState, FormData>(
    updateItem,
    null,
  );

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    const data = new FormData(e.currentTarget);
    const ok = window.confirm(
      `Update "${item.name}"?\n\nPrice: ₹${data.get("price")}\nDiscount: ${data.get("discount_percent")}%`,
    );
    if (!ok) e.preventDefault(); // cancel: the form is not sent
  }
  return (
    <div className="rounded-xl aspect-auto  bg-white shadow-lg backdrop-blur-md   overflow-hidden text-slate-900">
      <div className="relative h-60     overflow-hidden  border-2 border-slate-600 rounded-t-xl">
        {item.image_url && (
          <Image
            src={item.image_url}
            alt={item.name}
            fill
            className=" aspect-4/3 h-full w-full object-cover object-center"
            sizes="(max-width: 768px) 100vw, 33vw "
          />
        )}
      </div>
      <form
        action={formAction}
        onSubmit={handleSubmit}
        className="flex flex-wrap items-center gap-4  p-3"
      >
        {/* image , available, discount% */}

        <input type="hidden" name="id" value={item.id} />

        <span className=" block mx-auto text-center border bg-blue-100 border-blue-600 rounded-md   w-full font-medium">
          {item.name}
        </span>

        <label className="flex items-center gap-1 text-sm  rounded-md">
          Price
          <input
            name="price"
            type="number"
            step="1"
            min="1"
            defaultValue={item.price}
            className=" focus:outline-none focus:bg-sky-100 w-24 rounded border border-blue-600 p-1"
          />
        </label>

        <label className="flex items-center gap-1 text-sm ">
          Discount %
          <input
            name="discount_percent"
            type="number"
            min="0"
            max="100"
            defaultValue={item.discount_percent}
            className="w-20 rounded border border-blue-600 p-1 focus:outline-none focus:bg-sky-100"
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

        <button
          disabled={isPending}
          className="rounded-xl  bg-blue-600 text-white hover:cursor-pointer px-3 py-1 text-sm disabled:opacity-50"
        >
          {isPending ? "Saving..." : "Update"}
        </button>
        {state && (
          <span
            className={` text-sm px-3 py-1 rounded-xl ${state.ok ? "text-green-700 bg-green-100" : "text-red-600 bg-red-100"}`}
          >
            {state.message}
          </span>
        )}
      </form>

      <ItemToppingsForm
        itemId={item.id}
        toppings={toppings}
        selectedIds={selectedToppingIds}
      />
    </div>
  );
}
