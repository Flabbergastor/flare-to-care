import zipLookupData from "@/lib/us-zip-coords.json"
import type { Provider, UserLocation } from "@/types/directory"

interface ZipRecord {
  lat: number
  lng: number
  city: string
  state: string
}

const ZIP_TABLE = zipLookupData.zips as Record<string, ZipRecord>
const ZIP3_TABLE = zipLookupData.zip3 as Record<string, ZipRecord>

const EARTH_RADIUS_MILES = 3958.8
const LOCATION_STORAGE_KEY = "ftc_directory_location"

export type GeolocationFailureCode =
  | "insecure"
  | "unsupported"
  | "denied"
  | "unavailable"
  | "timeout"

export class GeolocationFailure extends Error {
  code: GeolocationFailureCode

  constructor(code: GeolocationFailureCode, message: string) {
    super(message)
    this.code = code
    this.name = "GeolocationFailure"
  }
}

export const DEFAULT_LOCATION: UserLocation = {
  lat: 34.2073,
  lng: -84.1402,
  label: "Cumming, GA (30040)",
  city: "Cumming",
  state: "GA",
  zip: "30040",
  source: "default",
}

export const QUICK_LOCATIONS: UserLocation[] = [
  DEFAULT_LOCATION,
  {
    lat: 34.0754,
    lng: -84.2941,
    label: "Alpharetta, GA (30009)",
    city: "Alpharetta",
    state: "GA",
    zip: "30009",
    source: "manual",
  },
  {
    lat: 33.7717,
    lng: -84.3781,
    label: "Atlanta, GA (30308)",
    city: "Atlanta",
    state: "GA",
    zip: "30308",
    source: "manual",
  },
  {
    lat: 40.7506,
    lng: -73.9971,
    label: "New York, NY (10001)",
    city: "New York",
    state: "NY",
    zip: "10001",
    source: "manual",
  },
  {
    lat: 30.2711,
    lng: -97.7437,
    label: "Austin, TX (78701)",
    city: "Austin",
    state: "TX",
    zip: "78701",
    source: "manual",
  },
  {
    lat: 41.8858,
    lng: -87.6229,
    label: "Chicago, IL (60601)",
    city: "Chicago",
    state: "IL",
    zip: "60601",
    source: "manual",
  },
]

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180
}

/**
 * Computes great-circle distance in miles between two coordinates using the Haversine formula.
 */
