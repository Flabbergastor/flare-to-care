import { FODMAP_DICTIONARY, FodmapEntry } from "./fodmapDictionary"

export interface TokenizedIngredient {
  rawLine: string
  quantity: number | null
  quantityString: string | null
  unit: string | null
  ingredientText: string
}

export interface CompiledIngredient {
  id: string
  rawLine: string
  original: string
  compiled: string
  isSwapped: boolean
  matchedTrigger?: string
  category?: string
  culinaryNote?: string
  substituteName?: string
}

export interface InstructionSegment {
  text: string
  isSwapped: boolean
  original?: string
  substitute?: string
  category?: string
  note?: string
}

export interface CompiledInstruction {
  stepNumber: number
  original: string
  segments: InstructionSegment[]
  hasSwaps: boolean
}

export interface CompiledRecipeResult {
  recipeName: string
  ingredients: CompiledIngredient[]
  instructions: CompiledInstruction[]
  swapsCount: number
  categoriesInvolved: string[]
  compileTimeMs: number
}

// Unicode fraction mapping
const UNICODE_FRACTIONS: Record<string, number> = {
  "¼": 0.25,
  "½": 0.5,
  "¾": 0.75,
  "⅓": 1 / 3,
  "⅔": 2 / 3,
  "⅛": 0.125,
  "⅜": 0.375,
  "⅝": 0.625,
  "⅞": 0.875,
}

// Common culinary units recognized
const UNITS = [
  "tablespoons?",
  "tbsp\\.?",
  "tbs\\.?",
  "teaspoons?",
  "tsp\\.?",
  "cups?",
  "c\\.?",
  "fluid ounces?",
  "fl\\.?\\s*oz\\.?",
  "ounces?",
  "oz\\.?",
  "pounds?",
  "lbs?\\.?",
  "grams?",
  "g\\.?",
  "kilograms?",
  "kg\\.?",
  "milliliters?",
  "ml\\.?",
  "liters?",
  "l\\.?",
  "cloves?",
  "cans?",
  "pinches?",
  "pinch",
  "dashes?",
  "dash",
  "slices?",
  "stalks?",
  "heads?",
  "bunches?",
  "bunch",
  "pieces?",
  "packages?",
  "pkg\\.?",
]

const UNITS_REGEX = new RegExp(`^(${UNITS.join("|")})\\b`, "i")

/**
 * Parses numeric text including mixed numbers, fractions, and decimals
 */
export function parseQuantity(rawStr: string): { quantity: number | null; quantityStr: string; remainder: string } {
  let str = rawStr.trim()
  if (!str) return { quantity: null, quantityStr: "", remainder: "" }

  // Replace unicode fractions with space + decimal
  for (const [unicodeChar, val] of Object.entries(UNICODE_FRACTIONS)) {
    if (str.includes(unicodeChar)) {
      str = str.replace(new RegExp(`(\\d+)?\\s*${unicodeChar}`, "g"), (_, whole) => {
        const wholeVal = whole ? parseInt(whole, 10) : 0
        return ` ${(wholeVal + val).toString()} `
      })
    }
  }

  // Check for range like "2-3" or "2 to 3"
  const rangeMatch = str.match(/^(\d+(?:\.\d+)?)\s*(?:-|to)\s*(\d+(?:\.\d+)?)\b/i)
  if (rangeMatch) {
    const q1 = parseFloat(rangeMatch[1])
    const q2 = parseFloat(rangeMatch[2])
    const avg = (q1 + q2) / 2
    const remainder = str.slice(rangeMatch[0].length).trim()
    return { quantity: avg, quantityStr: rangeMatch[0], remainder }
  }

  // Check for mixed fraction: e.g. "1 1/2" or "2 3/4"
  const mixedFractionMatch = str.match(/^(\d+)\s+(\d+)\/(\d+)\b/)
  if (mixedFractionMatch) {
    const whole = parseInt(mixedFractionMatch[1], 10)
    const num = parseInt(mixedFractionMatch[2], 10)
    const den = parseInt(mixedFractionMatch[3], 10)
    const val = whole + num / den
    const remainder = str.slice(mixedFractionMatch[0].length).trim()
    return { quantity: val, quantityStr: mixedFractionMatch[0], remainder }
  }

  // Check for simple fraction: e.g. "1/2" or "3/4"
  const fractionMatch = str.match(/^(\d+)\/(\d+)\b/)
  if (fractionMatch) {
    const num = parseInt(fractionMatch[1], 10)
    const den = parseInt(fractionMatch[2], 10)
    const val = num / den
    const remainder = str.slice(fractionMatch[0].length).trim()
    return { quantity: val, quantityStr: fractionMatch[0], remainder }
  }

  // Check for standard decimal or integer: e.g. "2.5", "3"
  const decimalMatch = str.match(/^(\d+(?:\.\d+)?)\b/)
  if (decimalMatch) {
    const val = parseFloat(decimalMatch[1])
    const remainder = str.slice(decimalMatch[0].length).trim()
    return { quantity: val, quantityStr: decimalMatch[0], remainder }
  }

  return { quantity: null, quantityStr: "", remainder: str }
}

