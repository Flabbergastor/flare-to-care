type CensusAddressMatch = {
  matchedAddress: string
  coordinates: { x: number; y: number }
  addressComponents?: {
    city?: string
    state?: string
    zip?: string
    streetName?: string
    fromAddress?: string
  }
}

type CensusResponse = {
  result?: {
    addressMatches?: CensusAddressMatch[]
  }
}

export function normalizeStreetAbbreviations(street: string): string {
  return street
    .replace(/\bRad\b/gi, "Rd")
    .replace(/\bRod\b/gi, "Rd")
    .replace(/\bStrt\b/gi, "St")
    .replace(/\bAv\b/gi, "Ave")
    .replace(/\bBlv\b/gi, "Blvd")
}

function formatCensusLabel(match: CensusAddressMatch): string {
  const parts = match.matchedAddress.split(",").map((part) => part.trim())
  return parts.slice(0, 3).join(", ")
}

function censusMatchesCity(match: CensusAddressMatch, city: string): boolean {
  const target = city.trim().toLowerCase()
  const matched = match.matchedAddress.toLowerCase()
  const component = match.addressComponents?.city?.toLowerCase() ?? ""

  return matched.includes(target) || component.includes(target)
}

function censusMatchesState(match: CensusAddressMatch, state: string): boolean {
  const target = state.trim().toLowerCase()
  const matched = match.matchedAddress.toLowerCase()
  const component = match.addressComponents?.state?.toLowerCase() ?? ""

  if (target.length === 2) {
    return (
      matched.includes(`, ${target.toUpperCase()},`) ||
      matched.includes(`, ${target.toUpperCase()} `) ||
      matched.endsWith(`, ${target.toUpperCase()}`) ||
      component === target
    )
  }

  return matched.includes(target) || component.includes(target)
}

async function fetchCensus(
  path: "onelineaddress" | "address",
  params: URLSearchParams
): Promise<CensusAddressMatch | null> {
  params.set("benchmark", "4")
  params.set("format", "json")

  const response = await fetch(
    `https://geocoding.geo.census.gov/geocoder/locations/${path}?${params}`,
    { cache: "no-store" }
  )

  if (!response.ok) return null

  const data = (await response.json()) as CensusResponse
  return data.result?.addressMatches?.[0] ?? null
}

export async function geocodeUsCensusAddress(input: {
  street?: string
  city?: string
  state?: string
}): Promise<{ lat: number; lng: number; label: string } | null> {
  const street = input.street
    ? normalizeStreetAbbreviations(input.street.trim())
    : ""
  const city = input.city?.trim() ?? ""
  const state = input.state?.trim() ?? ""

  if (!street && !city) return null

  let match: CensusAddressMatch | null = null

  if (street && city) {
    const oneLine = [street, city, state].filter(Boolean).join(", ")
    match = await fetchCensus(
      "onelineaddress",
      new URLSearchParams({ address: oneLine })
    )

    if (!match) {
      const structured = new URLSearchParams({ street, city })
      if (state) structured.set("state", state)
      match = await fetchCensus("address", structured)
    }
  } else if (city) {
    const oneLine = [city, state].filter(Boolean).join(", ")
    match = await fetchCensus(
      "onelineaddress",
      new URLSearchParams({ address: oneLine })
    )
  }

  if (!match) return null

  if (city && !censusMatchesCity(match, city)) return null
  if (state && !censusMatchesState(match, state)) return null

  return {
    lat: match.coordinates.y,
    lng: match.coordinates.x,
    label: formatCensusLabel(match),
  }
}
