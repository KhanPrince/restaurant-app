"use client";
import NavLinks from "@/src/components/dashboard/navlinks";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";
import { useState } from "react";

export default function SideNav() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative z-50 mx-6 flex h-auto flex-col rounded-md md:mx-0 md:h-[87vh] md:px-2">
      <div className="mt-3 flex grow flex-col justify-between rounded-md">
        {/* Mobile Header Bar */}
        <div className="flex items-center justify-between rounded-xl border-b border-white/20 bg-blue-600 p-2 md:hidden">
          <span className="text-lg font-bold text-white">My Restaurant</span>

          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle Menu"
            className="rounded-md p-2 text-white transition-colors duration-200 hover:bg-blue-500 focus:outline-none"
          >
            <div className="transition-transform duration-300 ease-in-out">
              {isOpen ? (
                <XMarkIcon className="h-6 w-6 rotate-90" />
              ) : (
                <Bars3Icon className="h-6 w-6 rotate-0" />
              )}
            </div>
          </button>
        </div>

        {/* Frosted-Glass Container: Active on both mobile dropdown and desktop sidebar */}
        <div
          className={`absolute left-0 right-0 top-full z-50 grid rounded-xl border border-white/40 bg-white/50 shadow-lg backdrop-blur-md transition-all duration-300 ease-in-out md:static md:mt-0 md:grow md:grid-rows-[1fr] md:p-3 md:opacity-100 ${
            isOpen
              ? "grid-rows-[1fr] p-3 opacity-100"
              : "pointer-events-none grid-rows-[0fr] p-0 opacity-0 md:pointer-events-auto"
          }`}
        >
          <nav
            className="flex flex-col gap-2 overflow-hidden md:grow"
            onClick={() => setIsOpen(false)}
          >
            <NavLinks />
            {/* Made spacer translucent so the frosted glass effect stays visible */}
            <div className="hidden h-auto grow rounded-md  md:block"></div>
          </nav>
        </div>
      </div>
    </div>
  );
}
