const KEY = "remissio_last_search_center"

export type LastSearchCenter = { lat: number; lng: number }

export function persistLastSearchCenter(lat: number, lng: number): void {
  try {
    sessionStorage.setItem(
      KEY,
      JSON.stringify({ lat, lng } satisfies LastSearchCenter)
    )
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("remissio-last-search-center"))
    }
  } catch {
    /* ignore quota / private mode */
  }
}

export function readLastSearchCenter(): LastSearchCenter | null {
  try {
    const raw = sessionStorage.getItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as LastSearchCenter
    if (
      typeof parsed.lat === "number" &&
      typeof parsed.lng === "number" &&
      Number.isFinite(parsed.lat) &&
      Number.isFinite(parsed.lng)
    ) {
      return parsed
    }
  } catch {
    /* ignore */
  }
  return null
}
