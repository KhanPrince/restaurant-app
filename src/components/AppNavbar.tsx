"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { Bars3Icon, XMarkIcon, PowerIcon } from "@heroicons/react/24/outline";
import { logout } from "@/src/app/login/actions";
import NavLinksList, { NavSection } from "./NavLinksList";

type SiteStatusProps = {
  canOrder: boolean;
  openNow: boolean;
  paused: boolean;
  message: string | null;
};

export default function AppNavbar({
  section,
  homeHref = "/",
  showSignOut = false,
  siteStatus,
}: {
  section: NavSection;
  homeHref?: string;
  showSignOut?: boolean;
  siteStatus?: SiteStatusProps | null;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);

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
    "h-auto w-24 object-contain brightness-0 invert transition duration-200 hover:brightness-100 hover:invert-0 md:w-32 lg:w-40";

  const statusLabel = siteStatus?.paused
    ? "Orders Paused"
    : siteStatus?.openNow
      ? "Open"
      : "Closed";

  const dotColor = siteStatus?.canOrder
    ? "bg-emerald-400"
    : siteStatus?.paused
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
          <Link href={homeHref} className="inline-flex items-center">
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
        <div className="flex items-center justify-between border-b border-white/20 bg-blue-600 pr-3 md:hidden">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              aria-label="Open Menu"
              className="p-2 text-white transition-colors duration-200 hover:text-black focus:outline-none"
            >
              <Bars3Icon className="h-8 w-8" />
            </button>

            <Link href={homeHref} className="inline-flex items-center">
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

          {siteStatus && (
            <Link
              href="/dashboard"
              className="rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-blue-600 transition-colors duration-200 hover:bg-sky-100 hover:text-black"
            >
              {siteStatus.canOrder ? "Order now" : "View Menu"}
            </Link>
          )}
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
          className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-1/2 min-w-[215px] flex-col border-r border-white/20 bg-blue-600 shadow-2xl transition-transform duration-300 ease-in-out md:static md:h-auto md:w-full md:min-w-0 md:grow md:translate-x-0 md:border-none md:shadow-none ${
            isOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {/* Mobile Drawer Top Bar */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/20 bg-blue-600 md:hidden">
            <Link
              href={homeHref}
              onClick={() => setIsOpen(false)}
              className="inline-flex items-center pl-2"
            >
              <Image
                src="/kp-foods-logo.svg"
                alt="KP Foods Logo"
                width={210}
                height={108}
                priority
                className="h-auto w-20 object-contain brightness-0 invert transition duration-200 hover:brightness-100 hover:invert-0"
              />
            </Link>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close Menu"
              className="p-2 text-white transition-colors duration-200 hover:text-black focus:outline-none"
            >
              <XMarkIcon className="h-7 w-7" />
            </button>
          </div>

          {/* Navigation Links & Right-Side Actions */}
          <nav
            aria-label="Main"
            className="flex w-full grow flex-col items-stretch justify-start gap-2 overflow-y-auto p-4 md:flex-row md:items-center md:overflow-visible md:p-0 md:py-2"
            onClick={() => setIsOpen(false)}
          >
            {/* Full-Width Stacked Pills on Mobile, Centered Wrapping Pills on Desktop */}
            <div className="flex w-full flex-col items-stretch gap-1.5 md:flex-1 md:flex-row md:flex-wrap md:items-center md:justify-center md:gap-2">
              <NavLinksList section={section} />
            </div>

            {/* Right-Side Slot: Public Status + CTA OR Sign Out Button */}
            {(siteStatus || showSignOut) && (
              <div className="mt-auto flex w-full shrink-0 flex-col gap-2 pt-4 md:mt-0 md:w-auto md:flex-row md:items-center md:gap-3 md:pt-0">
                {siteStatus && (
                  <>
                    <span
                      title={siteStatus.message ?? "Accepting online orders"}
                      className="inline-flex w-full items-center justify-start gap-2 rounded-full bg-blue-700/80 px-3.5 py-2 text-xs font-medium text-white md:w-auto md:py-1.5"
                    >
                      <span className={`h-2 w-2 rounded-full ${dotColor}`} />
                      {statusLabel}
                    </span>

                    <Link
                      href="/dashboard"
                      className="w-full rounded-full bg-white px-4 py-2 text-center text-sm font-semibold text-blue-600 transition-colors duration-200 hover:bg-sky-100 hover:text-black md:w-auto"
                    >
                      {siteStatus.canOrder ? "Order now" : "View Menu"}
                    </Link>
                  </>
                )}

                {showSignOut && (
                  <button
                    type="button"
                    onClick={() => logout()}
                    className="flex w-full items-center justify-start gap-2.5 rounded-full px-3.5 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-sky-100 hover:text-black md:w-auto"
                  >
                    <PowerIcon className="h-5 w-5 shrink-0" />
                    <span>Sign Out</span>
                  </button>
                )}
              </div>
            )}
          </nav>
        </aside>
      </div>
    </header>
  );
}
