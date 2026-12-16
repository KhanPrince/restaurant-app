import { redirect } from "next/navigation";
import { getCustomerPhone } from "@/src/lib/customer-session";
import { clearPhone } from "@/src/app/dashboard/phone/actions";
import CheckoutForm from "@/src/components/dashboard/CheckoutForm";

export default async function CheckoutPage() {
  const phone = await getCustomerPhone();
  if (!phone) redirect("/dashboard/phone");

  return (
    <main className="flex flex-col items-center rounded-xl bg-white p-3 text-slate-600">
      <h1 className="mb-4 text-xl md:text-2xl">Checkout</h1>
      <CheckoutForm phone={phone} />
      <form action={clearPhone}>
        <button className="mt-2 text-sm hover:cursor-pointer text-blue-600">
          Use a different number
        </button>
      </form>
    </main>
  );
}