/**
 * Pretty-formats numeric values back to culinary fractions (e.g. 0.5 -> "1/2", 1.75 -> "1 3/4")
 */
export function formatQuantity(num: number | null): string {
  if (num === null || isNaN(num) || num <= 0) return ""

  const whole = Math.floor(num)
  const frac = Math.round((num - whole) * 16) / 16 // round to nearest sixteenth

  const fractionStrings: Record<number, string> = {
    0.125: "1/8",
    0.25: "1/4",
    0.333: "1/3",
    0.375: "3/8",
    0.5: "1/2",
    0.625: "5/8",
    0.667: "2/3",
    0.75: "3/4",
    0.875: "7/8",
  }

  let closestFracStr = ""
  let smallestDiff = 0.05
  for (const [fVal, fStr] of Object.entries(fractionStrings)) {
    const diff = Math.abs(frac - parseFloat(fVal))
    if (diff < smallestDiff) {
      smallestDiff = diff
      closestFracStr = fStr
    }
  }

  if (whole > 0 && closestFracStr) {
    return `${whole} ${closestFracStr}`
  } else if (closestFracStr) {
    return closestFracStr
  } else if (frac > 0.9) {
    return `${whole + 1}`
  } else if (whole > 0) {
    return `${whole}`
  }

  return num % 1 === 0 ? num.toString() : num.toFixed(2).replace(/\.?0+$/, "")
}

/**
 * Tokenizes a single ingredient text line
 */
export function tokenizeIngredient(line: string): TokenizedIngredient {
  const cleaned = line.trim().replace(/^[-*•]\s*/, "")
  const { quantity, quantityStr, remainder } = parseQuantity(cleaned)

  let unit: string | null = null
  let ingredientText = remainder.trim()

  const unitMatch = ingredientText.match(UNITS_REGEX)
  if (unitMatch) {
    unit = unitMatch[1]
    ingredientText = ingredientText.slice(unitMatch[0].length).trim()
    // Strip leading "of", commas, or dashes e.g. "cup of chopped onions"
    ingredientText = ingredientText.replace(/^(?:of\s+)?(?:,\s*)?/, "").trim()
  }

  return {
    rawLine: line,
    quantity,
    quantityString: quantityStr || null,
    unit,
    ingredientText,
  }
}

/**
 * Compiles a full recipe, matching both FODMAP dictionary and user trigger blocklist
 */
