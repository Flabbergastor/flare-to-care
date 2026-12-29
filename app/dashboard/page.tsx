"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import {
  ArrowRight,
  Plus,
  Search,
  Camera,
  ChefHat,
  Activity,
  Utensils,
  FileText,
  Heart,
  Stethoscope,
} from "lucide-react"

interface LocalStats {
  symptomCount: number
  mealCount: number
  infusionCount: number
  labCount: number
  triggerCount: number
}

export default function DashboardPage() {
  const [stats, setStats] = useState<LocalStats>({
    symptomCount: 0,
    mealCount: 0,
    infusionCount: 0,
    labCount: 0,
    triggerCount: 17,
  })

  useEffect(() => {
    try {
      const symptomLogs = JSON.parse(localStorage.getItem("symptomLogs") || "[]")
      const meals = JSON.parse(localStorage.getItem("meals") || "[]")
      const infusions = JSON.parse(localStorage.getItem("infusions") || "[]")
      const labResults = JSON.parse(localStorage.getItem("labResults") || "[]")
      const triggers = JSON.parse(localStorage.getItem("trigger_blocklist") || "null")

      setStats({
        symptomCount: Array.isArray(symptomLogs) ? symptomLogs.length : 0,
        mealCount: Array.isArray(meals) ? meals.length : 0,
        infusionCount: Array.isArray(infusions) ? infusions.length : 0,
        labCount: Array.isArray(labResults) ? labResults.length : 0,
        triggerCount: Array.isArray(triggers) ? triggers.length : 17,
      })
    } catch {
      // Ignore storage read errors
    }
  }, [])

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />

      <main className="flex-1 py-5 sm:py-8 md:py-12">
        <div className="container max-w-6xl mx-auto px-4 md:px-8 space-y-6 sm:space-y-8">
          <div className="lavender-hero-banner p-4 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#120d1d] text-xs font-extrabold border-2 border-[#120d1d]/15">
                <Heart className="h-3.5 w-3.5 text-[#4c1d95] fill-current" />
                Your Partner in Remission
              </div>
              <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl">
                Welcome back
              </h1>
              <p className="text-sm sm:text-base font-semibold max-w-xl">
                Scan a label, swap a recipe, or log how you feel today.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => window.dispatchEvent(new CustomEvent("open-site-search"))}
                className="bg-white text-[#120d1d] border-2 border-[#120d1d]/25 hover:bg-white/90 text-xs font-extrabold rounded-xl"
              >
                <Search className="h-3.5 w-3.5 mr-1.5" />
                Search (Ctrl+K)
              </Button>
              <Button
                asChild
                className="bg-[#120d1d] text-[#d9c8fa] hover:bg-[#241a38] text-xs font-extrabold rounded-xl border-2 border-[#120d1d]"
              >
                <Link href="/tracker">
                  <Plus className="h-3.5 w-3.5 mr-1.5" />
                  Log Symptoms
                </Link>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 min-[680px]:grid-cols-3 min-[1020px]:grid-cols-5 gap-3 sm:gap-4">
            {[
              { label: "Symptom Logs", value: stats.symptomCount, href: "/tracker" },
              { label: "Logged Meals", value: stats.mealCount, href: "/diet" },
              { label: "Med Reminders", value: stats.infusionCount, href: "/tracker" },
              { label: "Lab Results", value: stats.labCount, href: "/reports" },
              { label: "Saved Triggers", value: stats.triggerCount, href: "/scanner" },
            ].map((stat) => (
              <Link
                key={stat.label}
                href={stat.href}
                className="editorial-card editorial-card-interactive p-4 flex flex-col justify-between group last:col-span-2 min-[680px]:last:col-span-1"
              >
                <span className="text-xs font-extrabold text-foreground">{stat.label}</span>
                <div className="flex items-baseline justify-between mt-2">
                  <span className="font-editorial text-2xl sm:text-3xl font-bold text-foreground">
                    {stat.value}
                  </span>
                  <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-[#d9c8fa] text-[#120d1d]">
                    Open →
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Primary Tools */}
          <section className="space-y-4">
            <h2 className="font-editorial text-2xl sm:text-3xl text-foreground">
              Quick Tools
            </h2>

            <div className="grid grid-cols-1 min-[700px]:grid-cols-2 min-[1040px]:grid-cols-3 gap-4 sm:gap-5">
              <div className="editorial-card editorial-card-interactive p-6 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-border pb-3">
                    <span className="h-10 w-10 rounded-xl bg-[#d9c8fa] text-[#120d1d] border-2 border-[#a882f0] flex items-center justify-center">
                      <Camera className="h-5 w-5" />
                    </span>
                    <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-[#d9c8fa] text-[#120d1d]">
                      {stats.triggerCount} Triggers Watched
                    </span>
                  </div>
                  <h3 className="font-editorial text-2xl text-foreground">
                    Food Label Scanner
                  </h3>
                  <p className="text-sm text-foreground font-medium leading-snug">
                    Snap a photo of any ingredient label or restaurant menu to highlight hidden gut triggers.
                  </p>
                </div>
                <Button asChild className="w-full font-extrabold rounded-xl">
                  <Link href="/scanner">
                    Open Label Scanner
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>

              <div className="editorial-card editorial-card-interactive p-6 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-border pb-3">
                    <span className="h-10 w-10 rounded-xl bg-[#d9c8fa] text-[#120d1d] border-2 border-[#a882f0] flex items-center justify-center">
                      <ChefHat className="h-5 w-5" />
                    </span>
                    <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-[#d9c8fa] text-[#120d1d]">
                      Instant Swaps
                    </span>
                  </div>
                  <h3 className="font-editorial text-2xl text-foreground">
                    Recipe Swapper
                  </h3>
                  <p className="text-sm text-foreground font-medium leading-snug">
                    Paste any recipe or ingredient list to swap garlic, onion, dairy, and wheat for gentle options.
                  </p>
                </div>
                <Button asChild className="w-full font-extrabold rounded-xl">
                  <Link href="/compiler">
                    Open Recipe Swapper
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>

              <div className="editorial-card editorial-card-interactive p-6 flex flex-col justify-between space-y-5 min-[700px]:col-span-2 min-[1040px]:col-span-1">
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-border pb-3">
                    <span className="h-10 w-10 rounded-xl bg-[#d9c8fa] text-[#120d1d] border-2 border-[#a882f0] flex items-center justify-center">
                      <Stethoscope className="h-5 w-5" />
                    </span>
                    <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-[#d9c8fa] text-[#120d1d]">
                      Nearby Care
                    </span>
                  </div>
                  <h3 className="font-editorial text-2xl text-foreground">
                    Care &amp; Wellness Directory
                  </h3>
                  <p className="text-sm text-foreground font-medium leading-snug">
                    Find nearby GI doctors, dietitians, therapists, acupuncturists, and PTs ranked by distance.
                  </p>
                </div>
                <Button asChild className="w-full font-extrabold rounded-xl">
                  <Link href="/directory">
                    Open Care Directory
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="font-editorial text-2xl sm:text-3xl text-foreground">
              Daily Health Tracking
            </h2>

            <div className="grid grid-cols-1 min-[780px]:grid-cols-3 gap-4 sm:gap-5">
              {[
                {
                  icon: Activity,
                  title: "Symptom & Med Tracker",
                  desc: "Log daily pain, energy, and flare triggers alongside infusion reminders.",
                  href: "/tracker",
                  cta: "Open Tracker",
                },
                {
                  icon: Utensils,
                  title: "Color Diet Meal Log",
                  desc: "Plan and log meals using Green (Remission), Yellow (Recovery), and White (Active Flare) lists.",
                  href: "/diet",
                  cta: "Open Color Diet",
                },
                {
                  icon: FileText,
                  title: "Lab Results & Doctor Summary",
                  desc: "Track CRP and Calprotectin trends and print a 1-page report for your doctor.",
                  href: "/reports",
                  cta: "Open Lab Reports",
                },
              ].map((m) => {
                const Icon = m.icon
                return (
                  <div
                    key={m.title}
                    className="editorial-card editorial-card-interactive p-5 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-2.5">
                      <span className="h-10 w-10 rounded-xl bg-[#d9c8fa] text-[#120d1d] border-2 border-[#a882f0] flex items-center justify-center">
                        <Icon className="h-5 w-5" />
                      </span>
                      <h3 className="font-editorial text-xl text-foreground">{m.title}</h3>
                      <p className="text-sm text-foreground font-medium leading-snug">{m.desc}</p>
                    </div>
                    <Button asChild variant="outline" className="w-full justify-between bg-background font-extrabold rounded-xl border-2">
                      <Link href={m.href}>
                        {m.cta}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                )
              })}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  )
}
