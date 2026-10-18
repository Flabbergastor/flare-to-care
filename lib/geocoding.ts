export type GeocodeResult = {
  lat: number
  lng: number
  label: string
}

export type AddressSearchQuery = {
  street: string
  city: string
  state: string
}

export async function geocodeAddress(
  input: AddressSearchQuery
): Promise<GeocodeResult> {
  const params = new URLSearchParams({
    street: input.street.trim(),
    city: input.city.trim(),
    state: input.state.trim(),
  })

  const response = await fetch(`/api/geocode?${params}`)

  const data = (await response.json()) as GeocodeResult & { error?: string }

  if (!response.ok) {
    throw new Error(data.error ?? "Unable to find that address.")
  }

  return data
}

export async function reverseGeocode(
  lat: number,
  lng: number
): Promise<string> {
  const params = new URLSearchParams({
    lat: String(lat),
    lng: String(lng),
  })
  const response = await fetch(`/api/reverse-geocode?${params}`)
  const data = (await response.json()) as { label?: string; error?: string }

  if (!response.ok || !data.label) {
    return "your current location"
  }

  return data.label
}
