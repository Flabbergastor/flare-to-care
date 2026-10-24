import { NextRequest, NextResponse } from "next/server"
import * as cheerio from "cheerio"

export const runtime = "nodejs"

// Simple in-memory per-IP rate limiter (max 20 requests per 60s window)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>()
const RATE_LIMIT_WINDOW_MS = 60_000
const RATE_LIMIT_MAX_REQUESTS = 20
const MAX_HTML_BYTES = 2 * 1024 * 1024 // 2 MB max response payload

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const entry = rateLimitMap.get(ip)
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS })
    return true
  }
  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false
  }
  entry.count += 1
  return true
}

interface HowToStepObject {
  "@type"?: string
  text?: string
  name?: string
  itemListElement?: HowToStepObject[]
}

function extractInstructions(rawInstructions: unknown): string[] {
  if (!rawInstructions) return []

  const result: string[] = []

  function parseItem(item: unknown) {
    if (typeof item === "string") {
      const clean = item.trim().replace(/^Step \d+[:.]\s*/i, "")
      if (clean) result.push(clean)
    } else if (typeof item === "object" && item !== null) {
      const obj = item as HowToStepObject
      if (Array.isArray(obj.itemListElement)) {
        obj.itemListElement.forEach(parseItem)
      } else if (obj.text) {
        const clean = obj.text.trim().replace(/^Step \d+[:.]\s*/i, "")
        if (clean) result.push(clean)
      } else if (obj.name && !obj.name.toLowerCase().startsWith("step")) {
        const clean = obj.name.trim()
        if (clean) result.push(clean)
      }
    }
  }

  if (Array.isArray(rawInstructions)) {
    rawInstructions.forEach(parseItem)
  } else {
    parseItem(rawInstructions)
  }

  return result
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1"

    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        {
          fallbackRequired: true,
          error: "Rate limit exceeded (max 20 recipe fetches per minute). Please wait a moment or paste the recipe text directly.",
        },
        { status: 429 }
      )
    }

    const body = await req.json()
    const { url } = body

    if (!url || typeof url !== "string" || url.length > 2048) {
      return NextResponse.json({ error: "A valid URL string is required." }, { status: 400 })
    }

    let parsedUrl: URL
    try {
      parsedUrl = new URL(url.trim())
      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        throw new Error("Invalid protocol")
      }
    } catch {
      return NextResponse.json(
        { fallbackRequired: true, error: "Please enter a valid HTTP or HTTPS recipe URL." },
        { status: 400 }
      )
    }

    // SSRF Prevention: Block loopback, link-local, private networks, and cloud metadata endpoints
    const hostname = parsedUrl.hostname.toLowerCase()
    const isPrivateOrInternal =
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "::1" ||
      hostname === "0.0.0.0" ||
      hostname === "169.254.169.254" ||
      hostname === "metadata.google.internal" ||
      hostname.endsWith(".internal") ||
      hostname.endsWith(".local") ||
      /^10\./.test(hostname) ||
      /^192\.168\./.test(hostname) ||
      /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(hostname) ||
      /^127\./.test(hostname) ||
      /^169\.254\./.test(hostname)

    if (isPrivateOrInternal) {
      return NextResponse.json(
        { fallbackRequired: true, error: "Access to private or local network addresses is restricted." },
        { status: 400 }
      )
    }

    // Fetch HTML with standard browser headers and timeout
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 8000)

    let html = ""
    try {
      const res = await fetch(parsedUrl.toString(), {
        signal: controller.signal,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.9",
        },
      })

      clearTimeout(timeoutId)

      if (!res.ok) {
        return NextResponse.json({
          fallbackRequired: true,
          error: `Website returned status code ${res.status}. Site blocks automated reading. Please paste the recipe text directly.`,
        })
      }

      const contentLength = Number(res.headers.get("content-length") || "0")
      if (contentLength > MAX_HTML_BYTES) {
        return NextResponse.json({
          fallbackRequired: true,
          error: "Recipe page exceeds maximum safe payload size (2 MB). Please paste the recipe text directly.",
        })
      }

      html = await res.text()
      if (html.length > MAX_HTML_BYTES) {
        html = html.slice(0, MAX_HTML_BYTES)
      }
    } catch {
      clearTimeout(timeoutId)
      return NextResponse.json({
        fallbackRequired: true,
        error: "Site took too long to respond or blocked automated access. Please paste the recipe text directly.",
      })
    }

    const $ = cheerio.load(html)
    let recipeSchema: any = null

    // Search all script tags with type application/ld+json
    $('script[type="application/ld+json"]').each((_, elem) => {
      if (recipeSchema) return

      try {
        const rawJson = $(elem).html()
        if (!rawJson) return
        const parsed = JSON.parse(rawJson)

        function findRecipe(item: any): any {
          if (!item) return null
          if (Array.isArray(item)) {
            for (const sub of item) {
              const found = findRecipe(sub)
              if (found) return found
            }
          } else if (typeof item === "object") {
            const type = item["@type"]
            const isRecipe =
              type === "Recipe" ||
              (Array.isArray(type) && type.includes("Recipe")) ||
              type?.toLowerCase()?.includes("recipe")

            if (isRecipe) return item

            if (item["@graph"] && Array.isArray(item["@graph"])) {
              return findRecipe(item["@graph"])
            }
          }
          return null
        }

        const found = findRecipe(parsed)
        if (found) {
          recipeSchema = found
        }
      } catch {
        // Continue searching other json-ld tags
      }
    })

    if (!recipeSchema) {
      const ogTitle = $('meta[property="og:title"]').attr("content") || $("title").text() || "Scraped Recipe"
      return NextResponse.json({
        fallbackRequired: true,
        recipeName: ogTitle.trim(),
        error: "No structured JSON-LD recipe found on this page. Please paste the ingredients & steps directly.",
      })
    }

    const recipeName =
      recipeSchema.name ||
      $('meta[property="og:title"]').attr("content") ||
      $("title").text().trim() ||
      "Imported Recipe"

    const rawIngredients = Array.isArray(recipeSchema.recipeIngredient)
      ? recipeSchema.recipeIngredient.map((i: any) => String(i).trim())
      : []

    const rawInstructions = extractInstructions(recipeSchema.recipeInstructions)

    if (rawIngredients.length === 0) {
      return NextResponse.json({
        fallbackRequired: true,
        recipeName,
        error: "Found recipe structure but ingredients were empty. Please paste the recipe text directly.",
      })
    }

    return NextResponse.json({
      success: true,
      recipeName,
      ingredients: rawIngredients,
      instructions: rawInstructions,
    })
  } catch (error: unknown) {
    return NextResponse.json({
      fallbackRequired: true,
      error: error instanceof Error ? error.message : "Failed to extract recipe from URL.",
    })
  }
}
