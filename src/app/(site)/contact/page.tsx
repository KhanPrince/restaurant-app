import ContactDetails from "@/src/components/site/ContactDetails";

export const metadata = { title: "Contact us" };

export default function PublicContactPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <ContactDetails />
    </main>
  );
}
