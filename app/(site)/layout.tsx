import Image from "next/image";
import Navbar from "@/components/navbar";
import { GridBg } from "@/components/GridBg";

// Chrome for every app route. The front door ("/") sits outside this group and draws its own.
export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="relative min-h-screen">
      <Navbar />
      <GridBg />
      <div className="relative z-10">{children}</div>
      <footer className="w-full mt-8 py-4 px-4 flex flex-col items-center text-xs sm:text-sm border-t border-sky-200 dark:border-sky-800 bg-slate-50 dark:bg-[#0d253f]">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 text-center sm:text-left">
          <Image src="/tmdb_logo.svg" alt="TMDB Logo" height={24} width={24} className="h-6 w-6 flex-shrink-0" />
          <span className="text-slate-700 dark:text-white drop-shadow-sm">
            This application uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.
          </span>
        </div>
      </footer>
    </div>
  );
}
