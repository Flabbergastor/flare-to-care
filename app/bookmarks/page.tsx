import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { BookmarksClient } from "@/components/bookmarks/BookmarksClient"
import { Bookmark } from "lucide-react"

export const dynamic = "force-dynamic"

export default function BookmarksPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-1 py-8 md:py-12">
        <div className="container max-w-4xl mx-auto px-4 md:px-8 space-y-6">
          <div className="lavender-hero-banner p-6 sm:p-8 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#120d1d] text-xs font-extrabold border-2 border-[#120d1d]/15">
              <Bookmark className="h-3.5 w-3.5 text-[#4c1d95]" />
              Quick Access
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl">
              Saved Restrooms
            </h1>
            <p className="text-sm sm:text-base font-semibold max-w-xl">
              Your bookmarked restrooms for quick directions when you&apos;re on the go.
            </p>
          </div>

          <BookmarksClient />
        </div>
      </main>
      <Footer />
    </div>
  )
}
