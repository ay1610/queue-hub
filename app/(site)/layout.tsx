import Navbar from "@/components/navbar";
import { SiteFooter } from "@/components/chrome/site-footer";

// Chrome for every app route. The front door ("/") sits outside this group and draws its own.
export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </div>
  );
}
