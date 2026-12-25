import NavLinks from "@/src/components/dashboard/navlinks";
import RestaurantBanner from "@/src/components/dashboard/RestaurantBanner";
import SideNav from "@/src/components/sidenav";
import { CartProvider } from "@/src/lib/cart-context";

export const dynamic = "force-dynamic";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <div className="flex h-screen flex-col md:flex-row md:overflow-hidden">
        <div className="w-full h-[10vh]  flex-none md:w-64">
          <SideNav title="My Restaurant" showSignOut={false}>
            <NavLinks />
          </SideNav>
        </div>
        <div className="  grow p-6 md:overflow-y-auto md:p-12">
          <RestaurantBanner />
          {children}
        </div>
      </div>
    </CartProvider>
  );
}
