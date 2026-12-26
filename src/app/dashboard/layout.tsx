import NavLinks from "@/src/components/dashboard/navlinks";
import RestaurantBanner from "@/src/components/dashboard/RestaurantBanner";
import SideNav from "@/src/components/sidenav";
import { CartProvider } from "@/src/lib/cart-context";

// src/app/(dashboard)/layout.tsx
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <div className="flex min-h-dvh flex-col">
        <SideNav showSignOut={false}>
          <NavLinks />
        </SideNav>
        <main className=" grow p-3 md:p-6">
          <RestaurantBanner />
          {children}
        </main>
      </div>
    </CartProvider>
  );
}
