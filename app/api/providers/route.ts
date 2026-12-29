import { NextRequest, NextResponse } from "next/server"
import { lookupZipCoordinates } from "@/lib/location"
import { createClient as createServerSupabase } from "@/lib/supabase/server"
import {
  CATEGORY_TAXONOMIES,
  ALL_CATEGORY_QUERIES,
  classifyTaxonomyToCategory,
  inferCareApproach,
  inferModalityTags,
} from "@/lib/taxonomies"
import type { CareApproach, CareFormat, Provider, ProviderCategory } from "@/types/directory"

const NPPES_API_BASE = "https://npiregistry.cms.hhs.gov/api/"
const zipCoordRuntimeCache = new Map<string, { lat: number; lng: number } | null>()

const PRESERVE_UPPER = new Set([
  "NE",
  "NW",
  "SE",
  "SW",
  "N",
  "S",
  "E",
  "W",
  "PO",
  "MD",
  "DO",
  "PA",
  "NP",
  "RD",
  "RDN",
  "LCSW",
  "LMFT",
  "LPC",
  "DPT",
  "PT",
  "OT",
  "OTR",
  "DC",
  "ND",
  "LMT",
  "BAMS",
  "AHC",
  "DAOM",
  "CST",
  "SEP",
  "II",
  "III",
  "IV",
  "LLC",
  "PC",
  "PA-C",
])

interface NppesAddress {
  address_1?: string
  address_2?: string
  address_purpose?: string
  city?: string
  state?: string
  postal_code?: string
  telephone_number?: string
  fax_number?: string
}

interface NppesTaxonomy {
  code?: string
  desc?: string
  license?: string
  primary?: boolean
  state?: string
}

interface NppesBasic {
  first_name?: string
  middle_name?: string
  last_name?: string
  name_prefix?: string
  credential?: string
  status?: string
}

interface NppesResult {
  number?: string
  basic?: NppesBasic
  addresses?: NppesAddress[]
  taxonomies?: NppesTaxonomy[]
}

interface NppesApiResponse {
  result_count?: number
  results?: NppesResult[]
}

