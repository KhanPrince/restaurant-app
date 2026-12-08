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
        <Link
          className="mb-1 flex h-[8vh] items-end justify-start rounded-md bg-blue-600 p-4 md:h-[12vh]"
          href="/dashboard"
        >
          <div className="w-32 text-white md:w-40">
            My Restaurant
            {/* <AcmeLogo /> */}
          </div>
        </Link>
        {children}
      </body>
    </html>
  );
}
