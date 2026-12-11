import { redirect } from "next/navigation";
import { createClient } from "@/src/lib/supabase-server";
import { logout } from "../login/actions";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: adminRow } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!adminRow) redirect("/login?error=notadmin");

  return (
    <div className="p-4">
      <header className="mb-6 flex items-center justify-between border-b pb-3">
        <span className="font-semibold">Admin</span>
        <form action={logout}>
          <button className="text-sm underline">Log out</button>
        </form>
      </header>
      {children}
    </div>
  );
}