export function haversineDistanceMiles(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = toRadians(lat2 - lat1)
  const dLng = toRadians(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return Math.round(EARTH_RADIUS_MILES * c * 10) / 10
}

export function formatDistance(miles: number): string {
  if (miles < 0.1) return "< 0.1 mi away"
  return `${miles.toFixed(1)} mi away`
}

/**
 * Resolves a US 5-digit ZIP code or "City, ST" query strictly from the bundled local JSON.
 */
export function resolveLocationQuery(rawQuery: string): UserLocation | null {
  const cleaned = rawQuery.trim()
  if (!cleaned) return null

  const zipMatch = cleaned.match(/^(\d{5})(?:-\d{4})?$/)
  if (zipMatch) {
    const zip5 = zipMatch[1]
    const exact = ZIP_TABLE[zip5]
    if (exact) {
      return {
        lat: exact.lat,
        lng: exact.lng,
        label: `${exact.city}, ${exact.state} (${zip5})`,
        city: exact.city,
        state: exact.state,
        zip: zip5,
        source: "manual",
      }
    }

    const prefix3 = zip5.slice(0, 3)
    const regional = ZIP3_TABLE[prefix3]
    if (regional) {
      return {
        lat: regional.lat,
        lng: regional.lng,
        label: `${regional.city}, ${regional.state} (${zip5})`,
        city: regional.city,
        state: regional.state,
        zip: zip5,
        source: "manual",
      }
    }

    return null
  }

  const normalized = cleaned.toLowerCase().replace(/\s+/g, " ")
  const [rawCityPart, rawStatePart] = normalized.split(",").map((s) => s.trim())

  const entries = Object.entries(ZIP_TABLE)
  for (const [zip, record] of entries) {
    const cityLower = record.city.toLowerCase()
    const stateLower = record.state.toLowerCase()

    if (rawStatePart) {
      if (cityLower === rawCityPart && (stateLower === rawStatePart || stateLower.startsWith(rawStatePart))) {
        return {
          lat: record.lat,
          lng: record.lng,
          label: `${record.city}, ${record.state} (${zip})`,
          city: record.city,
          state: record.state,
          zip,
          source: "manual",
        }
      }
    } else if (cityLower === rawCityPart || cityLower.includes(rawCityPart)) {
      return {
        lat: record.lat,
        lng: record.lng,
        label: `${record.city}, ${record.state} (${zip})`,
        city: record.city,
        state: record.state,
        zip,
        source: "manual",
      }
    }
  }

  return null
}

/**
 * Resolves exact local ZIP/city matches immediately, and falls back to free Nominatim
 * lookup via `/api/location-search` for any other US ZIP code or City, ST.
 */
export async function resolveLocationQueryAsync(
  rawQuery: string
): Promise<UserLocation | null> {
  const cleaned = rawQuery.trim()
  if (!cleaned) return null

  const zipMatch = cleaned.match(/^(\d{5})(?:-\d{4})?$/)
  if (zipMatch) {
    const exactZip = ZIP_TABLE[zipMatch[1]]
    if (exactZip) {
      return {
        lat: exactZip.lat,
        lng: exactZip.lng,
        label: `${exactZip.city}, ${exactZip.state} (${zipMatch[1]})`,
        city: exactZip.city,
        state: exactZip.state,
        zip: zipMatch[1],
        source: "manual",
      }
    }
  }

  const localMatch = resolveLocationQuery(cleaned)
  if (localMatch && !zipMatch) {
    return localMatch
  }

  try {
    const res = await fetch(`/api/location-search?q=${encodeURIComponent(cleaned)}`)
    if (res.ok) {
      const data = (await res.json()) as {
        lat: number
        lng: number
        city: string
        state: string
        zip?: string
        label: string
      }
      if (typeof data.lat === "number" && typeof data.lng === "number") {
        return {
          lat: data.lat,
          lng: data.lng,
          city: data.city,
          state: data.state,
          zip: data.zip,
          label: data.label,
          source: "manual",
        }
      }
    }
  } catch {
    // Fall back to local 3-digit prefix lookup if offline
  }

  return localMatch
}

/**
 * Resolves coordinates from the local ZIP/city lookup without external API calls.
 */
export function lookupZipCoordinates(
  zip5: string,
  city?: string,
  state?: string
): { lat: number; lng: number } | null {
  const cleanZip = zip5.trim().slice(0, 5)
  if (/^\d{5}$/.test(cleanZip)) {
    const exact = ZIP_TABLE[cleanZip]
    if (exact) return { lat: exact.lat, lng: exact.lng }
  }

  if (city) {
    const cityLower = city.trim().toLowerCase()
    const stateLower = state?.trim().toLowerCase()
    for (const record of Object.values(ZIP_TABLE)) {
      if (
        record.city.toLowerCase() === cityLower &&
        (!stateLower || record.state.toLowerCase() === stateLower)
      ) {
        return { lat: record.lat, lng: record.lng }
      }
    }
  }

  if (/^\d{5}$/.test(cleanZip)) {
    const prefix3 = ZIP3_TABLE[cleanZip.slice(0, 3)]
    if (prefix3) return { lat: prefix3.lat, lng: prefix3.lng }
  }

  return null
}

/**
 * Matches raw GPS coordinates to the closest known local city/ZIP label (fallback when offline).
 */
export function nearestKnownLocation(lat: number, lng: number): UserLocation {
  let closestZip: string | null = null
  let closestRecord: ZipRecord | null = null
  let minMiles = Infinity

  for (const [zip, record] of Object.entries(ZIP_TABLE)) {
    const d = haversineDistanceMiles(lat, lng, record.lat, record.lng)
    if (d < minMiles) {
      minMiles = d
      closestZip = zip
      closestRecord = record
    }
  }

  if (closestRecord && closestZip && minMiles <= 35) {
    return {
      lat,
      lng,
      label: `${closestRecord.city}, ${closestRecord.state} (${closestZip})`,
      city: closestRecord.city,
      state: closestRecord.state,
      zip: closestZip,
      source: "gps",
    }
  }

  return {
    lat,
    lng,
    label: `Your GPS Location (${lat.toFixed(2)}, ${lng.toFixed(2)})`,
    city: "Current Location",
    state: "",
    source: "gps",
  }
}

export async function checkLocationPermission(): Promise<
  "granted" | "denied" | "prompt" | "unsupported"
> {
  if (typeof window === "undefined" || !navigator.geolocation) {
    return "unsupported"
  }
  if (!window.isSecureContext) {
    return "unsupported"
  }
  if (!navigator.permissions?.query) {
    return "prompt"
  }
  try {
    const status = await navigator.permissions.query({ name: "geolocation" })
    return status.state
  } catch {
    return "prompt"
  }
}

function getRawPosition(options: PositionOptions): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, options)
  })
}

