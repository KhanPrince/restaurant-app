"use client";

import { PowerIcon, Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";
import { useState, useEffect, useRef } from "react";
import { logout } from "@/src/app/login/actions";
import Image from "next/image";
import Link from "next/link";

export default function SideNav({
  children,
  showSignOut = true,
  homeHref = "/dashboard",
}: {
  children: React.ReactNode;
  showSignOut?: boolean;
  homeHref?: string;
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

          // Always show header near the very top of the page
          if (currentScrollY <= 60) {
            setIsVisible(true);
          } else if (currentScrollY > lastScrollY.current + 6 && !isOpen) {
            // Scrolling down: hide header
            setIsVisible(false);
          } else if (currentScrollY < lastScrollY.current - 6) {
            // Scrolling up: immediately reveal header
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

  return (
    <div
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
        <div className="flex items-center gap-2 border-b border-white/20 bg-blue-600 md:hidden">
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

        {/* Mobile Dark Backdrop */}
        {isOpen && (
          <div
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs transition-opacity md:hidden"
            aria-hidden="true"
          />
        )}

        {/* Sideways Slide-Out Drawer (Mobile) + Desktop Bar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-72 flex-col bg-blue-600 transition-transform duration-300 ease-in-out md:static md:h-auto md:w-full md:grow md:translate-x-0 ${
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
                className={logoClass}
              />
            </Link>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close Menu"
              className="p-2 text-white hover:text-black focus:outline-none "
            >
              <XMarkIcon className="h-8 w-8" />
            </button>
          </div>

          {/* Navigation Links & Sign Out */}
          <nav
            className="flex w-full grow flex-col items-start justify-start gap-2 overflow-y-auto p-6 md:flex-row md:items-center md:overflow-visible md:p-0 md:py-2"
            onClick={() => setIsOpen(false)}
          >
            <div className="flex w-full flex-col items-start gap-2 md:flex-1 md:flex-row md:items-center md:justify-center">
              {children}
            </div>

            {showSignOut && (
              <div className="mt-auto shrink-0 pt-4 md:mt-0 md:pt-0">
                <button
                  type="button"
                  onClick={() => logout()}
                  className="flex h-12 w-full items-center text-white transition-colors duration-200      grow  justify-center gap-2 rounded-full  py-2 px-3   text-sm font-medium   hover:bg-sky-100  hover:text-black md:flex-none md:justify-start "
                >
                  <PowerIcon className="w-6 shrink-0" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </nav>
        </aside>
      </div>
    </div>
  );
}
