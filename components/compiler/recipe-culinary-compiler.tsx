"use client"

import React, { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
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
  const [recipeNameInput, setRecipeNameInput] = useState<string>("")
  const [recipeTextInput, setRecipeTextInput] = useState<string>("")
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
          Paste any recipe or ingredient list to swap garlic, onion, dairy, and wheat for gentle alternatives.
        </p>
      </div>

      {/* Compiler Input Card (Unified 1-Box Input) */}
      <div className="editorial-card p-5 sm:p-6 space-y-5 no-print">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
          <div>
            <h2 className="font-editorial text-xl sm:text-2xl text-foreground">Paste Your Recipe</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Enter ingredients and cooking instructions together in one box.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={loadSample}
            className="text-xs h-9 bg-background font-extrabold border-2 self-start sm:self-auto shrink-0"
          >
            Try Sample Pasta Recipe
          </Button>
        </div>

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
            <Button type="submit" className="font-extrabold">
              Compile Low-FODMAP Recipe
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </form>
      </div>

      {/* COMPILER OUTPUT SECTION (Single Unified Recipe Card) */}
      {result && (
        <div className="editorial-card recipe-card-wrapper overflow-hidden print:overflow-visible print:border-none print:shadow-none print:bg-transparent print:m-0 print:p-0">
          <div className="bg-secondary/60 border-b border-border p-5 sm:p-6 print:bg-transparent print:border-b-2 print:border-gray-800 print:p-0 print:pb-4 print:mb-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 print:space-y-1">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-[#4c1d95] dark:text-[#d9c8fa] print:text-black">
                    Flare to Care • Low-FODMAP Recipe
                  </p>
                  <span className="hidden print:inline-block text-[11px] text-gray-600 font-medium">
                    flaretocare.com
                  </span>
                </div>
                <h2 className="font-editorial text-2xl sm:text-3xl text-foreground print:text-2xl print:text-black print:font-bold">{result.recipeName}</h2>
                <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs text-muted-foreground print:text-black">
                  <span className="inline-flex items-center gap-1 font-semibold text-foreground print:text-black bg-card print:bg-transparent px-2.5 py-0.5 rounded border border-border print:border-gray-400">
                    <Flame className="h-3.5 w-3.5 text-[#4c1d95] dark:text-[#d9c8fa] print:text-black" />
                    {result.swapsCount} Trigger{result.swapsCount === 1 ? "" : "s"} Swapped
                  </span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 print:hidden" />
                    Compiled in {result.compileTimeMs}ms
                  </span>
                  {result.categoriesInvolved.length > 0 && (
                    <>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <Layers className="h-3.5 w-3.5 print:hidden" />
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

          <div className="p-5 sm:p-6 space-y-8 print:p-0 print:space-y-6">
            {/* SECTION 1: INGREDIENTS */}
            <div className="space-y-4 recipe-section">
              <div className="flex items-center justify-between pb-2.5 border-b border-border recipe-section-header print:border-gray-400">
                <h3 className="font-editorial text-xl text-foreground print:text-lg print:font-bold print:text-black">
                  {viewMode === "original"
                    ? "Original Unmodified Ingredients"
                    : viewMode === "compiled"
                    ? "IBD-Safe Low-FODMAP Ingredients"
                    : "Deconstructed Ingredients (Diff View)"}
                </h3>
                <Badge variant="outline" className="text-xs print:border-gray-400">
                  {result.ingredients.length} items
                </Badge>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 recipe-ingredients-grid">
                {result.ingredients.map((item) => {
                  // MODE 1: ORIGINAL MODE
                  if (viewMode === "original") {
                    return (
                      <div
                        key={item.id}
                        className="recipe-ingredient-item print-avoid-break flex items-start gap-2.5 p-3 rounded-lg text-sm text-foreground bg-secondary/40 border border-border print:bg-white print:border-gray-300 print:p-2.5"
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
                        className={`recipe-ingredient-item print-avoid-break flex items-start gap-2.5 p-3 rounded-lg text-sm border print:bg-white print:border-gray-300 print:p-2.5 ${
                          item.isSwapped
                            ? "bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-foreground font-medium print:border-emerald-700"
                            : "bg-secondary/40 border-border text-foreground"
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5 print:text-black" />
                        <span>{item.compiled}</span>
                      </div>
                    )
                  }

                  // MODE 3: DIFF VIEW MODE
                  if (!item.isSwapped) {
                    return (
                      <div
                        key={item.id}
                        className="recipe-ingredient-item print-avoid-break flex items-start gap-2.5 p-3 rounded-lg text-sm text-foreground bg-secondary/40 border border-border print:bg-white print:border-gray-300 print:p-2.5"
                      >
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5 print:text-black" />
                        <span>{item.compiled}</span>
                      </div>
                    )
                  }

                  return (
                    <div
                      key={item.id}
                      className="recipe-ingredient-item print-avoid-break p-4 rounded-xl border border-border bg-secondary/50 space-y-2.5 text-sm sm:col-span-2 print:col-span-2 print:bg-white print:border-gray-400 print:p-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs text-red-700 dark:text-red-300 line-through font-medium bg-red-50 dark:bg-red-950/50 px-2.5 py-0.5 rounded border border-red-200 dark:border-red-900 print:border-red-400 print:bg-gray-100 print:text-red-800">
                            {item.original}
                          </span>
                          <ArrowRightLeft className="h-3.5 w-3.5 text-muted-foreground print:text-black" />
                          <span className="font-semibold text-emerald-900 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-0.5 rounded border border-emerald-300 dark:border-emerald-800 print:border-emerald-700 print:bg-emerald-50/50 print:text-emerald-900">
                            {item.compiled}
                          </span>
                        </div>
                        <Badge variant="outline" className="text-[10px] bg-card w-fit print:border-gray-400">
                          {item.category} Swap
                        </Badge>
                      </div>

                      {item.culinaryNote && (
                        <div className="text-xs text-muted-foreground bg-card p-3 rounded-lg border border-border leading-relaxed print:bg-gray-50 print:text-gray-800 print:border-gray-300 print:p-2">
                          <span className="font-semibold text-foreground inline-flex items-center gap-1 mr-1.5 print:text-black">
                            <Info className="h-3.5 w-3.5 text-[#4c1d95] dark:text-[#d9c8fa] inline print:text-black" />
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
            <div className="space-y-4 pt-2 border-t border-border recipe-section print:border-t-2 print:border-gray-300 print:pt-4">
              <div className="flex items-center justify-between pb-2.5 border-b border-border recipe-section-header print:border-gray-400">
                <h3 className="font-editorial text-xl text-foreground print:text-lg print:font-bold print:text-black">
                  {viewMode === "original" ? "Original Preparation Steps" : "Compiled Preparation Steps"}
                </h3>
                <Badge variant="outline" className="text-xs print:border-gray-400">
                  {result.instructions.length} steps
                </Badge>
              </div>

              <div className="space-y-3">
                {result.instructions.map((step) => (
                  <div
                    key={step.stepNumber}
                    className="recipe-step-item print-avoid-break flex items-start gap-3.5 text-sm leading-relaxed p-3 rounded-lg bg-secondary/30 border border-border/60 print:bg-white print:border-gray-300 print:p-3"
                  >
                    <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground font-bold text-xs shrink-0 mt-0.5 print:bg-black print:text-white">
                      {step.stepNumber}
                    </span>
                    <div className="text-foreground flex-1 print:text-black">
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
                                className="text-emerald-800 dark:text-emerald-300 font-semibold underline decoration-emerald-500/60 underline-offset-2 print:text-black print:font-bold"
                              >
                                {seg.substitute}
                              </strong>
                            )
                          }

                          return (
                            <span
                              key={sIdx}
                              className="inline-flex items-center gap-1 mx-1 px-2 py-0.5 rounded bg-card border border-border text-xs align-middle print:bg-gray-100 print:border-gray-400"
                            >
                              <span className="line-through text-red-600 dark:text-red-400 font-normal print:text-red-800">
                                {seg.original}
                              </span>
                              <ArrowRightLeft className="h-2.5 w-2.5 text-muted-foreground mx-0.5 print:text-black" />
                              <strong className="text-emerald-800 dark:text-emerald-300 font-semibold print:text-emerald-950">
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
            <div className="pt-2 recipe-disclaimer print-avoid-break">
              <div className="p-4 rounded-xl bg-secondary/70 border border-border text-xs leading-relaxed flex items-start gap-3 print:bg-gray-50 print:border-gray-300 print:text-gray-800">
                <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5 print:text-black" />
                <div className="space-y-1 text-muted-foreground print:text-gray-700">
                  <p className="font-semibold text-foreground print:text-black">Dietary &amp; Tolerance Disclaimer</p>
                  <p>
                    These substitutions are not guaranteed to work for every individual. This is just the general
                    pattern that some patients and clinicians have seen, and they might be good alternatives to
                    consider. Every digestive tract is unique; always consult your physician or registered dietitian
                    before adopting significant dietary changes.
                  </p>
                </div>
              </div>
              <p className="hidden print:block text-center text-[10px] text-gray-500 pt-3">
                Flare to Care • Private local swap compiler • flaretocare.com
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
