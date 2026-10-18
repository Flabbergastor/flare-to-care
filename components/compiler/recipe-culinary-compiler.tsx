"use client"

import React, { useState, useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Link as LinkIcon,
  FileText,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Copy,
  Check,
  Info,
  Clock,
  Layers,
  Flame,
  ArrowRightLeft,
  Printer,
} from "lucide-react"
import { compileRecipe, CompiledRecipeResult } from "@/lib/recipeCompiler"
import { DEFAULT_TRIGGER_BLOCKLIST } from "@/lib/fodmapDictionary"

/**
 * Splits raw recipe text into ingredients and instructions arrays
 */
function splitRecipeText(fullText: string): { ingredients: string[]; instructions: string[] } {
  const lines = fullText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)

  const ingredients: string[] = []
  const instructions: string[] = []

  let currentSection: "unknown" | "ingredients" | "instructions" = "unknown"

  for (const line of lines) {
    const lower = line.toLowerCase()

    if (/^(ingredients|what you['’]?ll need|grocery list)\s*[:\-]?$/i.test(lower)) {
      currentSection = "ingredients"
      continue
    }
    if (/^(instructions|directions|method|steps|preparation|how to make it|procedure)\s*[:\-]?$/i.test(lower)) {
      currentSection = "instructions"
      continue
    }

    if (currentSection === "ingredients") {
      ingredients.push(line.replace(/^[-•*]\s*/, ""))
    } else if (currentSection === "instructions") {
      instructions.push(line.replace(/^\d+[\.\)]\s*/, ""))
    } else {
      const isNumbered = /^(step\s*\d+|\d+[\.\)])\s+/i.test(line)
      const hasCookingVerbs =
        /^(heat|cook|bake|sauté|saute|whisk|stir|mix|pour|combine|preheat|bring|simmer|serve|toss|fry|roast|place|add|transfer|season)\b/i.test(
          line
        )
      const isLongSentence = line.length > 70 && line.includes(".")

      if (isNumbered || hasCookingVerbs || isLongSentence) {
        instructions.push(line.replace(/^\d+[\.\)]\s*/, ""))
      } else {
        ingredients.push(line.replace(/^[-•*]\s*/, ""))
      }
    }
  }

  return { ingredients, instructions }
}

const SAMPLE_RECIPE = {
  name: "Classic Creamy Garlic & Mushroom Fettuccine",
  ingredients: [
    "12 oz fettuccine pasta (all-purpose wheat flour)",
    "4 cloves garlic, minced",
    "1 medium yellow onion, diced",
    "8 oz cremini mushrooms, sliced",
    "4 tablespoons unsalted butter",
    "1 cup heavy cream",
    "1/2 cup grated parmesan cheese",
    "2 tablespoons all-purpose flour (for roux)",
    "1 tablespoon honey (for glaze)",
    "1/4 cup chopped fresh parsley",
    "Salt and black pepper to taste",
  ],
  instructions: [
    "Boil pasta in salted water until al dente, reserving 1/2 cup pasta cooking water.",
    "In a large skillet, melt the butter over medium heat. Add the diced onion and minced garlic, sautéing for 3 minutes until fragrant.",
    "Toss in the sliced mushrooms and cook until browned and tender.",
    "Whisk in the flour and honey to coat the vegetables, then slowly pour in the heavy cream.",
    "Simmer for 4 minutes until the sauce thickens. Stir in the parmesan cheese until silky smooth.",
    "Toss the cooked pasta with the creamy sauce and fresh parsley. Serve immediately warm.",
  ],
}

