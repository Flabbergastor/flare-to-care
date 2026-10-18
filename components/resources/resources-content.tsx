"use client"

import { useState } from "react"
import Link from "next/link"
import { ChevronDown, ArrowRight, Printer } from "lucide-react"
import { Button } from "@/components/ui/button"

const TRIGGER_COMPOUND_GROUPS = [
  {
    title: "1. Food Additives & Emulsifiers",
    tag: "Gut Lining Irritants",
    items: [
      {
        name: "Carrageenan",
        desc: "Seaweed thickener in plant milks, deli meats, and ice cream linked to gut inflammation.",
      },
      {
        name: "Polysorbate 80 & CMC",
        desc: "Synthetic emulsifiers in creamy sauces and dressings that wear down the colon's protective lining.",
      },
      {
        name: "Maltodextrin",
        desc: "Processed starch filler in snacks and protein bars that feeds unfavorable gut bacteria.",
      },
      {
        name: "Xanthan Gum & Guar Gum",
        desc: "Thickeners that can trigger gas and bloating in larger amounts.",
      },
    ],
  },
  {
    title: "2. Sugars & Sweeteners",
    tag: "Fluid & Gas Triggers",
    items: [
      {
        name: "High-Fructose Corn Syrup (HFCS)",
        desc: "Concentrated fructose in sodas and sweets that draws water into the gut and irritates the lining.",
      },
      {
        name: "Sugar Alcohols (Sorbitol, Mannitol, Xylitol)",
        desc: "Found in sugar-free gum and protein bars; poorly absorbed and often cause sudden cramping.",
      },
      {
        name: "Artificial Sweeteners (Sucralose)",
        desc: "Synthetic sweeteners shown to disrupt healthy gut bacteria balance.",
      },
    ],
  },
  {
    title: "3. Gut Stimulants",
    tag: "Urgency Triggers",
    items: [
      {
        name: "Caffeine",
        desc: "Found in coffee and energy drinks; speeds up gut contractions and worsens urgency.",
      },
      {
        name: "Capsaicin & Hot Spices",
        desc: "Chili compounds that directly irritate a raw or inflamed digestive lining.",
      },
      {
        name: "Alcohol",
        desc: "Irritates the stomach and intestinal lining and disrupts hydration.",
      },
    ],
  },
  {
    title: "4. Tough Fibers & Fats (During Flares)",
    tag: "Hard to Digest in Flares",
    items: [
      {
        name: "Insoluble Fiber",
        desc: "Raw broccoli, kale, fruit skins, whole nuts, and popcorn can rub against an inflamed gut.",
      },
      {
        name: "Lactose (Milk & Soft Cheese)",
        desc: "Many people with IBD become sensitive to dairy lactose during active flares.",
      },
      {
        name: "Fried Foods & Heavy Saturated Fats",
        desc: "Greasy foods and heavy fats are harder to absorb during flares and can worsen urgency.",
      },
    ],
  },
]

const RESOURCE_FAQS = [
  {
    q: "Should I avoid fiber forever?",
    a: "No. During flares, soft cooked foods (Green Phase) rest your gut. In remission, slowly adding gentle soluble fibers helps support healthy digestion.",
  },
  {
    q: "How do I spot hidden additives on packages?",
    a: "Open the Label Scanner and snap a photo of any ingredient list. It highlights carrageenan, polysorbate 80, maltodextrin, and sugar alcohols in red.",
  },
  {
    q: "Can I print this guide for my doctor visit?",
    a: "Yes — click 'Print Guide' at the top of the page for a clean 1-page handout.",
  },
]

