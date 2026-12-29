"use client"

import {
  MapPin,
  Phone,
  Mail,
  Navigation,
  ExternalLink,
  Bookmark,
  CheckCircle2,
  Building2,
  Video,
  Languages,
  ShieldCheck,
  CalendarClock,
  Flag,
  Search,
} from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { formatDistance, getGoogleMapsDirectionsUrl } from "@/lib/location"
import { CATEGORY_META, type ProviderWithDistance } from "@/types/directory"

interface ProviderDetailModalProps {
  provider: ProviderWithDistance | null
  open: boolean
  onOpenChange: (open: boolean) => void
  isSaved: boolean
  isReported?: boolean
  onToggleSave: (id: string) => void
  onOpenOutreach: (provider: ProviderWithDistance) => void
  onOpenReport: (provider: ProviderWithDistance) => void
}

export function ProviderDetailModal({
  provider,
  open,
  onOpenChange,
  isSaved,
  isReported = false,
  onToggleSave,
  onOpenOutreach,
  onOpenReport,
}: ProviderDetailModalProps) {
  if (!provider) return null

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
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto p-6">
        <SheetHeader className="p-0 pb-4 border-b border-border text-left space-y-2">
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#d9c8fa] text-[#120d1d] border border-[#9366e8] text-xs font-extrabold">
              <MapPin className="h-3 w-3" />
              {formatDistance(provider.distanceMiles)}
            </span>
            <Badge variant="secondary" className="font-bold">
              {CATEGORY_META[provider.category].label}
            </Badge>
            {isNpiVerified && (
              <Badge
                variant="outline"
                className="font-bold text-[11px] border-emerald-300 text-[#15803d] dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40"
              >
                Verified NPI{provider.npi ? ` #${provider.npi}` : ""}
              </Badge>
            )}
            {isCommunityListed && (
              <Badge variant="outline" className="font-bold text-[11px]">
                Community Listed
              </Badge>
            )}
          </div>

          <SheetTitle className="font-editorial text-2xl sm:text-3xl text-foreground flex items-center gap-2 flex-wrap">
            <span>
              {provider.name}
              {provider.credentials ? `, ${provider.credentials}` : ""}
            </span>
            {provider.verified && (
              <CheckCircle2 className="h-5 w-5 text-[#15803d] dark:text-emerald-400 shrink-0" />
            )}
          </SheetTitle>

          <SheetDescription className="text-sm font-bold text-[#4c1d95] dark:text-[#d9c8fa]">
            {provider.specialty} • {provider.clinicName}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-5 py-5">
          {/* Quick Status Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-secondary/70 border border-border space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <CalendarClock className="h-3.5 w-3.5" />
                Availability
              </p>
              <p className="text-xs font-extrabold text-foreground">
                {provider.acceptingNewPatients ? "Accepting New Patients" : "Waitlist / Check Office"}:{" "}
                {provider.nextAvailableLabel}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-secondary/70 border border-border space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <Languages className="h-3.5 w-3.5" />
                Languages
              </p>
              <p className="text-xs font-extrabold text-foreground">
                {provider.languages.join(", ")}
              </p>
            </div>
          </div>

          {/* Care Formats & Address */}
          <div className="p-4 rounded-xl bg-card border border-border space-y-2.5">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
              Clinic Location &amp; Care Formats
            </h4>
            <p className="text-sm font-semibold text-foreground">
              {provider.address}, {provider.city}, {provider.state} {provider.zip}
            </p>
            <div className="flex flex-wrap gap-2">
              {provider.careFormats.includes("in-person") && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-secondary text-xs font-bold">
                  <Building2 className="h-3.5 w-3.5" />
                  In-Person Visits
                </span>
              )}
              {provider.careFormats.includes("telehealth") && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-secondary text-xs font-bold">
                  <Video className="h-3.5 w-3.5" />
                  Telehealth:{" "}
                  {provider.telehealthStates.includes("ALL")
                    ? "All 50 US States"
                    : provider.telehealthStates.join(", ") || provider.state}
                </span>
              )}
            </div>
          </div>

          {/* Bio */}
          <div className="space-y-1.5">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
              About This Provider
            </h4>
            <p className="text-sm text-foreground leading-relaxed">{provider.bio}</p>
          </div>

          {/* Modalities */}
          {provider.modalities && provider.modalities.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                Care Modalities
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {provider.modalities.map((mod) => (
                  <span
                    key={mod}
                    className="px-2.5 py-1 rounded-full bg-purple-50 dark:bg-secondary text-[#4c1d95] dark:text-[#d9c8fa] border border-border text-xs font-bold"
                  >
                    {mod}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Conditions Treated */}
          {provider.conditionsTreated.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                Focus Areas &amp; Conditions
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {provider.conditionsTreated.map((cond) => (
                  <Badge key={cond} variant="secondary" className="font-bold text-xs">
                    {cond}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Insurance & Payment */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                Accepted Insurance &amp; Financial Options
              </h4>
              {provider.slidingScale && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#15803d] dark:text-emerald-400">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Sliding Scale Available
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {provider.insuranceAccepted.map((ins) => (
                <span
                  key={ins}
                  className="px-2.5 py-1 rounded-lg bg-secondary/60 border border-border text-xs font-semibold text-foreground"
                >
                  {ins}
                </span>
              ))}
            </div>
          </div>

          {/* Contact Info */}
          <div className="p-4 rounded-xl bg-secondary/50 border border-border space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 text-[#4c1d95] dark:text-[#d9c8fa]" />
              <span className="font-bold">{provider.phone}</span>
            </div>
            {provider.fax && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <span className="font-bold">Fax:</span>
                <span className="font-semibold">{provider.fax}</span>
              </div>
            )}
            {provider.email && (
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#4c1d95] dark:text-[#d9c8fa]" />
                <span className="font-bold break-all">{provider.email}</span>
              </div>
            )}
          </div>

          <div className="sticky bottom-0 bg-background border-t border-border pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] -mx-6 px-6 space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <Button
                type="button"
                onClick={() => {
                  onOpenChange(false)
                  onOpenOutreach(provider)
                }}
                className="h-10 rounded-xl font-extrabold"
              >
                <Mail className="h-4 w-4 mr-2" />
                Request Info / Reach Out
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={() => onToggleSave(provider.id)}
                className="h-10 rounded-xl font-extrabold border-2"
              >
                <Bookmark className={`h-4 w-4 mr-2 ${isSaved ? "fill-current" : ""}`} />
                {isSaved ? "Saved in Care Team" : "Save to Care Team"}
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {provider.phone?.trim() ? (
                <a
                  href={`tel:${provider.phone.replace(/[^\d+]/g, "")}`}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-border bg-card hover:bg-secondary text-xs font-bold text-foreground"
                >
                  <Phone className="h-3.5 w-3.5" />
                  Call
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-border bg-secondary/50 text-xs font-bold text-muted-foreground opacity-70"
                >
                  <Phone className="h-3.5 w-3.5" />
                  No Phone
                </button>
              )}
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-border bg-card hover:bg-secondary text-xs font-bold text-foreground"
              >
                <Navigation className="h-3.5 w-3.5" />
                Directions
              </a>
              {websiteUrl ? (
                <a
                  href={websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-border bg-card hover:bg-secondary text-xs font-bold text-foreground"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Website
                </a>
              ) : (
                <a
                  href={searchLookupUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-border bg-card hover:bg-secondary text-xs font-bold text-foreground"
                >
                  <Search className="h-3.5 w-3.5" />
                  Search
                </a>
              )}
            </div>
            <div className="pt-1 text-center">
              <button
                type="button"
                onClick={() => {
                  onOpenChange(false)
                  onOpenReport(provider)
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground hover:underline"
              >
                <Flag className="h-3.5 w-3.5" />
                {isReported
                  ? "Outdated info flagged. Submit another update"
                  : "Report outdated phone or address"}
              </button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
