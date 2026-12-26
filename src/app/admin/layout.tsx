import { redirect } from "next/navigation";
import { createClient } from "@/src/lib/supabase-server";
import SideNav from "@/src/components/sidenav";
import AdminNavLinks from "@/src/components/admin/adminNavlinks";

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
      <SideNav showSignOut={true}>
        <AdminNavLinks />
      </SideNav>

      <div className="grow p-3 md:p-6">{children}</div>
    </div>
  );
}