export function compileRecipe(
  recipeName: string,
  rawIngredients: string[],
  rawInstructions: string[],
  customBlocklist: string[] = []
): CompiledRecipeResult {
  const startTime = performance.now()

  const compiledIngredients: CompiledIngredient[] = []
  const swappedMap: Map<string, { original: string; substitute: string; category?: string; note?: string }> = new Map()
  const categoriesInvolved = new Set<string>()

  // Normalize blocklist triggers
  const customTriggers = customBlocklist.map((t) => t.trim().toLowerCase()).filter(Boolean)

  rawIngredients.forEach((line, index) => {
    if (!line.trim()) return

    const token = tokenizeIngredient(line)
    const textLower = token.ingredientText.toLowerCase()
    const fullLineLower = line.toLowerCase()
    const isPastaOrNoodle = /\b(pasta|noodles?|fettuccine|spaghetti|penne|linguine|rigatoni|fusilli|macaroni|rotini|lasagna)\b/i.test(fullLineLower)

    let matchedEntry: FodmapEntry | null = null
    let matchedTriggerText = ""

    // 1. Check against FODMAP dictionary
    for (const entry of FODMAP_DICTIONARY) {
      if (isPastaOrNoodle && entry.id === "wheat-flour") {
        continue
      }
      for (const pattern of entry.triggers) {
        const regex = new RegExp(`\\b${pattern}\\b`, "i")
        if (regex.test(textLower) || regex.test(fullLineLower)) {
          matchedEntry = entry
          matchedTriggerText = pattern.replace(/[\\?^$*+]/g, "")
          break
        }
      }
      if (matchedEntry) break
    }

    // 2. Check against custom user blocklist if not matched yet
    if (!matchedEntry && customTriggers.length > 0) {
      for (const customTrigger of customTriggers) {
        const regex = new RegExp(`\\b${customTrigger.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i")
        if (regex.test(textLower) || regex.test(fullLineLower)) {
          matchedEntry = {
            id: `custom-${customTrigger}`,
            name: customTrigger,
            triggers: [customTrigger],
            category: "IBD Trigger",
            substitute: `gentle tolerated alternative (exclude ${customTrigger})`,
            ratioMultiplier: 1.0,
            replacementUnit: null,
            culinaryNote: `Flagged by your custom local trigger blocklist: "${customTrigger}".`,
          }
          matchedTriggerText = customTrigger
          break
        }
      }
    }

    if (matchedEntry) {
      // Calculate adjusted quantity
      let compiledQtyStr = ""
      let finalUnit = token.unit || ""

      if (token.quantity !== null) {
        const newQty = token.quantity * matchedEntry.ratioMultiplier
        compiledQtyStr = formatQuantity(newQty)
      }

      if (matchedEntry.replacementUnit) {
        finalUnit = matchedEntry.replacementUnit
      }

      // Build safe compiled line
      const qtyUnitPrefix = [compiledQtyStr, finalUnit].filter(Boolean).join(" ")
      const compiledLine = qtyUnitPrefix
        ? `${qtyUnitPrefix} ${matchedEntry.substitute}`
        : matchedEntry.substitute

      compiledIngredients.push({
        id: `ing-${index}`,
        rawLine: line,
        original: line.trim(),
        compiled: compiledLine,
        isSwapped: true,
        matchedTrigger: matchedTriggerText || matchedEntry.name,
        category: matchedEntry.category,
        culinaryNote: matchedEntry.culinaryNote,
        substituteName: matchedEntry.substitute,
      })

      categoriesInvolved.add(matchedEntry.category)

      // Store in swap map for instruction rewriting
      const searchTerms = [matchedTriggerText, matchedEntry.name, matchedEntry.id].filter(Boolean)
      searchTerms.forEach((term) => {
        if (term.length >= 3) {
          swappedMap.set(term.toLowerCase(), {
            original: term,
            substitute: matchedEntry!.substitute,
            category: matchedEntry!.category,
            note: matchedEntry!.culinaryNote,
          })
        }
      })
    } else {
      compiledIngredients.push({
        id: `ing-${index}`,
        rawLine: line,
        original: line.trim(),
        compiled: line.trim(),
        isSwapped: false,
      })
    }
  })

  // Instruction Rewriting using regex boundary matches
  const compiledInstructions: CompiledInstruction[] = rawInstructions
    .filter((step) => Boolean(step && step.trim()))
    .map((step, idx) => {
      const stepText = step.trim()
      let hasSwaps = false

      if (swappedMap.size === 0) {
        return {
          stepNumber: idx + 1,
          original: stepText,
          segments: [{ text: stepText, isSwapped: false }],
          hasSwaps: false,
        }
      }

      // Build composite regex of all swapped items
      const swapKeys = Array.from(swappedMap.keys()).sort((a, b) => b.length - a.length)
      const regexPattern = `\\b(${swapKeys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\b`
      const swapRegex = new RegExp(regexPattern, "gi")

      const segments: InstructionSegment[] = []
      let lastIndex = 0
      let match: RegExpExecArray | null

      while ((match = swapRegex.exec(stepText)) !== null) {
        hasSwaps = true
        const matchText = match[0]
        const matchIndex = match.index

        if (matchIndex > lastIndex) {
          segments.push({
            text: stepText.slice(lastIndex, matchIndex),
            isSwapped: false,
          })
        }

        const swapData = swappedMap.get(matchText.toLowerCase())
        segments.push({
          text: swapData?.substitute || matchText,
          isSwapped: true,
          original: matchText,
          substitute: swapData?.substitute || matchText,
          category: swapData?.category,
          note: swapData?.note,
        })

        lastIndex = matchIndex + matchText.length
      }

      if (lastIndex < stepText.length) {
        segments.push({
          text: stepText.slice(lastIndex),
          isSwapped: false,
        })
      }

      return {
        stepNumber: idx + 1,
        original: stepText,
        segments: segments.length > 0 ? segments : [{ text: stepText, isSwapped: false }],
        hasSwaps,
      }
    })

  const compileTimeMs = Math.round((performance.now() - startTime) * 100) / 100

  return {
    recipeName: recipeName || "Low-FODMAP Compiled Recipe",
    ingredients: compiledIngredients,
    instructions: compiledInstructions,
    swapsCount: compiledIngredients.filter((i) => i.isSwapped).length,
    categoriesInvolved: Array.from(categoriesInvolved),
    compileTimeMs,
  }
}
