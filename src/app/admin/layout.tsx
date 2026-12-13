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
    <div className="flex h-screen flex-col md:flex-row md:overflow-hidden">
      <div className="w-full h-[10vh]  flex-none md:w-64">
        <SideNav title="Admin Panel" showSignOut={true}>
          <AdminNavLinks />
        </SideNav>
      </div>
      <div className="grow p-6 md:overflow-y-auto md:p-12">{children}</div>
    </div>
  );
}
