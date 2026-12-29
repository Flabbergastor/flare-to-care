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

interface NominatimSearchHit {
  lat: string
  lon: string
  display_name: string
  address?: Record<string, string | undefined>
}

interface ZippopotamResponse {
  places?: Array<{
    "place name"?: string
    longitude?: string
    latitude?: string
    "state abbreviation"?: string
  }>
}

function resolveStateCode(addr: Record<string, string | undefined>): string {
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
  return ""
}

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? ""
  if (!q) {
    return NextResponse.json({ error: "Query parameter q is required." }, { status: 400 })
  }

  const isZip = /^\d{5}(?:-\d{4})?$/.test(q)
  const zip5 = isZip ? q.slice(0, 5) : ""

  // For 5-digit US ZIPs, resolve exact town + coordinates across all 50 states via free Zippopotam API
  if (zip5) {
    try {
      const zipRes = await fetch(`https://api.zippopotam.us/us/${zip5}`, {
        next: { revalidate: 2592000 },
      })
      if (zipRes.ok) {
        const zipData = (await zipRes.json()) as ZippopotamResponse
        const place = zipData.places?.[0]
        if (place?.latitude && place?.longitude && place["place name"]) {
          const city = place["place name"].trim()
          const state = (place["state abbreviation"] ?? "").trim().toUpperCase()
          const label = [city, state].filter(Boolean).join(", ") + ` (${zip5})`
          return NextResponse.json(
            {
              lat: Number(place.latitude),
              lng: Number(place.longitude),
              city,
              state,
              zip: zip5,
              label,
            },
            {
              headers: {
                "Cache-Control":
                  "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
              },
            }
          )
        }
      }
    } catch {
      // Fall through to Nominatim
    }
  }

  const params = new URLSearchParams({
    ...(zip5 ? { postalcode: zip5 } : { q }),
    countrycodes: "us",
    format: "json",
    addressdetails: "1",
    limit: "1",
  })

  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?${params.toString()}`,
      {
        headers: {
          "User-Agent": "FlareToCare/1.0 (IBD care directory)",
        },
        next: { revalidate: 86400 },
      }
    )

    if (!response.ok) {
      return NextResponse.json({ error: "Unable to resolve location." }, { status: 502 })
    }

    const hits = (await response.json()) as NominatimSearchHit[]
    const hit = hits[0]
    if (!hit) {
      return NextResponse.json({ error: "Location not found." }, { status: 404 })
    }

    const addr = hit.address ?? {}
    const city =
      addr.city ||
      addr.town ||
      addr.village ||
      addr.hamlet ||
      addr.suburb ||
      addr.municipality ||
      addr.county ||
      hit.display_name.split(",")[0]?.trim() ||
      "Selected Location"
    const state = resolveStateCode(addr)
    const zip =
      (zip5 || addr.postcode?.replace(/\D/g, "").slice(0, 5)) || ""
    const label = [city, state].filter(Boolean).join(", ") + (zip ? ` (${zip})` : "")

    return NextResponse.json(
      {
        lat: Number(hit.lat),
        lng: Number(hit.lon),
        city,
        state,
        zip: zip || undefined,
        label,
      },
      {
        headers: {
          "Cache-Control":
            "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
        },
      }
    )
  } catch {
    return NextResponse.json({ error: "Unable to resolve location." }, { status: 502 })
  }
}
