import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { MapPin, ArrowRight, LayoutDashboard, Activity } from "lucide-react"

export default function RestroomsPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />

      <main className="flex-1 py-12 md:py-24 flex items-center justify-center">
        <div className="container max-w-xl mx-auto px-4 text-center">
          <div className="editorial-card p-8 sm:p-10 space-y-6">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#d9c8fa] text-[#120d1d] border-2 border-[#9366e8] shadow-[0_3px_0_0_#9366e8]">
              <MapPin className="h-7 w-7" />
            </div>

            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary text-foreground text-xs font-extrabold border border-border">
                Feature Update
              </span>
              <h1 className="font-editorial text-3xl sm:text-4xl text-foreground">
                Restroom Finder Temporarily Offline
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground font-medium leading-relaxed max-w-md mx-auto">
                The Restroom Finder feature is temporarily paused while we perform directory updates. All other daily tools, tracking, and scanners remain fully active on your device.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Button asChild size="lg" className="rounded-xl font-extrabold">
                <Link href="/dashboard">
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                  Go to Dashboard
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-xl font-extrabold border-2">
                <Link href="/tracker">
                  <Activity className="mr-2 h-4 w-4 text-[#4c1d95] dark:text-[#d9c8fa]" />
                  Symptom Tracker
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
