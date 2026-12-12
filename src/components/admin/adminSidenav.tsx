"use client";
import { PowerIcon, Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";
import { useState } from "react";
import AdminNavLinks from "./adminNavlinks";
import { logout } from "@/src/app/login/actions";

export default function SideNav() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    /* 1. Added 'relative z-50' so the dropdown floats above all page content */
    <div className="relative z-50 flex h-auto  flex-col rounded-md   mx-6 md:mx-0 md:h-[87vh] md:px-2">
      <div className="flex grow flex-col  justify-between mt-3 rounded-md">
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

        {/* 2. Floating Blurry Dropdown on Mobile, Normal Column on Desktop */}
        <div
          className={`absolute left-0 right-0 top-full z-50  grid rounded-xl border border-white/40 bg-white/50 shadow-lg backdrop-blur-md transition-all duration-300 ease-in-out md:static md:mt-0 md:grow md:grid-rows-[1fr]  ${
            isOpen
              ? "grid-rows-[1fr] p-3 opacity-100"
              : "pointer-events-none grid-rows-[0fr] p-0 opacity-0 md:pointer-events-auto"
          }`}
        >
          <nav
            className="flex flex-col gap-2 overflow-hidden md:grow"
            onClick={() => setIsOpen(false)}
          >
            <AdminNavLinks />
            <div className="hidden h-auto grow rounded-md  md:block"></div>

            <button
              type="submit"
              onClick={logout}
              className="flex h-12 items-center justify-center gap-2 rounded-md  p-3 text-sm font-medium text-blue-600 hover:bg-sky-100 md:justify-start  md:p-2 md:px-3"
            >
              <PowerIcon className="w-6 shrink-0" />
              <div className="block text-blue-600">Sign Out</div>
            </button>
          </nav>
        </div>
      </div>
    </div>
  );
}