function mapPositionError(err: GeolocationPositionError): GeolocationFailure {
  switch (err.code) {
    case err.PERMISSION_DENIED:
      return new GeolocationFailure(
        "denied",
        "Location access was denied by your browser or OS. Allow location in site settings, or enter your ZIP/city."
      )
    case err.TIMEOUT:
      return new GeolocationFailure(
        "timeout",
        "Finding your GPS coordinates timed out. Try again or enter your ZIP/city."
      )
    case err.POSITION_UNAVAILABLE:
    default:
      return new GeolocationFailure(
        "unavailable",
        "Your device could not determine its coordinates (Wi-Fi/Location Services may be off). Enter your ZIP or city instead."
      )
  }
}

export async function detectBrowserLocation(): Promise<UserLocation> {
  if (typeof window === "undefined" || !navigator.geolocation) {
    throw new GeolocationFailure(
      "unsupported",
      "Your browser does not support geolocation. Enter your ZIP or city instead."
    )
  }

  if (!window.isSecureContext) {
    throw new GeolocationFailure(
      "insecure",
      "Browser location requires localhost or HTTPS. Open via localhost or enter your ZIP/city."
    )
  }

  let position: GeolocationPosition
  try {
    position = await getRawPosition({
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0,
    })
  } catch (err) {
    const geoErr = err as GeolocationPositionError
    if (geoErr?.code === 1) {
      throw mapPositionError(geoErr)
    }
    // Retry once with lower accuracy / cached fix for desktop Wi-Fi browsers
    try {
      position = await getRawPosition({
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 60_000,
      })
    } catch (retryErr) {
      throw mapPositionError(retryErr as GeolocationPositionError)
    }
  }

  const lat = position.coords.latitude
  const lng = position.coords.longitude

  try {
    const res = await fetch(
      `/api/reverse-geocode?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}`
    )
    if (res.ok) {
      const data = (await res.json()) as {
        city?: string | null
        state?: string | null
        stateCode?: string | null
        zip?: string | null
      }
      const city = data.city?.trim()
      const stateCode = data.stateCode?.trim() || ""
      const zip = data.zip?.trim() || undefined
      if (city && (stateCode || zip)) {
        const label =
          [city, stateCode].filter(Boolean).join(", ") + (zip ? ` (${zip})` : "")
        return {
          lat,
          lng,
          label,
          city,
          state: stateCode,
          zip,
          source: "gps",
        }
      }
    }
  } catch {
    // Fall back to local ZIP table nearest match
  }

  return nearestKnownLocation(lat, lng)
}

export function getGoogleMapsDirectionsUrl(
  provider: Pick<Provider, "address" | "city" | "state" | "zip" | "latitude" | "longitude">
): string {
  const destination = provider.address
    ? `${provider.address}, ${provider.city}, ${provider.state} ${provider.zip}`
    : `${provider.latitude},${provider.longitude}`
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`
}

export function loadPersistedLocation(): UserLocation | null {
  if (typeof window === "undefined") return null
  try {
    const raw = localStorage.getItem(LOCATION_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as UserLocation
    if (
      typeof parsed?.lat === "number" &&
      typeof parsed?.lng === "number" &&
      typeof parsed?.label === "string"
    ) {
      return parsed
    }
    return null
  } catch {
    return null
  }
}

export function savePersistedLocation(location: UserLocation): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(location))
  } catch {
    // Ignore storage errors
  }
}
