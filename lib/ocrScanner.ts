/**
 * Calculates Levenshtein distance between two strings
 */
export function levenshteinDistance(a: string, b: string): number {
  const an = a.length
  const bn = b.length
  if (an === 0) return bn
  if (bn === 0) return an

  const matrix: number[][] = []
  for (let i = 0; i <= bn; i++) matrix[i] = [i]
  for (let j = 0; j <= an; j++) matrix[0][j] = j

  for (let i = 1; i <= bn; i++) {
    for (let j = 1; j <= an; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1]
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        )
      }
    }
  }

  return matrix[bn][an]
}

export interface BoundingBox {
  x0: number
  y0: number
  x1: number
  y1: number
}

export interface FlaggedTriggerMatch {
  id: string
  triggerWord: string
  detectedText: string
  matchType: "exact" | "fuzzy" | "phrase"
  distance: number
  bbox: BoundingBox
  confidence: number
}

export interface OCRWordItem {
  text: string
  confidence: number
  bbox: {
    x0: number
    y0: number
    x1: number
    y1: number
  }
}

/**
 * Normalizes text for matching by stripping punctuation and lowercasing
 */
export function cleanWord(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z0-9]/g, "")
}

/**
 * Matches OCR words against a trigger blocklist using exact, fuzzy, and multi-word phrase matching
 */
export function matchOCRTriggers(
  ocrWords: OCRWordItem[],
  blocklist: string[]
): FlaggedTriggerMatch[] {
  const matches: FlaggedTriggerMatch[] = []
  const normalizedBlocklist = blocklist
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)

  if (normalizedBlocklist.length === 0 || ocrWords.length === 0) {
    return matches
  }

  // Pre-process words with cleaned versions
  const cleanedWords = ocrWords.map((w) => ({
    ...w,
    cleaned: cleanWord(w.text),
  }))

  const matchedBoxKeys = new Set<string>()

  // 1. Multi-word phrase matching (e.g. "high fructose corn syrup", "xanthan gum", "polysorbate 80")
  for (const trigger of normalizedBlocklist) {
    const triggerParts = trigger.split(/\s+/).map(cleanWord).filter(Boolean)
    if (triggerParts.length > 1) {
      for (let i = 0; i <= cleanedWords.length - triggerParts.length; i++) {
        let isPhraseMatch = true
        for (let j = 0; j < triggerParts.length; j++) {
          const word = cleanedWords[i + j].cleaned
          const expected = triggerParts[j]

          const dist = levenshteinDistance(word, expected)
          const maxAllowed = expected.length > 5 ? 2 : expected.length >= 4 ? 1 : 0
          if (word !== expected && dist > maxAllowed) {
            isPhraseMatch = false
            break
          }
        }

        if (isPhraseMatch) {
          // Merge bounding boxes of all phrase words
          const phraseWords = cleanedWords.slice(i, i + triggerParts.length)
          const mergedBbox: BoundingBox = {
            x0: Math.min(...phraseWords.map((w) => w.bbox.x0)),
            y0: Math.min(...phraseWords.map((w) => w.bbox.y0)),
            x1: Math.max(...phraseWords.map((w) => w.bbox.x1)),
            y1: Math.max(...phraseWords.map((w) => w.bbox.y1)),
          }

          const boxKey = `${mergedBbox.x0}-${mergedBbox.y0}-${trigger}`
          if (!matchedBoxKeys.has(boxKey)) {
            matchedBoxKeys.add(boxKey)
            matches.push({
              id: `match-phrase-${i}-${trigger}`,
              triggerWord: trigger,
              detectedText: phraseWords.map((w) => w.text).join(" "),
              matchType: "phrase",
              distance: 0,
              bbox: mergedBbox,
              confidence:
                phraseWords.reduce((acc, w) => acc + (w.confidence || 80), 0) / phraseWords.length,
            })
          }
        }
      }
    }
  }

  // 2. Single-word matches & fuzzy Levenshtein distance check
  for (let i = 0; i < cleanedWords.length; i++) {
    const wordItem = cleanedWords[i]
    const word = wordItem.cleaned
    if (word.length < 3) continue

    for (const trigger of normalizedBlocklist) {
      // Skip multi-word triggers for single-word evaluation
      if (trigger.includes(" ")) continue

      const cleanTrigger = cleanWord(trigger)
      if (!cleanTrigger) continue

      // Exact match or substring containment for compound chemicals
      if (word === cleanTrigger || (word.length >= 6 && word.includes(cleanTrigger))) {
        const boxKey = `${wordItem.bbox.x0}-${wordItem.bbox.y0}-${trigger}`
        if (!matchedBoxKeys.has(boxKey)) {
          matchedBoxKeys.add(boxKey)
          matches.push({
            id: `match-exact-${i}-${trigger}`,
            triggerWord: trigger,
            detectedText: wordItem.text,
            matchType: "exact",
            distance: 0,
            bbox: wordItem.bbox,
            confidence: wordItem.confidence,
          })
        }
        continue
      }

      // Fuzzy matching via Levenshtein distance
      if (cleanTrigger.length >= 4) {
        const dist = levenshteinDistance(word, cleanTrigger)
        const maxDist = cleanTrigger.length > 6 ? 2 : 1

        if (dist <= maxDist && Math.abs(word.length - cleanTrigger.length) <= maxDist) {
          const boxKey = `${wordItem.bbox.x0}-${wordItem.bbox.y0}-${trigger}`
          if (!matchedBoxKeys.has(boxKey)) {
            matchedBoxKeys.add(boxKey)
            matches.push({
              id: `match-fuzzy-${i}-${trigger}`,
              triggerWord: trigger,
              detectedText: wordItem.text,
              matchType: "fuzzy",
              distance: dist,
              bbox: wordItem.bbox,
              confidence: wordItem.confidence,
            })
          }
        }
      }
    }
  }

  return matches
}

