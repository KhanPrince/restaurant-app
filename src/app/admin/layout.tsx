import { redirect } from "next/navigation";
import { createClient } from "@/src/lib/supabase-server";
import AppNavbar from "@/src/components/AppNavbar";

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
    <div className="flex min-h-dvh flex-col">
      <AppNavbar section="admin" homeHref="/admin" showSignOut={true} />

      <main className="grow p-6 md:p-12">{children}</main>
    </div>
  );
}
