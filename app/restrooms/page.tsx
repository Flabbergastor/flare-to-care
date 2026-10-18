"use client"

import Link from "next/link"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { RestroomList } from "@/components/restrooms/RestroomList"
import { MapPin, Bookmark, Plus } from "lucide-react"

export default function RestroomsPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />

      <main className="flex-1 py-8 md:py-12">
        <div className="container max-w-5xl mx-auto px-4 md:px-8 space-y-6">
          <div className="lavender-hero-banner p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#120d1d] text-xs font-extrabold border-2 border-[#120d1d]/15">
                <MapPin className="h-3.5 w-3.5 text-[#4c1d95]" />
                Emergency Restroom Locator
              </div>
              <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl">
                Restroom Finder
              </h1>
              <p className="text-sm sm:text-base font-semibold max-w-xl">
                Find the closest accessible, single-stall, and public restrooms near you in seconds.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href="/bookmarks"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-[#120d1d] border-2 border-[#120d1d]/25 hover:bg-white/90 text-xs font-extrabold"
              >
                <Bookmark className="h-3.5 w-3.5" />
                Saved Restrooms
              </Link>
              <Link
                href="/restrooms/new"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#120d1d] text-[#d9c8fa] hover:bg-[#241a38] text-xs font-extrabold border-2 border-[#120d1d]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add a Restroom
              </Link>
            </div>
          </div>

          <RestroomList />
        </div>
      </main>

      <Footer />
    </div>
  )
}