function smartTitleCase(value: string | undefined): string {
  if (!value) return ""
  return value
    .trim()
    .split(/\s+/)
    .map((token) => {
      const bare = token.replace(/[.,]/g, "").toUpperCase()
      if (PRESERVE_UPPER.has(bare)) return token.toUpperCase()
      return token
        .toLowerCase()
        .replace(/(^|[-'/])([a-z])/g, (_, sep: string, ch: string) => sep + ch.toUpperCase())
    })
    .join(" ")
}

function formatPhone(raw: string | undefined): string {
  if (!raw) return "Call office"
  const digits = raw.replace(/\D/g, "")
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
  }
  return raw.trim()
}

function deterministicOffset(npi: string): { dLat: number; dLng: number } {
  let hash = 0
  for (let i = 0; i < npi.length; i += 1) {
    hash = (hash * 31 + npi.charCodeAt(i)) % 100000
  }
  const angle = (hash % 360) * (Math.PI / 180)
  const radius = 0.0015 + ((hash % 45) / 45) * 0.0055
  return {
    dLat: Math.sin(angle) * radius,
    dLng: Math.cos(angle) * radius,
  }
}

async function resolveRemoteZipCoord(
  zip5: string
): Promise<{ lat: number; lng: number } | null> {
  if (!/^\d{5}$/.test(zip5)) return null
  if (zipCoordRuntimeCache.has(zip5)) {
    return zipCoordRuntimeCache.get(zip5) ?? null
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 2500)
  try {
    const res = await fetch(`https://api.zippopotam.us/us/${zip5}`, {
      signal: controller.signal,
      next: { revalidate: 2592000 },
    })
    clearTimeout(timeoutId)
    if (!res.ok) {
      zipCoordRuntimeCache.set(zip5, null)
      return null
    }
    const data = (await res.json()) as {
      places?: Array<{ latitude?: string; longitude?: string }>
    }
    const place = data.places?.[0]
    if (place?.latitude && place?.longitude) {
      const coords = {
        lat: Number(place.latitude),
        lng: Number(place.longitude),
      }
      zipCoordRuntimeCache.set(zip5, coords)
      return coords
    }
    zipCoordRuntimeCache.set(zip5, null)
    return null
  } catch {
    clearTimeout(timeoutId)
    return null
  }
}

async function queryNppes(params: Record<string, string>): Promise<NppesResult[]> {
  const sp = new URLSearchParams({
    version: "2.1",
    enumeration_type: "NPI-1",
    ...params,
  })

  try {
    const res = await fetch(`${NPPES_API_BASE}?${sp.toString()}`, {
      next: { revalidate: 86400 },
      headers: { Accept: "application/json" },
    })
    if (!res.ok) return []
    const json = (await res.json()) as NppesApiResponse
    return Array.isArray(json.results) ? json.results : []
  } catch {
    return []
  }
}

function normalizeNppesResult(
  raw: NppesResult,
  fallbackCategory: ProviderCategory,
  fallbackCenter: { lat: number; lng: number } | null,
  requestedState: string,
  requestedZip3: string,
  remoteZipCoords: Map<string, { lat: number; lng: number }>
): Provider | null {
  const npi = raw.number?.trim()
  const basic = raw.basic
  if (!npi || !basic || basic.status === "D") return null

  const first = smartTitleCase(basic.first_name)
  const last = smartTitleCase(basic.last_name)
  if (!first || !last) return null

  const prefix = basic.name_prefix?.trim()
  const hasDrPrefix = prefix && prefix.toLowerCase().startsWith("dr")
  const displayName = hasDrPrefix ? `Dr. ${first} ${last}` : `${first} ${last}`

  const addresses = raw.addresses ?? []
  const locAddr =
    addresses.find(
      (a) =>
        a.address_purpose === "LOCATION" &&
        (!requestedState || (a.state ?? "").trim().toUpperCase() === requestedState)
    ) ??
    addresses.find((a) => a.address_purpose === "LOCATION") ??
    addresses[0]
  if (!locAddr) return null

  const city = smartTitleCase(locAddr.city)
  const state = (locAddr.state ?? "").trim().toUpperCase()
  const zip5 = (locAddr.postal_code ?? "").replace(/\D/g, "").slice(0, 5)
  if (!city || !state) return null
  if (requestedState && state !== requestedState) return null

  const sameRegionFallback =
    (!requestedZip3 || zip5.startsWith(requestedZip3) || (!requestedZip3 && state === requestedState))
      ? fallbackCenter
      : null
  const resolvedCoords =
    remoteZipCoords.get(zip5) ??
    lookupZipCoordinates(zip5, city, state) ??
    sameRegionFallback
  if (!resolvedCoords) return null

  const { dLat, dLng } = deterministicOffset(npi)

  const taxonomies = raw.taxonomies ?? []
  const primaryTax = taxonomies.find((t) => t.primary) ?? taxonomies[0]
  const rawSpecialty = primaryTax?.desc?.trim() || "Healthcare Provider"
  const cleanSpecialty = rawSpecialty.replace(/^Internal Medicine,\s*/i, "")
  const category = classifyTaxonomyToCategory(
    primaryTax?.code,
    rawSpecialty,
    fallbackCategory
  )
  const careApproach = inferCareApproach(category, cleanSpecialty)
  const modalities = inferModalityTags(category, cleanSpecialty)

  const street1 = smartTitleCase(locAddr.address_1)
  const street2 = smartTitleCase(locAddr.address_2)
  const fullAddress = [street1, street2].filter(Boolean).join(", ")

  const credentials = (basic.credential ?? "").replace(/\./g, "").trim()

  return {
    id: `npi-${npi}`,
    npi,
    name: displayName,
    credentials,
    category,
    careApproach,
    modalities,
    specialty: cleanSpecialty,
    clinicName: `${city} ${cleanSpecialty} Practice`,
    neighborhood: city,
    address: fullAddress || `${city}, ${state} ${zip5}`,
    city,
    state,
    zip: zip5,
    latitude: Number((resolvedCoords.lat + dLat).toFixed(5)),
    longitude: Number((resolvedCoords.lng + dLng).toFixed(5)),
    phone: formatPhone(locAddr.telephone_number),
    fax: locAddr.fax_number ? formatPhone(locAddr.fax_number) : undefined,
    taxonomyCode: primaryTax?.code,
    licenseState: primaryTax?.state || state,
    source: "nppes",
    careFormats: ["in-person"],
    telehealthStates: [],
    acceptingNewPatients: true,
    nextAvailableDays: 7,
    nextAvailableLabel: "Call to confirm",
    insuranceAccepted: ["Call clinic to confirm"],
    slidingScale: false,
    conditionsTreated: [cleanSpecialty, "Licensed Care"],
    bio: `Licensed ${cleanSpecialty}${credentials ? ` (${credentials})` : ""} practicing in ${city}, ${state}. Verified via CMS National Provider Identifier (NPI #${npi}).`,
    languages: ["English"],
    verified: true,
  }
}

export async function GET(request: NextRequest) {
  const zip = request.nextUrl.searchParams.get("zip")?.replace(/\D/g, "").slice(0, 5) ?? ""
  const city = request.nextUrl.searchParams.get("city")?.trim() ?? ""
  const state = request.nextUrl.searchParams.get("state")?.trim().toUpperCase().slice(0, 2) ?? ""
  const latParam = Number(request.nextUrl.searchParams.get("lat"))
  const lngParam = Number(request.nextUrl.searchParams.get("lng"))
  const rawCat = request.nextUrl.searchParams.get("category")?.trim() ?? "all"

  const validCategory =
    rawCat === "all" || rawCat in CATEGORY_TAXONOMIES
      ? (rawCat as ProviderCategory | "all")
      : "all"

  if (!zip && !city && !state) {
    return NextResponse.json(
      { error: "Provide at least zip, city, or state." },
      { status: 400 }
    )
  }

  const passedCenter =
    Number.isFinite(latParam) && Number.isFinite(lngParam) && latParam !== 0 && lngParam !== 0
      ? { lat: latParam, lng: lngParam }
      : null
  const fallbackCenter = lookupZipCoordinates(zip, city, state) ?? passedCenter

  const queries: { taxonomy: string; category: ProviderCategory; params: Record<string, string> }[] = []

  if (validCategory === "all") {
    const coreExact = [
      { taxonomy: "Gastroenterology", category: "physicians" as const },
      { taxonomy: "Family Medicine", category: "physicians" as const },
      { taxonomy: "Dietitian", category: "nutrition" as const },
      { taxonomy: "Counselor", category: "mental-health" as const },
      { taxonomy: "Chiropractor", category: "integrative" as const },
      { taxonomy: "Physical Therapist", category: "rehab" as const },
    ]

    if (zip.length === 5) {
      for (const item of coreExact) {
        queries.push({
          ...item,
          params: { postal_code: `${zip}*`, taxonomy_description: item.taxonomy, limit: "6" },
        })
      }
      for (const item of ALL_CATEGORY_QUERIES) {
        queries.push({
          ...item,
          params: {
            postal_code: `${zip.slice(0, 3)}*`,
            ...(state ? { state } : {}),
            taxonomy_description: item.taxonomy,
            limit: "6",
          },
        })
      }
    } else {
      for (const item of ALL_CATEGORY_QUERIES) {
        queries.push({
          ...item,
          params: {
            ...(city ? { city } : {}),
            ...(state ? { state } : {}),
            taxonomy_description: item.taxonomy,
            limit: "8",
          },
        })
      }
    }
  } else {
    const taxonomies = CATEGORY_TAXONOMIES[validCategory]
    for (const taxonomy of taxonomies) {
      if (zip.length === 5) {
        queries.push({
          taxonomy,
          category: validCategory,
          params: { postal_code: `${zip}*`, taxonomy_description: taxonomy, limit: "10" },
        })
        queries.push({
          taxonomy,
          category: validCategory,
          params: {
            postal_code: `${zip.slice(0, 3)}*`,
            ...(state ? { state } : {}),
            taxonomy_description: taxonomy,
            limit: "15",
          },
        })
      } else {
        queries.push({
          taxonomy,
          category: validCategory,
          params: {
            ...(city ? { city } : {}),
            ...(state ? { state } : {}),
            taxonomy_description: taxonomy,
            limit: "15",
          },
        })
      }
    }
  }

  const settled = await Promise.all(
    queries.map(async (q) => ({
      category: q.category,
      results: await queryNppes(q.params),
    }))
  )

  const requestedZip3 = zip.length === 5 ? zip.slice(0, 3) : ""

  // Resolve up to 15 unique returned ZIPs not in local lookup via free Zippopotam API
  const unknownZips = new Set<string>()
  for (const batch of settled) {
    for (const item of batch.results) {
      const addresses = item.addresses ?? []
      const locAddr =
        addresses.find(
          (a) =>
            a.address_purpose === "LOCATION" &&
            (!state || (a.state ?? "").trim().toUpperCase() === state)
        ) ??
        addresses.find((a) => a.address_purpose === "LOCATION") ??
        addresses[0]
      const itemState = (locAddr?.state ?? "").trim().toUpperCase()
      const z5 = (locAddr?.postal_code ?? "").replace(/\D/g, "").slice(0, 5)
      if (
        z5.length === 5 &&
        (!state || itemState === state) &&
        !lookupZipCoordinates(z5, locAddr?.city, itemState)
      ) {
        unknownZips.add(z5)
      }
      if (unknownZips.size >= 15) break
    }
    if (unknownZips.size >= 15) break
  }

  const remoteZipCoords = new Map<string, { lat: number; lng: number }>()
  if (unknownZips.size > 0) {
    await Promise.all(
      Array.from(unknownZips).map(async (z5) => {
        const coords = await resolveRemoteZipCoord(z5)
        if (coords) remoteZipCoords.set(z5, coords)
      })
    )
  }

  const byNpi = new Map<string, Provider>()
  for (const batch of settled) {
    for (const item of batch.results) {
      const normalized = normalizeNppesResult(
        item,
        batch.category,
        fallbackCenter,
        state,
        requestedZip3,
        remoteZipCoords
      )
      if (normalized && !byNpi.has(normalized.id)) {
        byNpi.set(normalized.id, normalized)
      }
    }
  }

  const providers = Array.from(byNpi.values())

  // Best-effort merge of community/approved rows stored in Supabase `providers` table
  try {
    const supabase = await createServerSupabase()
    if (supabase) {
      let query = supabase.from("providers").select("*").limit(100)
      if (validCategory !== "all") {
        query = query.eq("category", validCategory)
      }
      const { data, error } = await query
      if (!error && Array.isArray(data)) {
        const existingIds = new Set(providers.map((p) => p.id))
        for (const row of data as Array<Record<string, unknown>>) {
          const id = String(row.id ?? "")
          if (!id || existingIds.has(id)) continue
          const cat = String(row.category ?? "physicians") as ProviderCategory
          const spec = String(row.specialty ?? "")
          providers.push({
            id,
            name: String(row.name ?? ""),
            credentials: String(row.credentials ?? ""),
            category: cat,
            careApproach:
              (row.care_approach as CareApproach | undefined) ??
              inferCareApproach(cat, spec),
            modalities: Array.isArray(row.modalities) && row.modalities.length > 0
              ? (row.modalities as string[])
              : inferModalityTags(cat, spec),
            specialty: spec,
            clinicName: String(row.clinic_name ?? ""),
            neighborhood: String(row.neighborhood ?? row.city ?? ""),
            address: String(row.address ?? ""),
            city: String(row.city ?? ""),
            state: String(row.state ?? ""),
            zip: String(row.zip ?? ""),
            latitude: Number(row.latitude ?? 0),
            longitude: Number(row.longitude ?? 0),
            phone: String(row.phone ?? ""),
            email: row.email ? String(row.email) : undefined,
            website: row.website ? String(row.website) : undefined,
            bookingUrl: row.booking_url ? String(row.booking_url) : undefined,
            careFormats: Array.isArray(row.care_formats)
              ? (row.care_formats as CareFormat[])
              : ["in-person"],
            telehealthStates: Array.isArray(row.telehealth_states)
              ? (row.telehealth_states as string[])
              : [],
            acceptingNewPatients: Boolean(row.accepting_new_patients ?? true),
            nextAvailableDays: Number(row.next_available_days ?? 7),
            nextAvailableLabel: String(row.next_available_label ?? "Contact office"),
            insuranceAccepted: Array.isArray(row.insurance_accepted)
              ? (row.insurance_accepted as string[])
              : [],
            slidingScale: Boolean(row.sliding_scale),
            conditionsTreated: Array.isArray(row.conditions_treated)
              ? (row.conditions_treated as string[])
              : [],
            bio: String(row.bio ?? ""),
            languages: Array.isArray(row.languages)
              ? (row.languages as string[])
              : ["English"],
            verified: Boolean(row.verified),
            isCommunitySubmitted: Boolean(row.is_community_submitted),
            source: row.is_community_submitted ? "community" : "supabase",
          })
        }
      }
    }
  } catch {
    // Gracefully ignore if Supabase table isn't migrated yet
  }

  return NextResponse.json(
    {
      providers,
      meta: {
        source: "nppes",
        count: providers.length,
        cached: true,
      },
    },
    {
      headers: {
        "Cache-Control":
          "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
      },
    }
  )
}
