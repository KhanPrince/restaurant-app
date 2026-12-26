import NavLinks from "@/src/components/dashboard/navlinks";

import StoreNotice from "@/src/components/dashboard/StoreNotice";
import SideNav from "@/src/components/sidenav";
import { CartProvider } from "@/src/lib/cart-context";

export const dynamic = "force-dynamic";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <div className="flex min-h-dvh flex-col">
        <SideNav>
          <NavLinks />
        </SideNav>
        <main className="grow p-2">
          <StoreNotice />
          {children}
        </main>
      </div>
    </CartProvider>
  );
}