export function RecipeCulinaryCompiler() {
  const [activeTab, setActiveTab] = useState<string>("url")
  const [urlInput, setUrlInput] = useState<string>("")
  const [recipeNameInput, setRecipeNameInput] = useState<string>("")
  const [recipeTextInput, setRecipeTextInput] = useState<string>("")

  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [scrapeError, setScrapeError] = useState<string | null>(null)
  const [copied, setCopied] = useState<boolean>(false)

  // Compiled Result
  const [result, setResult] = useState<CompiledRecipeResult | null>(null)
  const [viewMode, setViewMode] = useState<"compiled" | "diff" | "original">("diff")
  const [userBlocklist, setUserBlocklist] = useState<string[]>([])

  useEffect(() => {
    try {
      const stored = localStorage.getItem("trigger_blocklist")
      if (stored) {
        setUserBlocklist(JSON.parse(stored))
      } else {
        setUserBlocklist(DEFAULT_TRIGGER_BLOCKLIST)
      }
    } catch {
      setUserBlocklist(DEFAULT_TRIGGER_BLOCKLIST)
    }
  }, [])

  // Handle URL Scrape & Compile
  const handleUrlSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!urlInput.trim()) return

    setIsLoading(true)
    setScrapeError(null)

    try {
      const res = await fetch("/api/parse-recipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: urlInput.trim() }),
      })

      const data = await res.json()

      if (data.fallbackRequired || !data.success) {
        setScrapeError(data.error || "Unable to read recipe automatically.")
        if (data.recipeName) setRecipeNameInput(data.recipeName)
        const parts: string[] = []
        if (data.ingredients && data.ingredients.length > 0) {
          parts.push("Ingredients:\n" + data.ingredients.map((i: string) => `• ${i}`).join("\n"))
        }
        if (data.instructions && data.instructions.length > 0) {
          parts.push(
            "Instructions:\n" + data.instructions.map((s: string, idx: number) => `${idx + 1}. ${s}`).join("\n")
          )
        }
        if (parts.length > 0) {
          setRecipeTextInput(parts.join("\n\n"))
        }
        setActiveTab("text")
        return
      }

      const compiled = compileRecipe(
        data.recipeName,
        data.ingredients,
        data.instructions,
        userBlocklist
      )
      setResult(compiled)
    } catch {
      setScrapeError("Network error or site blocked automated reading. Please paste the recipe text directly.")
      setActiveTab("text")
    } finally {
      setIsLoading(false)
    }
  }

  // Handle Text Compile
  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!recipeTextInput.trim()) return

    const { ingredients: rawIngredients, instructions: rawInstructions } = splitRecipeText(recipeTextInput)

    const compiled = compileRecipe(
      recipeNameInput.trim() || "Custom Low-FODMAP Recipe",
      rawIngredients.length > 0 ? rawIngredients : [recipeTextInput.trim()],
      rawInstructions,
      userBlocklist
    )
    setResult(compiled)
  }

  // Load Sample Recipe
  const loadSample = () => {
    setRecipeNameInput(SAMPLE_RECIPE.name)
    const combinedSample = `Ingredients:\n${SAMPLE_RECIPE.ingredients.map((i) => `• ${i}`).join("\n")}\n\nInstructions:\n${SAMPLE_RECIPE.instructions.map((step, idx) => `${idx + 1}. ${step}`).join("\n")}`
    setRecipeTextInput(combinedSample)

    const compiled = compileRecipe(
      SAMPLE_RECIPE.name,
      SAMPLE_RECIPE.ingredients,
      SAMPLE_RECIPE.instructions,
      userBlocklist
    )
    setResult(compiled)
    setActiveTab("text")
  }

  // Copy compiled recipe to clipboard
  const handleCopyRecipe = () => {
    if (!result) return

    let fullText = ""

    if (viewMode === "original") {
      const ingText = result.ingredients.map((i) => `• ${i.original}`).join("\n")
      const stepText = result.instructions.map((s) => `${s.stepNumber}. ${s.original}`).join("\n\n")
      fullText = `${result.recipeName} (Original Recipe)\n\nINGREDIENTS:\n${ingText}\n\nINSTRUCTIONS:\n${stepText}`
    } else if (viewMode === "compiled") {
      const ingText = result.ingredients.map((i) => `• ${i.compiled}`).join("\n")
      const stepText = result.instructions
        .map((s) => `${s.stepNumber}. ${s.segments.map((seg) => (seg.isSwapped ? seg.substitute : seg.text)).join("")}`)
        .join("\n\n")
      fullText = `${result.recipeName} (Safe Low-FODMAP Version)\n\nINGREDIENTS:\n${ingText}\n\nINSTRUCTIONS:\n${stepText}\n\nCompiled privately with Flare to Care.`
    } else {
      const ingText = result.ingredients
        .map((i) => (i.isSwapped ? `• [SWAP] ${i.original} -> ${i.compiled} (${i.culinaryNote})` : `• ${i.compiled}`))
        .join("\n")
      const stepText = result.instructions
        .map((s) => `${s.stepNumber}. ${s.segments.map((seg) => (seg.isSwapped ? `[SWAP: ${seg.original} -> ${seg.substitute}]` : seg.text)).join("")}`)
        .join("\n\n")
      fullText = `${result.recipeName} (Low-FODMAP Diff View)\n\nINGREDIENTS:\n${ingText}\n\nINSTRUCTIONS:\n${stepText}\n\nCompiled privately with Flare to Care.`
    }

    navigator.clipboard.writeText(fullText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  return (
    <div className="space-y-8 w-full max-w-4xl mx-auto">
      {/* High-Contrast #d9c8fa Section Header */}
      <div className="lavender-hero-banner p-6 sm:p-8 space-y-1.5 no-print">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#120d1d] text-xs font-extrabold border-2 border-[#120d1d]/15">
          <Flame className="h-3.5 w-3.5 text-[#4c1d95]" />
          Instant Gut-Safe Substitutions
        </div>
        <h1 className="font-editorial text-3xl sm:text-4xl">
          Gut-Friendly Recipe Swapper
        </h1>
        <p className="text-sm sm:text-base font-semibold max-w-xl">
          Paste any recipe link or ingredient list to swap garlic, onion, dairy, and wheat for gentle alternatives.
        </p>
      </div>

      {/* Compiler Input Card */}
      <div className="editorial-card p-5 sm:p-6 space-y-6 no-print">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <TabsList className="grid grid-cols-2 w-full sm:w-80 bg-secondary">
              <TabsTrigger
                value="url"
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-xs sm:text-sm font-extrabold"
              >
                <LinkIcon className="h-3.5 w-3.5 mr-1.5" />
                Paste Link
              </TabsTrigger>
              <TabsTrigger
                value="text"
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-xs sm:text-sm font-extrabold"
              >
                <FileText className="h-3.5 w-3.5 mr-1.5" />
                Paste Recipe Text
              </TabsTrigger>
            </TabsList>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={loadSample}
              className="text-xs h-9 bg-background font-extrabold border-2"
            >
              Try Sample Pasta Recipe
            </Button>
          </div>

          {/* TAB 1: Paste Recipe URL */}
          <TabsContent value="url" className="space-y-4">
            <form onSubmit={handleUrlSubmit} className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <Input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://www.allrecipes.com/recipe/..."
                  className="bg-background text-sm"
                  aria-label="Public recipe URL"
                  required
                />
                <Button type="submit" disabled={isLoading} className="shrink-0 font-extrabold">
                  {isLoading ? "Reading Recipe..." : "Swap Recipe"}
                </Button>
              </div>
              <p className="text-xs text-foreground font-medium">
                Paste a link from AllRecipes, Food Network, NYT Cooking, or switch to Paste Recipe Text.
              </p>
            </form>

            {scrapeError && (
              <div
                role="alert"
                className="p-3.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-900 text-amber-900 dark:text-amber-200 rounded-lg text-xs flex items-start gap-2.5"
              >
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">Automated Reading Notice: </span>
                  {scrapeError}
                </div>
              </div>
            )}
          </TabsContent>

          {/* TAB 2: Paste Recipe Text (Unified 1-Box Input) */}
          <TabsContent value="text" className="space-y-4">
            <form onSubmit={handleTextSubmit} className="space-y-4">
              <div>
                <label htmlFor="recipe-title-input" className="block text-xs font-semibold text-foreground mb-1.5">
                  Recipe Title (Optional)
                </label>
                <Input
                  id="recipe-title-input"
                  value={recipeNameInput}
                  onChange={(e) => setRecipeNameInput(e.target.value)}
                  placeholder="e.g., Homemade Garlic & Onion Pasta Sauce"
                  className="bg-background text-sm"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="recipe-text-input" className="block text-xs font-semibold text-foreground">
                    Recipe Text (Ingredients &amp; Instructions in One Box) *
                  </label>
                  <span className="text-[11px] text-muted-foreground">
                    Auto-separates ingredients and cooking steps
                  </span>
                </div>
                <Textarea
                  id="recipe-text-input"
                  rows={10}
                  value={recipeTextInput}
                  onChange={(e) => setRecipeTextInput(e.target.value)}
                  placeholder="Paste the entire recipe here (ingredients and instructions together). Example:&#10;&#10;Ingredients:&#10;1 cup heavy cream&#10;4 cloves garlic, minced&#10;1 yellow onion, chopped&#10;2 tbsp all-purpose flour&#10;&#10;Instructions:&#10;Melt butter in a pan and sauté the onions and garlic until fragrant.&#10;Whisk in flour, then pour in heavy cream and simmer."
                  className="bg-background text-sm font-sans leading-relaxed"
                  required
                />
              </div>

              <div className="flex justify-end">
                <Button type="submit" className="font-semibold">
                  Compile Low-FODMAP Recipe
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </form>
          </TabsContent>
        </Tabs>
      </div>

      {/* COMPILER OUTPUT SECTION (Single Unified Recipe Card) */}
      {result && (
        <div className="editorial-card overflow-hidden">
          <div className="bg-secondary/60 border-b border-border p-5 sm:p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-widest text-primary">
                  Compiled Recipe Output
                </p>
                <h2 className="font-editorial text-2xl sm:text-3xl text-foreground">{result.recipeName}</h2>
                <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1 font-semibold text-foreground bg-card px-2.5 py-0.5 rounded border border-border">
                    <Flame className="h-3.5 w-3.5 text-primary" />
                    {result.swapsCount} Trigger{result.swapsCount === 1 ? "" : "s"} Swapped
                  </span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    Compiled in {result.compileTimeMs}ms
                  </span>
                  {result.categoriesInvolved.length > 0 && (
                    <>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <Layers className="h-3.5 w-3.5" />
                        Categories: {result.categoriesInvolved.join(", ")}
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 no-print">
                <div className="inline-flex rounded-lg border border-border bg-card p-1 text-xs">
                  <button
                    type="button"
                    onClick={() => setViewMode("diff")}
                    className={`px-3 py-1 rounded-md font-semibold transition-colors ${
                      viewMode === "diff"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Diff View
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("compiled")}
                    className={`px-3 py-1 rounded-md font-semibold transition-colors ${
                      viewMode === "compiled"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Safe Only
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("original")}
                    className={`px-3 py-1 rounded-md font-semibold transition-colors ${
                      viewMode === "original"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Original
                  </button>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCopyRecipe}
                  className="bg-card text-xs h-8 font-semibold"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 mr-1 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 mr-1" />
                      Copy
                    </>
                  )}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => window.print()}
                  className="bg-card text-xs h-8 font-semibold"
                >
                  <Printer className="h-3.5 w-3.5 mr-1" />
                  Print
                </Button>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-8">
            {/* SECTION 1: INGREDIENTS */}
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2.5 border-b border-border">
                <h3 className="font-editorial text-xl text-foreground">
                  {viewMode === "original"
                    ? "Original Unmodified Ingredients"
                    : viewMode === "compiled"
                    ? "IBD-Safe Low-FODMAP Ingredients"
                    : "Deconstructed Ingredients (Diff View)"}
                </h3>
                <Badge variant="outline" className="text-xs">
                  {result.ingredients.length} items
                </Badge>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {result.ingredients.map((item) => {
                  // MODE 1: ORIGINAL MODE
                  if (viewMode === "original") {
                    return (
                      <div
                        key={item.id}
                        className="flex items-start gap-2.5 p-3 rounded-lg text-sm text-foreground bg-secondary/40 border border-border"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground mt-2 shrink-0" />
                        <span>{item.original}</span>
                      </div>
                    )
                  }

                  // MODE 2: SAFE ONLY (COMPILED) MODE
                  if (viewMode === "compiled") {
                    return (
                      <div
                        key={item.id}
                        className={`flex items-start gap-2.5 p-3 rounded-lg text-sm border ${
                          item.isSwapped
                            ? "bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-foreground font-medium"
                            : "bg-secondary/40 border-border text-foreground"
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{item.compiled}</span>
                      </div>
                    )
                  }

                  // MODE 3: DIFF VIEW MODE
                  if (!item.isSwapped) {
                    return (
                      <div
                        key={item.id}
                        className="flex items-start gap-2.5 p-3 rounded-lg text-sm text-foreground bg-secondary/40 border border-border"
                      >
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{item.compiled}</span>
                      </div>
                    )
                  }

                  return (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl border border-border bg-secondary/50 space-y-2.5 text-sm sm:col-span-2"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs text-red-700 dark:text-red-300 line-through font-medium bg-red-50 dark:bg-red-950/50 px-2.5 py-0.5 rounded border border-red-200 dark:border-red-900">
                            {item.original}
                          </span>
                          <ArrowRightLeft className="h-3.5 w-3.5 text-muted-foreground" />
                          <span className="font-semibold text-emerald-900 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-0.5 rounded border border-emerald-300 dark:border-emerald-800">
                            {item.compiled}
                          </span>
                        </div>
                        <Badge variant="outline" className="text-[10px] bg-card w-fit">
                          {item.category} Swap
                        </Badge>
                      </div>

                      {item.culinaryNote && (
                        <div className="text-xs text-muted-foreground bg-card p-3 rounded-lg border border-border leading-relaxed">
                          <span className="font-semibold text-foreground inline-flex items-center gap-1 mr-1.5">
                            <Info className="h-3.5 w-3.5 text-primary inline" />
                            Culinary Science:
                          </span>
                          {item.culinaryNote}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* SECTION 2: INSTRUCTIONS */}
            <div className="space-y-4 pt-2 border-t border-border">
              <div className="flex items-center justify-between pb-2.5 border-b border-border">
                <h3 className="font-editorial text-xl text-foreground">
                  {viewMode === "original" ? "Original Preparation Steps" : "Compiled Preparation Steps"}
                </h3>
                <Badge variant="outline" className="text-xs">
                  {result.instructions.length} steps
                </Badge>
              </div>

              <div className="space-y-3">
                {result.instructions.map((step) => (
                  <div
                    key={step.stepNumber}
                    className="flex items-start gap-3.5 text-sm leading-relaxed p-3 rounded-lg bg-secondary/30 border border-border/60"
                  >
                    <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground font-bold text-xs shrink-0 mt-0.5">
                      {step.stepNumber}
                    </span>
                    <div className="text-foreground flex-1">
                      {viewMode === "original" ? (
                        <span>{step.original}</span>
                      ) : (
                        step.segments.map((seg, sIdx) => {
                          if (!seg.isSwapped) {
                            return <span key={sIdx}>{seg.text}</span>
                          }

                          if (viewMode === "compiled") {
                            return (
                              <strong
                                key={sIdx}
                                className="text-emerald-800 dark:text-emerald-300 font-semibold underline decoration-emerald-500/60 underline-offset-2"
                              >
                                {seg.substitute}
                              </strong>
                            )
                          }

                          return (
                            <span
                              key={sIdx}
                              className="inline-flex items-center gap-1 mx-1 px-2 py-0.5 rounded bg-card border border-border text-xs align-middle"
                            >
                              <span className="line-through text-red-600 dark:text-red-400 font-normal">
                                {seg.original}
                              </span>
                              <ArrowRightLeft className="h-2.5 w-2.5 text-muted-foreground mx-0.5" />
                              <strong className="text-emerald-800 dark:text-emerald-300 font-semibold">
                                {seg.substitute}
                              </strong>
                            </span>
                          )
                        })
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* MANDATORY CLINICAL / DIETARY PATTERN DISCLAIMER AT THE BOTTOM */}
            <div className="pt-2">
              <div className="p-4 rounded-xl bg-secondary/70 border border-border text-xs leading-relaxed flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1 text-muted-foreground">
                  <p className="font-semibold text-foreground">Dietary &amp; Tolerance Disclaimer</p>
                  <p>
                    These substitutions are not guaranteed to work for every individual. This is just the general
                    pattern that some patients and clinicians have seen, and they might be good alternatives to
                    consider. Every digestive tract is unique; always consult your physician or registered dietitian
                    before adopting significant dietary changes.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
