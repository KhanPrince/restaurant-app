import SiteNav from "@/src/components/site/SiteNav";
import SiteFooter from "@/src/components/site/SiteFooter";

export const dynamic = "force-dynamic";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col  bg-slate-50/50">
      <SiteNav />
      <div className="grow">{children}</div>
      <SiteFooter />
    </div>
  );
}
