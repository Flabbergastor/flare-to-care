import type { Restroom } from "@/types"

const BASE = "https://www.refugerestrooms.org/api/v1"

const idCache = new Map<number, Restroom>()
const locationCache = new Map<string, Restroom[]>()

export async function fetchRestroomById(id: number): Promise<Restroom | null> {
  if (idCache.has(id)) {
    return idCache.get(id)!
  }

  try {
    const response = await fetch(`${BASE}/restrooms/${id}.json`, {
      headers: {
        Accept: "application/json",
      },
    })

    if (!response.ok) {
      return null
    }

    const data = (await response.json()) as Restroom
    if (data && typeof data.id === "number") {
      idCache.set(data.id, data)
      return data
    }
    return null
  } catch {
    return null
  }
}

export async function fetchRestroomsByLocation(
  lat: number,
  lng: number
): Promise<Restroom[]> {
  const cacheKey = `${lat.toFixed(3)},${lng.toFixed(3)}`
  if (locationCache.has(cacheKey)) {
    return locationCache.get(cacheKey)!
  }

  const params = new URLSearchParams({
    lat: String(lat),
    lng: String(lng),
    page: "1",
    per_page: "50",
  })

  let attempts = 0
  let lastError: Error | null = null

  while (attempts < 3) {
    try {
      const response = await fetch(`${BASE}/restrooms/by_location?${params}`, {
        headers: {
          Accept: "application/json",
        },
      })

      if (response.ok) {
        const restrooms = (await response.json()) as Restroom[]
        locationCache.set(cacheKey, restrooms)
        for (const r of restrooms) {
          idCache.set(r.id, r)
        }
        return restrooms
      }
      throw new Error(`Refuge API returned status ${response.status}`)
    } catch (e) {
      attempts++
      lastError = e instanceof Error ? e : new Error("Failed to load restrooms")
      if (attempts < 3) {
        await new Promise((res) => setTimeout(res, 500 * attempts))
      }
    }
  }

  throw lastError ?? new Error("Failed to load restrooms")
}

export const GOOGLE_MAPS_HOME_URL = "https://www.google.com/maps"

export function getGoogleMapsDirectionsUrl(
  latitude: number,
  longitude: number
): string {
  const params = new URLSearchParams({
    api: "1",
    destination: `${latitude},${longitude}`,
  })

  return `https://www.google.com/maps/dir/?${params.toString()}`
}

export function getGoogleMapsCenteredUrl(latitude: number, longitude: number): string {
  const params = new URLSearchParams({
    q: `loc:${latitude},${longitude}`,
  })
  return `https://www.google.com/maps?${params.toString()}`
}
