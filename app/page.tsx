"use client"

import { useState, useMemo, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { Button } from "@/components/ui/button"
import { compileRecipe } from "@/lib/recipeCompiler"
import { checkHasUserData } from "@/lib/userDataHelper"
import {
  ArrowRight,
  ChevronDown,
  Check,
  Copy,
  Camera,
  ChefHat,
  Activity,
  Utensils,
  FileText,
  BookOpen,
  Heart,
  Smile,
  Sun,
  Umbrella,
  MapPin,
} from "lucide-react"

const DEMO_RECIPES = [
  {
    label: "Garlic Cream Pasta",
    ingredients: [
      "4 cloves garlic, finely minced",
      "1 medium yellow onion, diced",
      "1 cup heavy cream",
      "8 oz wheat fettuccine pasta",
      "2 tbsp butter",
    ],
    steps: [
      "Melt butter in a skillet and sauté the onion and garlic until fragrant.",
      "Pour in the heavy cream and simmer with cooked wheat fettuccine.",
    ],
  },
  {
    label: "Honey Glazed Salmon",
    ingredients: [
      "2 salmon fillets",
      "3 tbsp honey",
      "2 cloves garlic, crushed",
      "1 cup cauliflower florets",
      "1 ripe avocado, sliced",
    ],
    steps: [
      "Whisk honey and crushed garlic into a glaze and brush over salmon.",
      "Roast salmon and cauliflower florets at 400°F for 15 minutes, then top with avocado.",
    ],
  },
]

const DEMO_LABELS = [
  {
    product: "Creamy Oat Drink",
    rawLabel:
      "Filtered Water, Oats, Rapeseed Oil, Dipotassium Phosphate, Carrageenan, Polysorbate 80, Maltodextrin, Sea Salt.",
    flagged: [
      {
        term: "Carrageenan",
        reason: "Seaweed thickener linked to gut inflammation.",
      },
      {
        term: "Polysorbate 80",
        reason: "Emulsifier that can irritate the protective gut lining.",
      },
      {
        term: "Maltodextrin",
        reason: "Processed starch filler that can upset sensitive digestion.",
      },
    ],
  },
  {
    product: "Mint Protein Bar",
    rawLabel:
      "Whey Protein, Chicory Root Fiber (Inulin), Sorbitol, Mannitol, Cocoa Butter, Xanthan Gum, Sucralose.",
    flagged: [
      {
        term: "Whey",
        reason: "Dairy protein that can trigger cramping and urgency.",
      },
      {
        term: "Chicory Root / Inulin",
        reason: "Rapidly fermenting fiber that causes gas and bloating.",
      },
      {
        term: "Sorbitol & Mannitol",
        reason: "Sugar alcohols known to trigger sudden urgency.",
      },
      {
        term: "Sucralose",
        reason: "Artificial sweetener that can irritate sensitive guts.",
      },
    ],
  },
]

const GUT_MOOD_MODES = [
  {
    id: "remission",
    label: "Feeling Steady",
    icon: Smile,
    badge: "Maintenance Phase",
    summary: "Enjoy balanced meals, try new gut-friendly recipes, and check packaged snacks for hidden additives.",
    meals: ["Grilled Herb Salmon & Quinoa", "Sourdough Toast with Eggs", "Roasted Carrots & Spinach Bowl"],
    ctaLabel: "Swap a Recipe",
    ctaHref: "/compiler",
  },
  {
    id: "transitional",
    label: "A Bit Sensitive",
    icon: Sun,
    badge: "Yellow Phase Focus",
    summary: "Stick to warm, lightly seasoned foods and swap out garlic or onion for infused oils.",
    meals: ["Baked Sweet Potato & Chicken", "Lactose-Free Yogurt & Banana", "Warm Rice & Zucchini Soup"],
    ctaLabel: "Log Today's Meals",
    ctaHref: "/diet",
  },
  {
    id: "flare",
    label: "Active Flare",
    icon: Umbrella,
    badge: "Green Phase Safe",
    summary: "Focus on hydration and soft, gentle staples while tracking symptoms for your doctor.",
    meals: ["Steamed White Rice & Broth", "Plain Poached Chicken Breast", "Well-Cooked Peeled Carrots"],
    ctaLabel: "Track Symptoms",
    ctaHref: "/tracker",
  },
]

const FAQ_ITEMS = [
  {
    question: "Is my health data private?",
    answer:
      "Yes. Your symptom logs, meals, and lab results stay on your own device. We never upload your personal health data to cloud servers.",
  },
  {
    question: "How does the Label Scanner work?",
    answer:
      "Snap a photo of any ingredient list or menu. The scanner reads the text right on your device and highlights common gut triggers in red.",
  },
  {
    question: "How does the Recipe Swapper work?",
    answer:
      "Paste a recipe link or ingredient list, and it automatically replaces common triggers like garlic, onion, and heavy dairy with gentle alternatives.",
  },
  {
    question: "Is Flare to Care free?",
    answer:
      "Yes, every tool is 100% free with no subscriptions or accounts. From separate community fundraisers in Cumming, Georgia, 15% of proceeds support Crohn's & Colitis research.",
  },
]

export default function HomePage() {
  const router = useRouter()
  const [isCheckingRedirect, setIsCheckingRedirect] = useState(true)
  const [activeDemoTab, setActiveDemoTab] = useState<"compiler" | "scanner">("compiler")

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search)
      const forceHome =
        params.get("home") === "true" ||
        params.get("landing") === "true" ||
        params.get("preview") === "true"

      // If returning user with existing health data, automatically default to Dashboard
      if (!forceHome && checkHasUserData()) {
        router.replace("/dashboard")
        return
      }
    } catch {
      // In case of restricted window access
    }
    setIsCheckingRedirect(false)
  }, [router])

  const [selectedRecipeIdx, setSelectedRecipeIdx] = useState(0)
  const [selectedLabelIdx, setSelectedLabelIdx] = useState(0)
  const [selectedMoodIdx, setSelectedMoodIdx] = useState(0)
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0)
  const [copiedDemo, setCopiedDemo] = useState(false)

  const compiledDemo = useMemo(() => {
    const sample = DEMO_RECIPES[selectedRecipeIdx]
    return compileRecipe(sample.label, sample.ingredients, sample.steps)
  }, [selectedRecipeIdx])

  const activeLabel = DEMO_LABELS[selectedLabelIdx]
  const activeMood = GUT_MOOD_MODES[selectedMoodIdx]

  const handleCopyCompiledDemo = () => {
    const text = [
      `${compiledDemo.recipeName} (Gut-Friendly Version)`,
      "",
      "Ingredients:",
      ...compiledDemo.ingredients.map((i) => `- ${i.compiled}`),
      "",
      "Instructions:",
      ...compiledDemo.instructions.map(
        (s) => `${s.stepNumber}. ${s.segments.map((seg) => (seg.isSwapped ? seg.substitute : seg.text)).join("")}`
      ),
    ].join("\n")
    navigator.clipboard.writeText(text)
    setCopiedDemo(true)
    setTimeout(() => setCopiedDemo(false), 2000)
  }

  if (isCheckingRedirect) {
    return (
      <div className="min-h-screen flex flex-col bg-background text-foreground items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-3 border-purple-600 border-t-transparent animate-spin" />
          <span className="text-sm font-bold text-foreground">Loading Flare to Care...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Header />

      {/* Section 1: Clean High-Contrast Hero */}
      <section className="border-b border-border py-10 md:py-16">
        <div className="container max-w-6xl mx-auto px-4 md:px-8">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#d9c8fa] text-[#120d1d] border-2 border-[#a882f0] text-xs font-extrabold">
                <Heart className="h-3.5 w-3.5 text-[#4c1d95] fill-current" />
                <span>Your Partner in Remission • 100% Private</span>
              </div>

              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.4rem] font-normal tracking-tight text-foreground leading-[1.08]">
                Eat with confidence alongside Crohn&apos;s &amp; Colitis.
              </h1>

              <p className="text-base sm:text-lg text-foreground font-medium leading-relaxed max-w-xl">
                Spot hidden triggers on food labels, swap recipes into gentle meals, and track flares in seconds.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button asChild size="lg" className="h-12 px-6 text-sm font-extrabold rounded-xl">
                  <Link href="/dashboard">
                    Open Dashboard
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-12 px-5 text-sm font-extrabold rounded-xl bg-card border-2 border-border text-foreground"
                >
                  <Link href="/restrooms">
                    <MapPin className="mr-2 h-4 w-4 text-[#4c1d95] dark:text-[#d9c8fa]" />
                    Find a Restroom
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-12 px-5 text-sm font-extrabold rounded-xl bg-card border-2 border-border text-foreground"
                >
                  <Link href="/scanner">
                    <Camera className="mr-2 h-4 w-4 text-[#4c1d95] dark:text-[#d9c8fa]" />
                    Scan a Label
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-12 px-5 text-sm font-extrabold rounded-xl bg-card border-2 border-border text-foreground"
                >
                  <Link href="/compiler">
                    <ChefHat className="mr-2 h-4 w-4 text-[#4c1d95] dark:text-[#d9c8fa]" />
                    Swap a Recipe
                  </Link>
                </Button>
              </div>

              {/* High-Contrast Stat Cards */}
              <div className="pt-2 grid grid-cols-3 gap-3 max-w-lg">
                <div className="p-3.5 rounded-2xl bg-[#d9c8fa] text-[#120d1d] border-2 border-[#a882f0]">
                  <p className="font-editorial text-xl sm:text-2xl font-bold text-[#120d1d]">100% Private</p>
                  <p className="text-xs text-[#120d1d] font-bold">Stays on your device</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#d9c8fa] text-[#120d1d] border-2 border-[#a882f0]">
                  <p className="font-editorial text-xl sm:text-2xl font-bold text-[#120d1d]">17+ Triggers</p>
                  <p className="text-xs text-[#120d1d] font-bold">Flagged on labels</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#d9c8fa] text-[#120d1d] border-2 border-[#a882f0]">
                  <p className="font-editorial text-xl sm:text-2xl font-bold text-[#120d1d]">Instant Swaps</p>
                  <p className="text-xs text-[#120d1d] font-bold">Gut-friendly meals</p>
                </div>
              </div>
            </div>

            {/* Right Column: Live Interactive Preview */}
            <div className="lg:col-span-5 w-full">
              <div className="editorial-card overflow-hidden">
                <div className="px-4 py-3.5 bg-[#d9c8fa] text-[#120d1d] border-b-2 border-[#a882f0] flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#120d1d]">
                    Live Preview
                  </span>
                  <div className="inline-flex rounded-full border-2 border-[#120d1d]/20 bg-white p-0.5">
                    <button
                      type="button"
                      onClick={() => setActiveDemoTab("compiler")}
                      className={`px-3 py-1 rounded-full text-xs font-extrabold transition-colors ${
                        activeDemoTab === "compiler"
                          ? "bg-[#120d1d] text-[#d9c8fa]"
                          : "text-[#120d1d] hover:bg-[#d9c8fa]/40"
                      }`}
                    >
                      Recipe Swapper
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveDemoTab("scanner")}
                      className={`px-3 py-1 rounded-full text-xs font-extrabold transition-colors ${
                        activeDemoTab === "scanner"
                          ? "bg-[#120d1d] text-[#d9c8fa]"
                          : "text-[#120d1d] hover:bg-[#d9c8fa]/40"
                      }`}
                    >
                      Label Scanner
                    </button>
                  </div>
                </div>

                {activeDemoTab === "compiler" ? (
                  <div className="p-5 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {DEMO_RECIPES.map((r, idx) => (
                          <button
                            key={r.label}
                            type="button"
                            onClick={() => setSelectedRecipeIdx(idx)}
                            className={`px-3 py-1 rounded-full text-xs font-extrabold border-2 transition-colors ${
                              selectedRecipeIdx === idx
                                ? "border-[#9366e8] bg-[#d9c8fa] text-[#120d1d]"
                                : "border-border bg-background text-foreground hover:bg-secondary"
                            }`}
                          >
                            {r.label}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyCompiledDemo}
                        className="inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-1 rounded-full border-2 border-border bg-secondary hover:bg-accent text-foreground"
                      >
                        {copiedDemo ? (
                          <Check className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        {copiedDemo ? "Copied" : "Copy"}
                      </button>
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-extrabold text-foreground">
                        {compiledDemo.swapsCount} Triggers Swapped Automatically:
                      </p>
                      <ul className="space-y-2 text-xs">
                        {compiledDemo.ingredients.map((item) => (
                          <li
                            key={item.id}
                            className="p-2.5 rounded-xl border border-border bg-background flex flex-col gap-1"
                          >
                            {item.isSwapped ? (
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="line-through text-red-700 dark:text-red-400 font-semibold">
                                  {item.original}
                                </span>
                                <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/70 text-emerald-950 dark:text-emerald-200 font-extrabold">
                                  → {item.compiled}
                                </span>
                              </div>
                            ) : (
                              <span className="text-foreground font-semibold">{item.original}</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-2 border-t border-border flex items-center justify-between">
                      <span className="text-xs text-foreground font-semibold">Have your own recipe?</span>
                      <Link
                        href="/compiler"
                        className="text-xs font-extrabold text-[#4c1d95] dark:text-[#d9c8fa] hover:underline inline-flex items-center gap-1"
                      >
                        Open Recipe Swapper <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="p-5 space-y-4">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {DEMO_LABELS.map((item, idx) => (
                        <button
                          key={item.product}
                          type="button"
                          onClick={() => setSelectedLabelIdx(idx)}
                          className={`px-3 py-1 rounded-full text-xs font-extrabold border-2 transition-colors ${
                            selectedLabelIdx === idx
                              ? "border-[#9366e8] bg-[#d9c8fa] text-[#120d1d]"
                              : "border-border bg-background text-foreground hover:bg-secondary"
                          }`}
                        >
                          {item.product}
                        </button>
                      ))}
                    </div>

                    <div className="p-3 rounded-xl border border-border bg-secondary text-xs leading-relaxed text-foreground font-medium">
                      <span className="font-extrabold text-foreground uppercase tracking-wider text-[10px] block mb-1">
                        Ingredient Label:
                      </span>
                      {activeLabel.rawLabel}
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-extrabold text-red-700 dark:text-red-400">
                        {activeLabel.flagged.length} Triggers Flagged:
                      </p>
                      <div className="space-y-2">
                        {activeLabel.flagged.map((f) => (
                          <div
                            key={f.term}
                            className="p-2.5 rounded-xl border-2 border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 flex flex-col gap-0.5"
                          >
                            <span className="text-xs font-extrabold text-red-900 dark:text-red-200">{f.term}</span>
                            <span className="text-xs text-foreground font-medium">{f.reason}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-border flex items-center justify-between">
                      <span className="text-xs text-foreground font-semibold">Check a food package now:</span>
                      <Link
                        href="/scanner"
                        className="text-xs font-extrabold text-[#4c1d95] dark:text-[#d9c8fa] hover:underline inline-flex items-center gap-1"
                      >
                        Open Label Scanner <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Quick Daily Gut Check-In */}
      <section className="py-10 border-b border-border bg-secondary/50">
        <div className="container max-w-6xl mx-auto px-4 md:px-8">
          <div className="editorial-card p-6 sm:p-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-border">
              <div>
                <h2 className="font-editorial text-2xl sm:text-3xl text-foreground">
                  How is your gut feeling today?
                </h2>
                <p className="text-sm text-foreground font-medium">
                  Choose how you feel for quick meal ideas.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {GUT_MOOD_MODES.map((m, idx) => {
                  const Icon = m.icon
                  const active = selectedMoodIdx === idx
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedMoodIdx(idx)}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold border-2 transition-all ${
                        active
                          ? "bg-[#d9c8fa] text-[#120d1d] border-[#9366e8] shadow-xs"
                          : "bg-background text-foreground border-border hover:bg-secondary"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {m.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="grid md:grid-cols-12 gap-6 pt-5 items-center">
              <div className="md:col-span-7 space-y-3">
                <span className="inline-block px-3 py-1 rounded-full bg-[#d9c8fa] text-[#120d1d] text-xs font-extrabold">
                  {activeMood.badge}
                </span>
                <p className="text-base text-foreground font-medium leading-relaxed">{activeMood.summary}</p>
                <Button asChild className="font-extrabold rounded-xl">
                  <Link href={activeMood.ctaHref}>
                    {activeMood.ctaLabel}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>

              <div className="md:col-span-5 p-4 rounded-2xl bg-secondary border border-border space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-foreground">
                  Meal Ideas:
                </p>
                <ul className="space-y-1.5 text-xs font-bold text-foreground">
                  {activeMood.meals.map((meal) => (
                    <li key={meal} className="flex items-center gap-2 bg-card px-3 py-2 rounded-lg border border-border">
                      <span className="h-2 w-2 rounded-full bg-[#6d28d9] dark:bg-[#d9c8fa]" />
                      {meal}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: 6 Simple Tools */}
      <section className="py-14 border-b border-border">
        <div className="container max-w-6xl mx-auto px-4 md:px-8">
          <div className="max-w-xl mb-8 space-y-1.5">
            <h2 className="font-editorial text-3xl sm:text-4xl text-foreground">
              Daily Tools for Store &amp; Kitchen
            </h2>
            <p className="text-sm sm:text-base text-foreground font-medium">
              Simple tools designed to take the guesswork out of eating with IBD.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                icon: MapPin,
                title: "Restroom Finder",
                description: "Find the closest accessible, single-stall, and public restrooms by GPS or address.",
                href: "/restrooms",
                cta: "Find a Restroom",
              },
              {
                icon: Camera,
                title: "Food Label Scanner",
                description: "Snap a photo of any ingredient label or menu to spot hidden gut triggers.",
                href: "/scanner",
                cta: "Scan a Label",
              },
              {
                icon: ChefHat,
                title: "Recipe Swapper",
                description: "Turn any recipe link or ingredient list into a gentle, gut-friendly meal.",
                href: "/compiler",
                cta: "Swap a Recipe",
              },
              {
                icon: Activity,
                title: "Symptom & Med Tracker",
                description: "Log daily pain, energy, and flare triggers alongside medication reminders.",
                href: "/tracker",
                cta: "Track Symptoms",
              },
              {
                icon: Utensils,
                title: "Color Diet Guide",
                description: "Match your meals to how you feel with Green, Yellow, and White food lists.",
                href: "/diet",
                cta: "View Color Diet",
              },
              {
                icon: FileText,
                title: "Lab & Doctor Reports",
                description: "Track lab trends and print a clean 1-page summary for your GI doctor.",
                href: "/reports",
                cta: "View Reports",
              },
            ].map((mod) => {
              const Icon = mod.icon
              return (
                <Link
                  key={mod.title}
                  href={mod.href}
                  className="editorial-card editorial-card-interactive p-5 flex flex-col justify-between group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="h-10 w-10 rounded-xl bg-[#d9c8fa] text-[#120d1d] border-2 border-[#a882f0] flex items-center justify-center">
                        <Icon className="h-5 w-5" />
                      </span>
                      <ArrowRight className="h-4 w-4 text-foreground group-hover:translate-x-1 transition-transform" />
                    </div>
                    <h3 className="font-editorial text-xl font-medium text-foreground">{mod.title}</h3>
                    <p className="text-sm text-foreground font-medium leading-snug">{mod.description}</p>
                  </div>
                  <div className="pt-4 mt-4 border-t border-border">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1 rounded-full bg-[#d9c8fa] text-[#120d1d]">
                      {mod.cta} →
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* Section 4: Concise Color Diet System */}
      <section className="py-14 border-b border-border bg-secondary/40">
        <div className="container max-w-6xl mx-auto px-4 md:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <h2 className="font-editorial text-3xl sm:text-4xl text-foreground">
                The 3-Phase Color Diet
              </h2>
              <p className="text-sm sm:text-base text-foreground font-medium mt-1">
                Adjust what you eat based on how your gut feels today.
              </p>
            </div>
            <Button asChild className="font-extrabold rounded-xl self-start md:self-auto">
              <Link href="/diet">
                Open Diet Tracker
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            <div className="editorial-card p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <span className="h-3.5 w-3.5 rounded-full bg-emerald-600" />
                  <h3 className="font-editorial text-xl text-foreground">Green Phase</h3>
                </div>
                <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-950 dark:text-emerald-200">
                  Flare Safe
                </span>
              </div>
              <p className="text-sm text-foreground font-medium">
                Soft, gentle staples that rest an irritated gut.
              </p>
              <ul className="space-y-1.5 text-xs text-foreground font-bold">
                <li>• White rice, sourdough toast, oatmeal</li>
                <li>• Poached chicken, salmon, eggs</li>
                <li>• Cooked carrots, zucchini, bananas</li>
              </ul>
            </div>

            <div className="editorial-card p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <span className="h-3.5 w-3.5 rounded-full bg-amber-500" />
                  <h3 className="font-editorial text-xl text-foreground">Yellow Phase</h3>
                </div>
                <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-950 dark:text-amber-200">
                  Recovery
                </span>
              </div>
              <p className="text-sm text-foreground font-medium">
                Slowly add back gentle fibers and healthy fats.
              </p>
              <ul className="space-y-1.5 text-xs text-foreground font-bold">
                <li>• Quinoa, sweet potato, lactose-free yogurt</li>
                <li>• Smooth nut butters, avocado, olive oil</li>
                <li>• Peeled apples, berries, steamed spinach</li>
              </ul>
            </div>

            <div className="editorial-card p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <span className="h-3.5 w-3.5 rounded-full bg-white border-2 border-neutral-400" />
                  <h3 className="font-editorial text-xl text-foreground">White Phase</h3>
                </div>
                <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-neutral-100 dark:bg-zinc-800 text-neutral-900 dark:text-zinc-100 border border-neutral-300">
                  Active Flare
                </span>
              </div>
              <p className="text-sm text-foreground font-medium">
                Ultra-bland, soothing foods to calm intestinal inflammation.
              </p>
              <ul className="space-y-1.5 text-xs text-foreground font-bold">
                <li>• Plain white rice, clear broth, plain toast</li>
                <li>• Poached chicken breast, eggs, peeled potatoes</li>
                <li>• Plain lactose-free yogurt, avoid spices &amp; seeds</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Short FAQ */}
      <section className="py-14">
        <div className="container max-w-3xl mx-auto px-4 md:px-8">
          <div className="text-center mb-8 space-y-1">
            <h2 className="font-editorial text-3xl sm:text-4xl text-foreground">
              Common Questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx
              return (
                <div key={item.question} className="editorial-card overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-secondary/60 transition-colors"
                  >
                    <span className="font-extrabold text-sm sm:text-base text-foreground">{item.question}</span>
                    <span
                      className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 bg-[#d9c8fa] text-[#120d1d]" : "bg-secondary text-foreground"
                      }`}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 pt-2 text-sm text-foreground font-medium leading-relaxed border-t border-border">
                      {item.answer}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
