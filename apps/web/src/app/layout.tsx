import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import SiteNav from "@/components/SiteNav";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "DocIntel — Document Intelligence",
    template: "%s · DocIntel",
  },
  description:
    "Upload invoices and business documents, extract structured fields, validate them, and search across your archive.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full`}>
      <body className="flex min-h-full flex-col antialiased">
        <SiteNav />
        <div className="flex-1">{children}</div>
        <footer className="border-t border-slate-200/80 bg-white/60">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p>DocIntel — extraction, validation, and search for business documents.</p>
            <p className="font-mono text-[11px] text-slate-400">
              FastAPI · PostgreSQL · Next.js
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
