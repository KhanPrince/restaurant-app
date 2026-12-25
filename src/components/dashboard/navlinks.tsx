"use client";

import {
  UserGroupIcon,
  HomeIcon,
  DocumentDuplicateIcon,
  MapPinIcon,
  StarIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { useCart } from "@/src/lib/cart-context";

// Map of links to display in the side navigation.
// Depending on the size of the application, this would be stored in a database.
const links = [
  { name: "Home", href: "/dashboard", icon: HomeIcon },
  { name: "Order", href: "/dashboard/order", icon: DocumentDuplicateIcon },
  {
    name: "Reserve Table",
    href: "/dashboard/reserve-table",
    icon: UserGroupIcon,
  },
  { name: "Contact", href: "/dashboard/contact", icon: MapPinIcon },
  { name: "Reviews", href: "/dashboard/reviews", icon: StarIcon },
];

export default function NavLinks() {
  const pathname = usePathname();
  const { totalCount } = useCart();
  return (
    <>
      {links.map((link) => {
        const LinkIcon = link.icon;
        return (
          <Link
            key={link.name}
            href={link.href}
            className={clsx(
              "flex h-12  grow items-center justify-center gap-2 rounded-md  p-2 text-sm font-medium hover:bg-sky-100 text-blue-600 md:flex-none md:justify-start md:p-2 md:px-3",
              {
                "bg-sky-100 text-blue-600": pathname === link.href,
              },
            )}
          >
            <LinkIcon className=" w-6" />
            <p className="block">{link.name}</p>
            {link.name === "Order" && totalCount > 0 && (
              <span className="rounded-full bg-blue-600 px-2 text-xs text-white">
                {totalCount}
              </span>
            )}
          </Link>
        );
      })}
    </>
  );
}
