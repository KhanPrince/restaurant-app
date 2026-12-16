import { redirect } from "next/navigation";
import PhoneForm from "@/src/components/dashboard/PhoneForm";
import { getCustomerPhone } from "@/src/lib/customer-session";

export default async function PhonePage() {
  if (await getCustomerPhone()) redirect("/dashboard/checkout");

  return (
    <main className=" flex flex-col items-center bg-gray-100 rounded-xl p-3 text-slate-600 align-middle">
      <h1 className="mb-2 text-xl md:text-2xl">Your phone number</h1>
      <p className="mb-4 text-sm text-slate-600">
        We need it so the kitchen can reach you about your order.
      </p>
      <PhoneForm />
    </main>
  );
}
