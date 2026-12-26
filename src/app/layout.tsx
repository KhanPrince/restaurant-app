import "@/src/app/global.css";
import { roboto } from "../components/fonts";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${roboto.className} antialiased w-dvw h-dvh `}>
        {children}
      </body>
    </html>
  );
}
