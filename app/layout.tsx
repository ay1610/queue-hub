import type { Metadata } from "next";
import "./globals.css";
import { Archivo } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { Providers } from "@/components/providers";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import HolyLoader from "holy-loader";

// The brand face. Its width axis gives the condensed display cut and the normal-width text cut from one family.
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Queue Hub",
  description: "Your smart, self-hosted watchlist and movie info hub.",
};

// App chrome (navbar, background, footer) lives in app/(site)/layout.tsx; the front door at "/" draws its own.
export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={archivo.variable} suppressHydrationWarning>
      <body className="min-h-screen">
        <HolyLoader color="linear-gradient(to right, #38bdf8, #0ea5e9)" height="4px" speed={250} showSpinner />
        <Providers>
          <ReactQueryDevtools initialIsOpen={false} />
          {children}
          <Analytics />
          <SpeedInsights />
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
