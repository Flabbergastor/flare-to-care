import {
  geocodeUsCensusAddress,
  normalizeStreetAbbreviations,
} from "@/lib/us-census-geocode"

type GeocodeHit = {
  lat: number
  lng: number
  label: string
}

type NominatimResult = {
  lat: string
  lon: string
  display_name: string
  address?: {
    city?: string
    town?: string
    village?: string
    state?: string
  }
}

export type AddressGeocodeInput = {
  street: string
  city: string
  state: string
}

function parseAddressInput(
  street: string,
  city: string,
  state: string
): AddressGeocodeInput {
  const trimmed = street.trim()

  if (city.trim() || !trimmed.includes(",")) {
    return {
      street: trimmed,
      city: city.trim(),
      state: state.trim(),
    }
  }

  const parts = trimmed.split(",").map((part) => part.trim()).filter(Boolean)

  if (parts.length >= 3) {
    return {
      street: parts[0],
      city: parts[1],
      state: parts[2].replace(/\d{5}(-\d{4})?.*$/, "").trim(),
    }
  }

  if (parts.length === 2) {
    return {
      street: parts[0],
      city: parts[1],
      state: state.trim(),
    }
  }

  return {
    street: trimmed,
    city: city.trim(),
    state: state.trim(),
  }
}

function normalize(value: string): string {
  return value.trim().toLowerCase()
}

function formatLabel(match: NominatimResult): string {
  const parts = match.display_name.split(",").map((part) => part.trim())

  if (/\d/.test(match.display_name) && parts.length >= 3) {
    return parts.slice(0, 3).join(", ")
  }

  return parts.slice(0, 2).join(", ")
}

function getResultCity(result: NominatimResult): string {
  return (
    result.address?.city ??
    result.address?.town ??
    result.address?.village ??
    ""
  )
}

function matchesCity(result: NominatimResult, city: string): boolean {
  const target = normalize(city)
  const resultCity = normalize(getResultCity(result))
  const display = normalize(result.display_name)

  return (
    resultCity.includes(target) ||
    target.includes(resultCity) ||
    display.includes(target)
  )
}

function matchesState(result: NominatimResult, state: string): boolean {
  const target = normalize(state)
  const resultState = normalize(result.address?.state ?? "")
  const display = normalize(result.display_name)

  if (target.length === 2) {
    return display.includes(`, ${target},`) || display.includes(`, ${target} `)
  }

  return resultState.includes(target) || display.includes(target)
}

function pickBestResult(
  results: NominatimResult[],
  city: string,
  state: string
): NominatimResult | null {
  if (results.length === 0) return null

  const cityMatches = results.filter((result) => matchesCity(result, city))
  if (cityMatches.length > 0) {
    const stateMatches = cityMatches.filter((result) =>
      matchesState(result, state)
    )
    if (stateMatches.length > 0) return stateMatches[0]
    return cityMatches[0]
  }

  const stateMatches = results.filter((result) => matchesState(result, state))
  if (stateMatches.length > 0) return stateMatches[0]

  return results[0]
}

async function searchNominatim(
  params: URLSearchParams
): Promise<NominatimResult[]> {
  const response = await fetch(
    `https://nominatim.openstreetmap.org/search?${params}`,
    {
      headers: {
        "User-Agent": "FlareToCare/1.0 (IBD restroom finder)",
      },
      cache: "no-store",
    }
  )

  if (!response.ok) return []

  return (await response.json()) as NominatimResult[]
}

async function geocodeAddress(
  input: AddressGeocodeInput
): Promise<GeocodeHit | null> {
  const street = normalizeStreetAbbreviations(input.street)
  const { city, state } = input

  if (!street || !city || !state) return null

  const structured = new URLSearchParams({
    street,
    city,
    state,
    country: "USA",
    format: "json",
    limit: "5",
    addressdetails: "1",
  })

  let results = await searchNominatim(structured)

  if (results.length === 0) {
    const combined = [street, city, state].join(", ")
    const freeform = new URLSearchParams({
      q: combined,
      format: "json",
      limit: "5",
      countrycodes: "us",
      addressdetails: "1",
    })
    results = await searchNominatim(freeform)
  }

  const match = pickBestResult(results, city, state)

  if (match && matchesCity(match, city)) {
    return {
      lat: Number(match.lat),
      lng: Number(match.lon),
      label: formatLabel(match),
    }
  }

  return geocodeUsCensusAddress({ street, city, state })
}

export async function geocodeAddressSearch(
  input: AddressGeocodeInput
): Promise<GeocodeHit | null> {
  const parsed = parseAddressInput(input.street, input.city, input.state)
  return geocodeAddress(parsed)
}

export function getAddressGeocodeError(
  input: AddressGeocodeInput
): string | null {
  const parsed = parseAddressInput(input.street, input.city, input.state)

  if (!parsed.street) {
    return "Enter a street address to search."
  }

  if (!parsed.city) {
    return "City is required."
  }

  if (!parsed.state) {
    return "State is required."
  }

  return null
}
