import { NextRequest, NextResponse } from "next/server"
import {
  geocodeAddressSearch,
  getAddressGeocodeError,
} from "@/lib/address-geocode"

export async function GET(request: NextRequest) {
  const street = request.nextUrl.searchParams.get("street")?.trim() ?? ""
  const city = request.nextUrl.searchParams.get("city")?.trim() ?? ""
  const state = request.nextUrl.searchParams.get("state")?.trim() ?? ""

  const input = { street, city, state }
  const validationError = getAddressGeocodeError(input)

  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 })
  }

  try {
    const match = await geocodeAddressSearch(input)

    if (match) {
      return NextResponse.json(match, {
        headers: {
          "Cache-Control":
            "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
        },
      })
    }

    return NextResponse.json(
      {
        error:
          "We couldn't find that address. Double-check the street, city, and state, then try again.",
      },
      { status: 404 }
    )
  } catch {
    return NextResponse.json(
      { error: "Unable to look up that address right now." },
      { status: 502 }
    )
  }
}
