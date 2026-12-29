import { NextRequest, NextResponse } from "next/server"

const US_STATE_NAME_TO_CODE: Record<string, string> = {
  alabama: "AL",
  alaska: "AK",
  arizona: "AZ",
  arkansas: "AR",
  california: "CA",
  colorado: "CO",
  connecticut: "CT",
  delaware: "DE",
  "district of columbia": "DC",
  florida: "FL",
  georgia: "GA",
  hawaii: "HI",
  idaho: "ID",
  illinois: "IL",
  indiana: "IN",
  iowa: "IA",
  kansas: "KS",
  kentucky: "KY",
  louisiana: "LA",
  maine: "ME",
  maryland: "MD",
  massachusetts: "MA",
  michigan: "MI",
  minnesota: "MN",
  mississippi: "MS",
  missouri: "MO",
  montana: "MT",
  nebraska: "NE",
  nevada: "NV",
  "new hampshire": "NH",
  "new jersey": "NJ",
  "new mexico": "NM",
  "new york": "NY",
  "north carolina": "NC",
  "north dakota": "ND",
  ohio: "OH",
  oklahoma: "OK",
  oregon: "OR",
  pennsylvania: "PA",
  "rhode island": "RI",
  "south carolina": "SC",
  "south dakota": "SD",
  tennessee: "TN",
  texas: "TX",
  utah: "UT",
  vermont: "VT",
  virginia: "VA",
  washington: "WA",
  "west virginia": "WV",
  wisconsin: "WI",
  wyoming: "WY",
}

type NominatimReverseResult = {
  display_name: string
  address?: Record<string, string | undefined>
}

function formatReverseLabel(displayName: string): string {
  const parts = displayName.split(",").map((part) => part.trim())
  return parts.slice(0, 3).join(", ")
}

function resolveStateCode(addr: Record<string, string | undefined>): string | null {
  const iso = addr["ISO3166-2-lvl4"]
  if (iso && /^US-[A-Z]{2}$/i.test(iso.trim())) {
    return iso.trim().slice(3).toUpperCase()
  }
  const stateName = (addr.state || addr.region || "").trim().toLowerCase()
  if (stateName && US_STATE_NAME_TO_CODE[stateName]) {
    return US_STATE_NAME_TO_CODE[stateName]
  }
  if (/^[a-z]{2}$/i.test(stateName)) {
    return stateName.toUpperCase()
  }
  return null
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
  const city = (addr.city ||
    addr.town ||
    addr.village ||
    addr.hamlet ||
    addr.suburb ||
    addr.municipality ||
    addr.county ||
    null) as string | null
  const state = (addr.state || addr.region || null) as string | null
  const stateCode = resolveStateCode(addr)
  const zip = addr.postcode?.replace(/\D/g, "").slice(0, 5) || null
  const country = (addr.country || null) as string | null

  return NextResponse.json(
    {
      label: formatReverseLabel(result.display_name),
      street,
      city,
      state,
      stateCode,
      zip,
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
