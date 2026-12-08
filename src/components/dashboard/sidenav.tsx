import Link from "next/link";
import NavLinks from "@/src/components/dashboard/navlinks";
// import AcmeLogo from "@/app/ui/acme-logo";
import { PowerIcon } from "@heroicons/react/24/outline";
// import { signOut } from "@/app/auth";

export default function SideNav() {
  return (
    <div className="flex h-[10vh] md:h-[87vh] flex-col px-3 py-4 md:px-2 bg-slate-100 rounded-md">
      <div className="flex grow flex-row justify-between space-x-2 md:flex-col md:space-x-0 md:space-y-2">
        <NavLinks w-6 />
        <div className="hidden h-auto w-6 md:w-full grow rounded-md bg-gray-50 md:block"></div>

        <button className="flex h-12 w-6 md:w-full grow items-center justify-center gap-2 rounded-md bg-gray-50 p-3 text-sm font-medium hover:bg-sky-100 text-blue-600 md:flex-none md:justify-start md:p-2 md:px-3">
          <PowerIcon className="w-6" />
          <div className="hidden md:block text-blue-600">Sign Out</div>
        </button>
        {/* <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/" });
          }}
        >
          <button className="flex h-[48px] w-full grow items-center justify-center gap-2 rounded-md bg-gray-50 p-3 text-sm font-medium hover:bg-sky-100 hover:text-blue-600 md:flex-none md:justify-start md:p-2 md:px-3">
            <PowerIcon className="w-6" />
            <div className="hidden md:block">Sign Out</div>
          </button>
        </form> */}
      </div>
    </div>
  );
}
