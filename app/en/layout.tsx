import type { Metadata } from "next"
import Link from "next/link"
import SiteAnalytics from "@/components/SiteAnalytics"
import { SITE_URL } from "@/lib/site"
import { ENGLISH_SITE_NAME } from "./content"
import "../globals.css"

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  icons: { icon: "/favicon.svg" },
}

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
}

export default function EnglishLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-slate-900">
        <SiteAnalytics />
        <header className="border-b border-slate-200">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-3 sm:px-6">
            <Link href="/en" className="inline-flex min-h-11 items-center text-base font-bold">
              {ENGLISH_SITE_NAME}
            </Link>
            <nav aria-label="Service areas" className="flex flex-wrap items-center gap-x-4 text-sm">
              <Link href="/en/icheon" className="inline-flex min-h-11 items-center hover:underline">Icheon</Link>
              <Link href="/en/yeoju" className="inline-flex min-h-11 items-center hover:underline">Yeoju</Link>
              <Link href="/en/gwangju" className="inline-flex min-h-11 items-center hover:underline">Gwangju-si</Link>
            </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  )
}
