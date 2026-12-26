"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { useOptionalCart } from "@/src/lib/cart-context";
import {
  HomeIcon,
  ClipboardDocumentListIcon,
  TruckIcon,
  PencilSquareIcon,
  PlusCircleIcon,
  UsersIcon,
  ClockIcon,
  CalendarDaysIcon,
  StarIcon,
  BookOpenIcon,
  InformationCircleIcon,
  PhoneIcon,
  UserGroupIcon,
  DocumentDuplicateIcon,
  MapPinIcon,
} from "@heroicons/react/24/outline";

export type NavSection = "site" | "dashboard" | "admin";

type LinkEntry = {
  name: string;
  href: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
};

const NAV_CONFIG: Record<NavSection, LinkEntry[]> = {
  site: [
    { name: "Menu", href: "/dashboard", icon: BookOpenIcon },
    {
      name: "Reserve a table",
      href: "/dashboard/reserve-table",
      icon: CalendarDaysIcon,
    },
    { name: "Reviews", href: "/dashboard/reviews", icon: StarIcon },
    { name: "About", href: "/about", icon: InformationCircleIcon },
    { name: "Contact", href: "/contact", icon: PhoneIcon },
  ],
  dashboard: [
    { name: "Home", href: "/dashboard", icon: HomeIcon },
    { name: "Order", href: "/dashboard/order", icon: DocumentDuplicateIcon },
    {
      name: "Reserve Table",
      href: "/dashboard/reserve-table",
      icon: UserGroupIcon,
    },
    { name: "Contact", href: "/dashboard/contact", icon: MapPinIcon },
    { name: "Reviews", href: "/dashboard/reviews", icon: StarIcon },
  ],
  admin: [
    { name: "Admin", href: "/admin", icon: HomeIcon },
    { name: "Orders", href: "/admin/orders", icon: ClipboardDocumentListIcon },
    { name: "Delivery", href: "/admin/delivery", icon: TruckIcon },
    { name: "Edit Menu", href: "/admin/menu", icon: PencilSquareIcon },
    { name: "Toppings", href: "/admin/toppings", icon: PlusCircleIcon },
    { name: "Customers", href: "/admin/customers", icon: UsersIcon },
    { name: "Hours", href: "/admin/hours", icon: ClockIcon },
    {
      name: "Reservations",
      href: "/admin/reservations",
      icon: CalendarDaysIcon,
    },
    { name: "Reviews", href: "/admin/reviews", icon: StarIcon },
  ],
};

export default function NavLinksList({ section }: { section: NavSection }) {
  const pathname = usePathname();
  const cart = useOptionalCart();
  const totalCount = cart?.totalCount ?? 0;
  const links = NAV_CONFIG[section];

  return (
    <>
      {links.map((link) => {
        const LinkIcon = link.icon;
        const isActive = pathname === link.href;

        return (
          <Link
            key={link.href}
            href={link.href}
            className={clsx(
              "flex w-full items-center justify-start gap-2.5 rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-200 md:w-auto",
              isActive
                ? "bg-sky-100 text-black"
                : "text-white hover:bg-sky-100 hover:text-black",
            )}
          >
            <LinkIcon className="h-5 w-5 shrink-0" />
            <span className="truncate">{link.name}</span>

            {/* Live Cart Item Count Badge on Dashboard "Order" Link */}
            {section === "dashboard" &&
              link.name === "Order" &&
              totalCount > 0 && (
                <span
                  className={clsx(
                    "ml-auto rounded-full px-2 py-0.5 text-xs font-bold md:ml-0",
                    isActive
                      ? "bg-blue-600 text-white"
                      : "bg-white text-blue-600",
                  )}
                >
                  {totalCount}
                </span>
              )}
          </Link>
        );
      })}
    </>
  );
}
