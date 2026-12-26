"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";

const LINKS = [
  { href: "/dashboard", label: "Menu" },
  { href: "/dashboard/reserve-table", label: "Reserve a table" },
  { href: "/dashboard/reviews", label: "Reviews" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function NavClient({
  canOrder,
  openNow,
  paused,
  message,
}: {
  canOrder: boolean;
  openNow: boolean;
  paused: boolean;
  message: string | null;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);
  const pathname = usePathname();

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentScrollY = window.scrollY;

          if (currentScrollY <= 60) {
            setIsVisible(true);
          } else if (currentScrollY > lastScrollY.current + 6 && !isOpen) {
            setIsVisible(false);
          } else if (currentScrollY < lastScrollY.current - 6) {
            setIsVisible(true);
          }

          lastScrollY.current = currentScrollY;
          ticking = false;
        });

        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isOpen]);

  const logoClass =
    "h-auto w-18 object-contain brightness-0 invert transition duration-200 hover:brightness-100 hover:invert-0 md:w-24 lg:w-32";

  // Compact status badge derived from getRestaurantStatus()
  const statusLabel = paused ? "Orders Paused" : openNow ? "Open" : "Closed";
  const dotColor = canOrder
    ? "bg-emerald-400"
    : paused
      ? "bg-amber-400"
      : "bg-rose-400";

  return (
    <header
      className={`sticky top-0 z-40 flex w-full flex-col bg-blue-600 shadow-md transition-transform duration-300 ease-in-out ${
        isVisible || isOpen ? "transform-none" : "-translate-y-full"
      }`}
    >
      <div className="flex flex-col md:flex-row md:items-center md:px-6">
        {/* Desktop Logo */}
        <div className="hidden shrink-0 md:block">
          <Link href="/" className="inline-flex items-center">
            <Image
              src="/kp-foods-logo.svg"
              alt="KP Foods Logo"
              width={210}
              height={108}
              priority
              className={logoClass}
            />
          </Link>
        </div>

        {/* Mobile Header Bar */}
        <div className="flex items-center justify-between border-b border-white/20 bg-blue-600 px-3 md:hidden">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              aria-label="Open Menu"
              className="p-2 text-white transition-colors duration-200 hover:text-black focus:outline-none"
            >
              <Bars3Icon className="h-8 w-8 " />
            </button>

            <Link href="/" className="inline-flex items-center">
              <Image
                src="/kp-foods-logo.svg"
                alt="KP Foods Logo"
                width={210}
                height={108}
                priority
                className={logoClass}
              />
            </Link>
          </div>
          <div className="flex flex-row gap-3">
            {" "}
            <span
              title={message ?? "Accepting online orders"}
              className="inline-flex items-center gap-1.5 rounded-full  px-3 py-1 text-xs font-medium text-white "
            >
              <span className={`h-2 w-2 rounded-full ${dotColor}`} />
              {statusLabel}
            </span>
            <Link
              href="/dashboard"
              className="rounded-full border border-white/20 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-50 hover:text-black "
            >
              {canOrder ? "Order now" : "View Menu"}
            </Link>
          </div>
        </div>

        {/* Mobile Dark Backdrop */}
        {isOpen && (
          <div
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs transition-opacity md:hidden"
            aria-hidden="true"
          />
        )}

        {/* Sideways Slide-Out Drawer (Left edge to midway right) + Desktop Bar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-1/2 min-w-50 flex-col border-r border-white/20 bg-blue-600 shadow-2xl transition-transform duration-300 ease-in-out md:static md:h-auto md:w-full md:min-w-0 md:grow md:translate-x-0 md:border-none md:shadow-none ${
            isOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {/* Mobile Drawer Top Bar */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/20 bg-blue-600 md:hidden">
            <Link
              href="/"
              onClick={() => setIsOpen(false)}
              className="inline-flex items-center pl-2"
            >
              <Image
                src="/kp-foods-logo.svg"
                alt="KP Foods Logo"
                width={210}
                height={108}
                priority
                className={logoClass}
              />
            </Link>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close Menu"
              className="p-2 text-white focus:outline-none hover:text-black"
            >
              <XMarkIcon className="h-8 w-8" />
            </button>
          </div>

          {/* Navigation Links & Status + Order CTA */}
          <nav
            aria-label="Main"
            className="flex w-full grow flex-col items-start justify-start gap-2 overflow-y-auto p-4 md:flex-row md:items-center md:overflow-visible md:p-0 md:py-2"
            onClick={() => setIsOpen(false)}
          >
            {/* Centered Links on Desktop, Stacked Left-Aligned in Mobile Drawer */}
            <div className="flex w-full flex-col items-start gap-2 md:flex-1 md:flex-row md:items-center md:justify-center md:gap-5">
              {LINKS.map((l) => {
                const isActive = pathname === l.href;
                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    className={`w-full   rounded-full px-3 py-2 text-sm font-medium transition-colors duration-200 md:w-auto ${
                      isActive
                        ? "text-black bg-white"
                        : "text-white hover:text-black hover:bg-white"
                    }`}
                  >
                    {l.label}
                  </Link>
                );
              })}
            </div>

            {/* Live Status Pill & Action Button */}
            <div className="mt-auto flex w-full flex-col gap-2.5 pt-4 md:mt-0 md:w-auto md:flex-row md:items-center md:gap-3 md:pt-0">
              <span
                title={message ?? "Accepting online orders"}
                className="inline-flex items-center gap-1.5 rounded-full  px-3 py-1 text-xs font-medium text-white "
              >
                <span className={`h-2 w-2 rounded-full ${dotColor}`} />
                {statusLabel}
              </span>

              <Link
                href="/dashboard"
                className="rounded-full border border-white/20  px-4 py-2 text-center text-sm font-semibold text-white transition-colors duration-200 hover:bg-white hover:text-black"
              >
                {canOrder ? "Order now" : "View Menu"}
              </Link>
            </div>
          </nav>
        </aside>
      </div>
    </header>
  );
}