export default function ResourcesContent() {
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <main className="min-h-screen bg-background text-foreground py-8 md:py-12">
      <div className="container mx-auto px-4 md:px-8 max-w-6xl space-y-10">
        {/* High-Contrast #d9c8fa Header */}
        <div className="lavender-hero-banner p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white text-[#120d1d] text-xs font-extrabold border-2 border-[#120d1d]/15">
              <span>Quick Food &amp; Trigger Guide</span>
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl">
              Common IBD Trigger Foods
            </h1>
            <p className="text-sm sm:text-base font-semibold">
              Four groups of ingredients that commonly trigger Crohn&apos;s and Colitis symptoms.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 no-print">
            <Button
              type="button"
              variant="outline"
              onClick={() => window.print()}
              className="bg-white text-[#120d1d] border-2 border-[#120d1d]/25 hover:bg-white/90 text-xs font-extrabold rounded-xl"
            >
              <Printer className="h-3.5 w-3.5 mr-1.5" />
              Print Guide
            </Button>
            <Button
              asChild
              className="bg-[#120d1d] text-[#d9c8fa] hover:bg-[#241a38] text-xs font-extrabold rounded-xl border-2 border-[#120d1d]"
            >
              <Link href="/scanner">
                Scan a Label
                <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Link>
            </Button>
          </div>
        </div>

        {/* 4 Categories of IBD Triggers */}
        <section className="grid md:grid-cols-2 gap-5">
          {TRIGGER_COMPOUND_GROUPS.map((group) => (
            <div key={group.title} className="editorial-card p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-3 gap-2">
                <h2 className="font-editorial text-xl text-foreground">{group.title}</h2>
                <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#d9c8fa] text-[#120d1d] shrink-0">
                  {group.tag}
                </span>
              </div>

              <div className="space-y-3 divide-y divide-border text-xs">
                {group.items.map((item, idx) => (
                  <div key={item.name} className={idx > 0 ? "pt-3" : ""}>
                    <h3 className="font-extrabold text-sm text-foreground">{item.name}</h3>
                    <p className="text-foreground font-medium mt-0.5 leading-snug">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>

        {/* 3-Question Personal Trigger Check */}
        <section className="editorial-card p-6 space-y-4">
          <h2 className="font-editorial text-2xl text-foreground">
            Spotting Your Personal Triggers
          </h2>
          <div className="grid md:grid-cols-3 gap-4 text-xs">
            <div className="bg-secondary p-4 rounded-xl border border-border space-y-1">
              <h3 className="font-extrabold text-sm text-foreground">1. Flare or Remission?</h3>
              <p className="text-foreground font-medium leading-snug">
                Raw salads and whole grains may feel fine in remission, but soft cooked foods are gentler during a flare.
              </p>
            </div>
            <div className="bg-secondary p-4 rounded-xl border border-border space-y-1">
              <h3 className="font-extrabold text-sm text-foreground">2. Packaged or Whole Food?</h3>
              <p className="text-foreground font-medium leading-snug">
                If packaged snacks or plant milks cause cramps, check the label for carrageenan, gums, or sugar alcohols.
              </p>
            </div>
            <div className="bg-secondary p-4 rounded-xl border border-border space-y-1">
              <h3 className="font-extrabold text-sm text-foreground">3. Track Your Patterns</h3>
              <p className="text-foreground font-medium leading-snug">
                Log meals in the Color Diet tracker to see which ingredients consistently match up with symptom-free days.
              </p>
            </div>
          </div>
        </section>

        {/* Short FAQ */}
        <section className="max-w-3xl mx-auto space-y-3">
          <h2 className="font-editorial text-2xl sm:text-3xl text-foreground text-center mb-4">
            Quick Questions
          </h2>
          {RESOURCE_FAQS.map((item, idx) => {
            const isOpen = openFaq === idx
            return (
              <div key={item.q} className="editorial-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-secondary/60"
                >
                  <span className="font-extrabold text-sm sm:text-base text-foreground">{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-foreground shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 pt-2 text-sm text-foreground font-medium border-t border-border">
                    {item.a}
                  </div>
                )}
              </div>
            )
          })}
        </section>
      </div>
    </main>
  )
}
