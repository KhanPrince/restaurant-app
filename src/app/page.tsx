import { ArrowRightIcon } from "@heroicons/react/24/outline";
import Image from "next/image";
import Link from "next/link";

export default function Page() {
  return (
    <main className="flex min-h-screen flex-col">
      {/* Header */}
      <div className="   flex   bg-blue-600  ">
        <Link className="   font-bold" href="/dashboard">
          <div
            className="  items-baseline flex flex-row  
             text-white px-6  py-1"
          >
            <Image
              src="/kp-foods-logo.svg"
              alt="KP Foods Logo"
              width={210}
              height={108}
              priority
              className=" w-24 md:w-32 lg:w-40 h-auto object-contain "
            />
          </div>
        </Link>
      </div>

      {/* Body */}
      <div className="mt-4 flex grow flex-col gap-4 md:flex-row">
        <Link
          href="/dashboard"
          className="flex items-center gap-5 self-start rounded-lg bg-blue-500 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-400 md:text-base"
        >
          <span>homepage</span> <ArrowRightIcon className="w-5 md:w-6" />
        </Link>
        <Link
          href="/admin"
          className="flex items-center gap-5 self-start rounded-lg bg-blue-500 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-400 md:text-base"
        >
          <span>admin page</span> <ArrowRightIcon className="w-5 md:w-6" />
        </Link>
      </div>
    </main>
  );
}