/**
 * Extracts and parses individual ingredient tokens from OCR text
 */
export function parseIngredientsFromOCR(rawText: string): string[] {
  if (!rawText || !rawText.trim()) return []

  const text = rawText.replace(/\r\n/g, "\n")

  // Look for "INGREDIENTS:" or similar markers if present
  const markerRegex = /(?:ingredients|contains|ingr[eé]dients|contents)\s*[:\-\s]([\s\S]+?)(?=(?:contains|may contain|allergens|distributed by|manufactured for|nutrition facts|warning|$))/i
  const markerMatch = text.match(markerRegex)

  let targetSection = markerMatch ? markerMatch[1] : text

  // Remove leading "ingredients" headers if left
  targetSection = targetSection.replace(/^.*?ingredients\s*[:\-\s]*/i, "")

  // Remove nutrition facts/distributed by/footer noise
  targetSection = targetSection.replace(/(?:distributed by|manufactured by|net wt|nutrition facts|contains bioengineered).*$/is, "")

  // Replace multiple whitespace/newlines with a single space
  targetSection = targetSection.replace(/\n+/g, " ")

  // Parse items split by comma, bullet, semicolon, but keep nested sub-ingredients in parentheses intact
  const tokens: string[] = []
  let current = ""
  let parenDepth = 0

  for (let i = 0; i < targetSection.length; i++) {
    const char = targetSection[i]
    if (char === "(" || char === "[" || char === "{") {
      parenDepth++
      current += char
    } else if (char === ")" || char === "]" || char === "}") {
      parenDepth = Math.max(0, parenDepth - 1)
      current += char
    } else if ((char === "," || char === ";" || char === "•" || char === "·" || char === "|") && parenDepth === 0) {
      const trimmed = current.trim()
      if (trimmed.length > 1) {
        tokens.push(trimmed)
      }
      current = ""
    } else {
      current += char
    }
  }
  if (current.trim().length > 1) {
    tokens.push(current.trim())
  }

  // Fallback: If no commas were found and rawText has linebreaks, use lines
  if (tokens.length <= 1 && text.includes("\n")) {
    const lineTokens = text
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 2 && !/^(nutrition|facts|daily value|serving|calories)/i.test(line))
    if (lineTokens.length > tokens.length) {
      return lineTokens
        .map((t) => t.replace(/^[\s\.\:\,\-\•\·]+|[\s\.\:\,\-\•\·]+$/g, "").trim())
        .filter(Boolean)
    }
  }

  // Clean punctuation from start/end of each token
  const cleaned = tokens
    .map((t) => t.replace(/^[\s\.\:\,\-\•\·\*\d\%\)]+|[\s\.\:\,\-\•\·\*]+$/g, "").trim())
    .filter((t) => t.length > 1 && !/^(and|or|with|less than|contains|ingredients)$/i.test(t))

  return cleaned
}
