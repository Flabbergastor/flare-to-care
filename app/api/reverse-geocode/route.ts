import { NextRequest, NextResponse } from "next/server"

type NominatimReverseResult = {
  display_name: string
  address?: Record<string, string | undefined>
}

function formatReverseLabel(displayName: string): string {
  const parts = displayName.split(",").map((part) => part.trim())
  return parts.slice(0, 3).join(", ")
}

export async function GET(request: NextRequest) {
  const lat = request.nextUrl.searchParams.get("lat")
  const lng = request.nextUrl.searchParams.get("lng")

  if (!lat || !lng) {
    return NextResponse.json(
      { error: "Latitude and longitude are required." },
      { status: 400 }
    )
  }

  const params = new URLSearchParams({
    lat,
    lon: lng,
    format: "json",
    addressdetails: "1",
  })

  const response = await fetch(
    `https://nominatim.openstreetmap.org/reverse?${params}`,
    {
      headers: {
        "User-Agent": "FlareToCare/1.0 (IBD restroom finder)",
      },
      next: { revalidate: 86400 },
    }
  )

  if (!response.ok) {
    return NextResponse.json(
      { error: "Unable to resolve your location." },
      { status: 502 }
    )
  }

  const result = (await response.json()) as NominatimReverseResult
  const addr = result.address ?? {}
  const street =
    [addr.house_number, addr.road].filter(Boolean).join(" ").trim() || null
  const city = (addr.city || addr.town || addr.village || addr.hamlet || null) as
    | string
    | null
  const state = (addr.state || addr.region || null) as string | null
  const country = (addr.country || null) as string | null

  return NextResponse.json(
    {
      label: formatReverseLabel(result.display_name),
      street,
      city,
      state,
      country,
    },
    {
      headers: {
        "Cache-Control":
          "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
      },
    }
  )
}
