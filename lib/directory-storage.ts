import { createClient } from "@/lib/supabase/browser"
import { SEED_PROVIDERS } from "@/lib/providers-seed"
import { resolveLocationQuery, DEFAULT_LOCATION } from "@/lib/location"
import { inferCareApproach, inferModalityTags } from "@/lib/taxonomies"
import type {
  Provider,
  ProviderCategory,
  CareApproach,
  CareFormat,
  ProviderSubmissionInput,
  OutdatedReportReason,
  ProviderOutdatedReport,
} from "@/types/directory"

const CARE_TEAM_STORAGE_KEY = "ftc_care_team_ids"
const COMMUNITY_PROVIDERS_KEY = "ftc_community_providers"
const PROVIDER_REPORTS_KEY = "ftc_provider_reports"

interface SupabaseProviderRow {
  id: string
  name: string
  credentials: string
  category: ProviderCategory
  care_approach?: CareApproach | null
  modalities?: string[] | null
  specialty: string
  clinic_name: string
  neighborhood: string
  address: string
  city: string
  state: string
  zip: string
  latitude: number
  longitude: number
  phone: string
  email: string
  website?: string | null
  booking_url?: string | null
  care_formats: CareFormat[]
  telehealth_states: string[]
  accepting_new_patients: boolean
  next_available_days: number
  next_available_label: string
  insurance_accepted: string[]
  sliding_scale: boolean
  conditions_treated: string[]
  bio: string
  languages: string[]
  verified?: boolean
  is_community_submitted?: boolean
  created_at?: string
}

function mapRowToProvider(row: SupabaseProviderRow): Provider {
  return {
    id: row.id,
    name: row.name,
    credentials: row.credentials ?? "",
    category: row.category,
    careApproach: row.care_approach ?? inferCareApproach(row.category, row.specialty),
    modalities:
      Array.isArray(row.modalities) && row.modalities.length > 0
        ? row.modalities
        : inferModalityTags(row.category, row.specialty),
    specialty: row.specialty,
    clinicName: row.clinic_name,
    neighborhood: row.neighborhood || row.city,
    address: row.address,
    city: row.city,
    state: row.state,
    zip: row.zip,
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    phone: row.phone,
    email: row.email,
    website: row.website ?? undefined,
    bookingUrl: row.booking_url ?? undefined,
    careFormats: Array.isArray(row.care_formats) ? row.care_formats : ["in-person"],
    telehealthStates: Array.isArray(row.telehealth_states) ? row.telehealth_states : [],
    acceptingNewPatients: Boolean(row.accepting_new_patients),
    nextAvailableDays: Number(row.next_available_days ?? 7),
    nextAvailableLabel: row.next_available_label || "Next week",
    insuranceAccepted: Array.isArray(row.insurance_accepted) ? row.insurance_accepted : [],
    slidingScale: Boolean(row.sliding_scale),
    conditionsTreated: Array.isArray(row.conditions_treated) ? row.conditions_treated : [],
    bio: row.bio ?? "",
    languages: Array.isArray(row.languages) && row.languages.length > 0 ? row.languages : ["English"],
    verified: Boolean(row.verified),
    isCommunitySubmitted: Boolean(row.is_community_submitted),
    createdAt: row.created_at,
  }
}

