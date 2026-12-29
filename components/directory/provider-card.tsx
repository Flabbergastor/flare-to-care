"use client"

import {
  MapPin,
  Phone,
  Navigation,
  ExternalLink,
  Mail,
  Bookmark,
  CheckCircle2,
  Video,
  Building2,
  CalendarClock,
  ShieldCheck,
  ChevronRight,
  Flag,
  Search,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { formatDistance, getGoogleMapsDirectionsUrl } from "@/lib/location"
import { CATEGORY_META, type ProviderWithDistance } from "@/types/directory"

interface ProviderCardProps {
  provider: ProviderWithDistance
  isSaved: boolean
  isReported?: boolean
  onToggleSave: (id: string) => void
  onOpenDetails: (provider: ProviderWithDistance) => void
  onOpenOutreach: (provider: ProviderWithDistance) => void
  onOpenReport: (provider: ProviderWithDistance) => void
}

export function ProviderCard({
  provider,
  isSaved,
  isReported = false,
  onToggleSave,
  onOpenDetails,
  onOpenOutreach,
  onOpenReport,
}: ProviderCardProps) {
  const categoryLabel = CATEGORY_META[provider.category].shortLabel
  const directionsUrl = getGoogleMapsDirectionsUrl(provider)
  const websiteUrl = provider.bookingUrl || provider.website
  const searchLookupUrl = `https://www.google.com/search?q=${encodeURIComponent(
    `${provider.name} ${provider.credentials} ${provider.city} ${provider.state}`.trim()
  )}`
  const isNpiVerified = Boolean(provider.npi || provider.source === "nppes")
  const isCommunityListed = Boolean(
    provider.isCommunitySubmitted || provider.source === "community" || provider.source === "supabase"
  )

  return (
    <article className="editorial-card editorial-card-interactive p-4 sm:p-5 flex flex-col justify-between gap-3.5 sm:gap-4">
      <div className="space-y-3">
        {/* Top Metadata Row: Distance Badge + Category + Save */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#d9c8fa] text-[#120d1d] border border-[#9366e8] text-xs font-extrabold">
              <MapPin className="h-3 w-3 shrink-0" />
              {formatDistance(provider.distanceMiles)}
            </span>
            <Badge variant="secondary" className="font-bold text-[11px]">
              {categoryLabel}
            </Badge>
            {isNpiVerified && (
              <Badge
                variant="outline"
                className="font-bold text-[10px] border-emerald-300 text-[#15803d] dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40"
              >
                Verified NPI{provider.npi ? ` #${provider.npi}` : ""}
              </Badge>
            )}
            {isCommunityListed && (
              <Badge variant="outline" className="font-bold text-[10px]">
                Community Listed
              </Badge>
            )}
            {isReported && (
              <Badge
                variant="outline"
                className="font-bold text-[10px] border-amber-400 text-[#b45309] dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40"
              >
                Update Flagged
              </Badge>
            )}
          </div>

          <button
            type="button"
            onClick={() => onToggleSave(provider.id)}
            aria-label={isSaved ? `Remove ${provider.name} from My Care Team` : `Save ${provider.name} to My Care Team`}
            title={isSaved ? "Saved in My Care Team" : "Save to My Care Team"}
            className={`h-11 w-11 sm:h-9 sm:w-9 inline-flex items-center justify-center rounded-xl border transition-colors shrink-0 ${
              isSaved
                ? "bg-[#120d1d] text-[#d9c8fa] border-[#120d1d] dark:bg-[#d9c8fa] dark:text-[#120d1d]"
                : "bg-secondary/60 text-foreground border-border hover:bg-secondary"
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} />
          </button>
        </div>

        {/* Name, Credentials & Specialty */}
        <div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <h2 className="font-editorial text-lg sm:text-2xl font-bold text-foreground leading-snug">
              {provider.name}
            </h2>
            {provider.credentials && (
              <span className="text-xs font-extrabold text-muted-foreground">
                {provider.credentials}
              </span>
            )}
            {provider.verified && (
              <CheckCircle2
                className="h-4 w-4 text-[#15803d] dark:text-emerald-400 shrink-0"
                aria-label="Verified listing"
              />
            )}
          </div>
          <p className="text-sm font-extrabold text-[#4c1d95] dark:text-[#d9c8fa] mt-0.5">
            {provider.specialty}
          </p>
          <p className="text-xs font-semibold text-muted-foreground mt-0.5">
            {provider.clinicName} • {provider.neighborhood || provider.city}, {provider.state}
          </p>
        </div>

        {/* Format, Availability & Sliding Scale */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
          {provider.careFormats.includes("in-person") && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-secondary text-foreground border border-border">
              <Building2 className="h-3 w-3" />
              In-Person
            </span>
          )}
          {provider.careFormats.includes("telehealth") && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-secondary text-foreground border border-border">
              <Video className="h-3 w-3" />
              Telehealth
              {provider.telehealthStates.includes("ALL")
                ? " (All US)"
                : provider.telehealthStates.length > 0
                  ? ` (${provider.telehealthStates.slice(0, 3).join(", ")})`
                  : ""}
            </span>
          )}
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border ${
              provider.acceptingNewPatients
                ? "bg-emerald-50 text-[#15803d] border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800"
                : "bg-amber-50 text-[#b45309] border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800"
            }`}
          >
            <CalendarClock className="h-3 w-3" />
            {provider.acceptingNewPatients
              ? `Accepting • ${provider.nextAvailableLabel}`
              : provider.nextAvailableLabel}
          </span>
          {provider.slidingScale && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-50 dark:bg-secondary text-[#4c1d95] dark:text-[#d9c8fa] border border-border">
              <ShieldCheck className="h-3 w-3" />
              Sliding Scale
            </span>
          )}
        </div>

        {/* Modality Tags */}
        {provider.modalities && provider.modalities.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {provider.modalities.slice(0, 3).map((mod) => (
              <span
                key={mod}
                className="px-2 py-0.5 rounded-full bg-purple-50/90 dark:bg-secondary text-[#4c1d95] dark:text-[#d9c8fa] border border-border text-[10px] font-extrabold"
              >
                {mod}
              </span>
            ))}
          </div>
        )}

        {/* Bio */}
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed line-clamp-3">
          {provider.bio}
        </p>

        {/* Insurance Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="text-[11px] font-bold text-muted-foreground">Insurance:</span>
          {provider.insuranceAccepted.slice(0, 3).map((ins) => (
            <span
              key={ins}
              className="px-2 py-0.5 rounded-md bg-background border border-border text-[11px] font-semibold text-foreground"
            >
              {ins}
            </span>
          ))}
          {provider.insuranceAccepted.length > 3 && (
            <span className="text-[11px] font-bold text-muted-foreground">
              +{provider.insuranceAccepted.length - 3} more
            </span>
          )}
        </div>
      </div>

      {/* Direct Outreach Actions */}
      <div className="pt-3 border-t border-border space-y-2.5">
        <div className="grid grid-cols-2 gap-2">
          {provider.phone?.trim() ? (
            <a
              href={`tel:${provider.phone.replace(/[^\d+]/g, "")}`}
              className="w-full min-w-0 h-11 sm:h-9 inline-flex items-center justify-center gap-1.5 px-3 rounded-xl border border-border bg-card hover:bg-secondary text-xs font-bold text-foreground whitespace-nowrap"
            >
              <Phone className="h-3.5 w-3.5 shrink-0 text-[#4c1d95] dark:text-[#d9c8fa]" />
              <span>Call</span>
            </a>
          ) : (
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="w-full min-w-0 h-11 sm:h-9 inline-flex items-center justify-center gap-1.5 px-3 rounded-xl border border-border bg-secondary/50 text-xs font-bold text-muted-foreground whitespace-nowrap opacity-70"
            >
              <Phone className="h-3.5 w-3.5 shrink-0" />
              <span>No Phone</span>
            </button>
          )}

          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-w-0 h-11 sm:h-9 inline-flex items-center justify-center gap-1.5 px-3 rounded-xl border border-border bg-card hover:bg-secondary text-xs font-bold text-foreground whitespace-nowrap"
          >
            <Navigation className="h-3.5 w-3.5 shrink-0 text-[#4c1d95] dark:text-[#d9c8fa]" />
            <span>Directions</span>
          </a>

          {websiteUrl ? (
            <a
              href={websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-w-0 h-11 sm:h-9 inline-flex items-center justify-center gap-1.5 px-3 rounded-xl border border-border bg-card hover:bg-secondary text-xs font-bold text-foreground whitespace-nowrap"
            >
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#4c1d95] dark:text-[#d9c8fa]" />
              <span>{provider.bookingUrl ? "Book" : "Website"}</span>
            </a>
          ) : (
            <a
              href={searchLookupUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-w-0 h-11 sm:h-9 inline-flex items-center justify-center gap-1.5 px-3 rounded-xl border border-border bg-card hover:bg-secondary text-xs font-bold text-foreground whitespace-nowrap"
            >
              <Search className="h-3.5 w-3.5 shrink-0 text-[#4c1d95] dark:text-[#d9c8fa]" />
              <span>Search</span>
            </a>
          )}

          <Button
            type="button"
            size="sm"
            onClick={() => onOpenOutreach(provider)}
            className="w-full min-w-0 h-11 sm:h-9 rounded-xl text-xs font-extrabold whitespace-nowrap px-3"
          >
            <Mail className="h-3.5 w-3.5 shrink-0" />
            <span>Reach Out</span>
          </Button>
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => onOpenDetails(provider)}
            className="inline-flex items-center gap-1 min-h-11 sm:min-h-0 py-2 sm:py-1 text-xs font-bold text-[#4c1d95] dark:text-[#d9c8fa] hover:underline"
          >
            Full clinic details
            <ChevronRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onOpenReport(provider)}
            className="inline-flex items-center gap-1 min-h-11 sm:min-h-0 py-2 sm:py-1 text-[11px] font-semibold text-muted-foreground hover:text-foreground hover:underline"
          >
            <Flag className="h-3 w-3" />
            {isReported ? "Reported" : "Report outdated info"}
          </button>
        </div>
      </div>
    </article>
  )
}
