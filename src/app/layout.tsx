import "@/src/app/global.css";
import { roboto } from "../components/fonts";
import Link from "next/link";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${roboto.className} antialiased w-dvw h-dvh md:overflow-hidden`}
      >
        <div className=" hidden mb-1 md:flex items-end justify-start rounded-md bg-blue-600 p-6 md:h-[12vh]">
          <Link className="text-2xl font-bold" href="/dashboard">
            <div className=" text-white w-58">
              My Restaurant
              {/* <AcmeLogo /> */}
            </div>
          </Link>
        </div>
        {children}
      </body>
    </html>
  );
}