export function getLocalCommunityProviders(): Provider[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(COMMUNITY_PROVIDERS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as Provider[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function mergeProviders(base: Provider[], community: Provider[]): Provider[] {
  const byId = new Map<string, Provider>()
  for (const p of base) byId.set(p.id, p)
  for (const c of community) byId.set(c.id, c)
  return Array.from(byId.values())
}

/**
 * Fetches providers from Supabase `providers` table if available and populated,
 * falling back seamlessly to the local seed dataset + local community submissions.
 */
export async function fetchDirectoryProviders(): Promise<{
  providers: Provider[]
  source: "supabase" | "seed"
}> {
  const localCommunity = getLocalCommunityProviders()
  const supabase = createClient()

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("providers")
        .select("*")
        .limit(250)

      if (!error && Array.isArray(data) && data.length > 0) {
        const mapped = (data as SupabaseProviderRow[]).map(mapRowToProvider)
        return {
          providers: mergeProviders(mapped, localCommunity),
          source: "supabase",
        }
      }
    } catch {
      // Fall back to bundled seed dataset silently
    }
  }

  return {
    providers: mergeProviders(SEED_PROVIDERS, localCommunity),
    source: "seed",
  }
}

export async function fetchLiveNppesProviders(params: {
  zip?: string
  city?: string
  state?: string
  lat?: number
  lng?: number
  category?: ProviderCategory | "all"
}): Promise<Provider[]> {
  try {
    const sp = new URLSearchParams()
    if (params.zip) sp.set("zip", params.zip)
    if (params.city) sp.set("city", params.city)
    if (params.state) sp.set("state", params.state)
    if (typeof params.lat === "number") sp.set("lat", String(params.lat))
    if (typeof params.lng === "number") sp.set("lng", String(params.lng))
    sp.set("category", params.category ?? "all")

    const res = await fetch(`/api/providers?${sp.toString()}`)
    if (!res.ok) return []
    const data = (await res.json()) as { providers?: Provider[] }
    return Array.isArray(data.providers) ? data.providers : []
  } catch {
    return []
  }
}

/**
 * Submits a new community provider locally (and best-effort to Supabase if the table exists).
 */
export async function submitCommunityProvider(
  input: ProviderSubmissionInput
): Promise<Provider> {
  const resolved =
    resolveLocationQuery(input.zip.trim()) ??
    resolveLocationQuery(`${input.city.trim()}, ${input.state.trim()}`) ??
    DEFAULT_LOCATION

  // Slight jitter if falling back so pins don't overlap identically
  const id = `community-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  const newProvider: Provider = {
    id,
    name: input.name.trim(),
    credentials: input.credentials.trim(),
    category: input.category,
    careApproach:
      input.careApproach ?? inferCareApproach(input.category, input.specialty),
    modalities:
      input.modalities && input.modalities.length > 0
        ? input.modalities
        : inferModalityTags(input.category, input.specialty),
    specialty: input.specialty.trim(),
    clinicName: input.clinicName.trim(),
    neighborhood: input.city.trim(),
    address: input.address.trim(),
    city: input.city.trim(),
    state: input.state.trim().toUpperCase(),
    zip: input.zip.trim(),
    latitude: resolved.lat,
    longitude: resolved.lng,
    phone: input.phone.trim(),
    email: input.email?.trim() || undefined,
    source: "community",
    website: input.website?.trim() || undefined,
    careFormats: input.careFormats.length > 0 ? input.careFormats : ["in-person"],
    telehealthStates: input.careFormats.includes("telehealth")
      ? [input.state.trim().toUpperCase()]
      : [],
    acceptingNewPatients: input.acceptingNewPatients,
    nextAvailableDays: 7,
    nextAvailableLabel: "Contact for availability",
    insuranceAccepted:
      input.insuranceAccepted.length > 0
        ? input.insuranceAccepted
        : ["Contact clinic to confirm"],
    slidingScale: input.slidingScale,
    conditionsTreated: ["Community Recommended"],
    bio: input.bio.trim() || `${input.specialty.trim()} at ${input.clinicName.trim()}.`,
    languages: ["English"],
    verified: false,
    isCommunitySubmitted: true,
    createdAt: new Date().toISOString(),
  }

  if (typeof window !== "undefined") {
    try {
      const existing = getLocalCommunityProviders()
      localStorage.setItem(
        COMMUNITY_PROVIDERS_KEY,
        JSON.stringify([newProvider, ...existing])
      )
    } catch {
      // Ignore storage errors
    }
  }

  const supabase = createClient()
  if (supabase) {
    try {
      await supabase.from("providers").insert({
        id: newProvider.id,
        name: newProvider.name,
        credentials: newProvider.credentials,
        category: newProvider.category,
        care_approach: newProvider.careApproach ?? "integrative-functional",
        modalities: newProvider.modalities ?? [],
        specialty: newProvider.specialty,
        clinic_name: newProvider.clinicName,
        neighborhood: newProvider.neighborhood,
        address: newProvider.address,
        city: newProvider.city,
        state: newProvider.state,
        zip: newProvider.zip,
        latitude: newProvider.latitude,
        longitude: newProvider.longitude,
        phone: newProvider.phone,
        email: newProvider.email,
        website: newProvider.website ?? null,
        care_formats: newProvider.careFormats,
        telehealth_states: newProvider.telehealthStates,
        accepting_new_patients: newProvider.acceptingNewPatients,
        next_available_days: newProvider.nextAvailableDays,
        next_available_label: newProvider.nextAvailableLabel,
        insurance_accepted: newProvider.insuranceAccepted,
        sliding_scale: newProvider.slidingScale,
        conditions_treated: newProvider.conditionsTreated,
        bio: newProvider.bio,
        languages: newProvider.languages,
        verified: false,
        is_community_submitted: true,
      })
    } catch {
      // Keep local submission if remote table is not yet migrated
    }
  }

  return newProvider
}

export function getSavedCareTeamIds(): string[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(CARE_TEAM_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as string[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function toggleCareTeamProvider(providerId: string): string[] {
  const current = getSavedCareTeamIds()
  const exists = current.includes(providerId)
  const next = exists
    ? current.filter((id) => id !== providerId)
    : [providerId, ...current]

  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(CARE_TEAM_STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Ignore storage errors
    }
  }
  return next
}

export function getReportedProviderIds(): string[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(PROVIDER_REPORTS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as ProviderOutdatedReport[]
    if (!Array.isArray(parsed)) return []
    return Array.from(new Set(parsed.map((r) => r.providerId)))
  } catch {
    return []
  }
}

export async function submitProviderOutdatedReport(input: {
  providerId: string
  providerName: string
  npi?: string
  reason: OutdatedReportReason
  correctedInfo?: string
  notes?: string
}): Promise<ProviderOutdatedReport> {
  const report: ProviderOutdatedReport = {
    id: `rep-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    providerId: input.providerId,
    providerName: input.providerName,
    npi: input.npi,
    reason: input.reason,
    correctedInfo: input.correctedInfo?.trim() || undefined,
    notes: input.notes?.trim() || undefined,
    createdAt: new Date().toISOString(),
  }

  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(PROVIDER_REPORTS_KEY)
      const existing = raw ? (JSON.parse(raw) as ProviderOutdatedReport[]) : []
      const list = Array.isArray(existing) ? existing : []
      localStorage.setItem(PROVIDER_REPORTS_KEY, JSON.stringify([report, ...list]))
    } catch {
      // Ignore storage errors
    }
  }

  const supabase = createClient()
  if (supabase) {
    try {
      await supabase.from("provider_reports").insert({
        id: report.id,
        provider_id: report.providerId,
        provider_name: report.providerName,
        npi: report.npi ?? null,
        reason: report.reason,
        corrected_info: report.correctedInfo ?? null,
        notes: report.notes ?? null,
      })
    } catch {
      // Best-effort remote insert
    }
  }

  return report
}
