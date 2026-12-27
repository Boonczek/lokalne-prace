import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-jakarta",
});

const bricolage = Bricolage_Grotesque({
  subsets: ["latin", "latin-ext"],
  variable: "--font-bricolage",
});

export const metadata: Metadata = {
  title: {
    default: "Lokalne Prace",
    template: "%s · Lokalne Prace",
  },
  description: "Lokalna tablica drobnych zleceń: ogród, sprzątanie, naprawy, kosmetyka i inne prace.",
  applicationName: "Lokalne Prace",
  appleWebApp: {
    capable: true,
    title: "Lokalne Prace",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#065f46",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pl" className={`${jakarta.variable} ${bricolage.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-stone-50 font-sans text-stone-900">
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
