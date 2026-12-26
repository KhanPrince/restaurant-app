"use client";

import {
  CalendarDaysIcon,
  ClipboardDocumentListIcon,
  ClockIcon,
  HomeIcon,
  PencilSquareIcon,
  PlusCircleIcon,
  StarIcon,
  TruckIcon,
  UsersIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

// Map of links to display in the side navigation.
// Depending on the size of the application, this would be stored in a database.
const links = [
  { name: "Admin", href: "/admin", icon: HomeIcon },
  { name: "Orders", href: "/admin/orders", icon: ClipboardDocumentListIcon },
  { name: "Delivery", href: "/admin/delivery", icon: TruckIcon },
  {
    name: "Edit Menu",
    href: "/admin/menu",
    icon: PencilSquareIcon,
  },
  { name: "Toppings", href: "/admin/toppings", icon: PlusCircleIcon },
  { name: "Customers", href: "/admin/customers", icon: UsersIcon },
  { name: "Hours", href: "/admin/hours", icon: ClockIcon },
  { name: "Reservations", href: "/admin/reservations", icon: CalendarDaysIcon },
  { name: "Reviews", href: "/admin/reviews", icon: StarIcon },
];

export default function AdminNavLinks() {
  const pathname = usePathname();
  return (
    <>
      {links.map((link) => {
        const LinkIcon = link.icon;
        return (
          <Link
            key={link.name}
            href={link.href}
            className={clsx(
              "flex   grow items-center justify-center gap-2 rounded-full  py-2 px-3   text-sm font-medium   hover:bg-sky-100  hover:text-black md:flex-none md:justify-start ",
              {
                "bg-sky-100 text-black": pathname === link.href,
              },
            )}
          >
            <LinkIcon className=" w-6" />
            <p className="block">{link.name}</p>
          </Link>
        );
      })}
    </>
  );
}
