import AppNavbar from "@/src/components/AppNavbar";
import StoreNotice from "@/src/components/dashboard/StoreNotice";
import { CartProvider } from "@/src/lib/cart-context";

export const dynamic = "force-dynamic";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CartProvider>
      <div className="flex min-h-dvh flex-col">
        <AppNavbar
          section="dashboard"
          homeHref="/dashboard"
          showSignOut={false}
        />

        <main className="grow">
          <StoreNotice />
          {children}
        </main>
      </div>
    </CartProvider>
  );
}
