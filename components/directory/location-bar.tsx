"use client"

import { useState } from "react"
import {
  MapPin,
  Navigation,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Globe,
  SlidersHorizontal,
  ShieldCheck,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { QUICK_LOCATIONS } from "@/lib/location"
import type { LocationStatus, RadiusFilter, UserLocation } from "@/types/directory"

interface LocationBarProps {
  location: UserLocation
  status: LocationStatus
  locationError: string | null
  radius: RadiusFilter
  onRadiusChange: (radius: RadiusFilter) => void
  onSelectLocationQuery: (query: string) => Promise<boolean>
  onSelectQuickLocation: (location: UserLocation) => void
  onRequestGps: () => void
  onDismissPrompt: () => void
}

const RADIUS_OPTIONS: { value: RadiusFilter; label: string }[] = [
  { value: 5, label: "5 mi" },
  { value: 10, label: "10 mi" },
  { value: 25, label: "25 mi" },
  { value: 50, label: "50 mi" },
  { value: "telehealth", label: "Virtual / Telehealth Nationwide" },
]

export function LocationBar({
  location,
  status,
  locationError,
  radius,
  onRadiusChange,
  onSelectLocationQuery,
  onSelectQuickLocation,
  onRequestGps,
  onDismissPrompt,
}: LocationBarProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!query.trim()) {
      setError("Enter a US 5-digit ZIP or City, ST (e.g., 30040 or Austin, TX).")
      return
    }
    setSubmitting(true)
    try {
      const ok = await onSelectLocationQuery(query.trim())
      if (!ok) {
        setError("Location not found. Try a valid US 5-digit ZIP or City, State (e.g., Cumming, GA).")
        return
      }
      setQuery("")
      setOpen(false)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section
      aria-label="Location and radius controls"
      className="lavender-hero-banner p-4 sm:p-7 space-y-4 sm:space-y-5"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
        <div className="space-y-1.5 sm:space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-[#181326] text-[#120d1d] dark:text-white text-xs font-extrabold border-2 border-[#120d1d]/15 dark:border-[#d9c8fa]/30">
              {status === "detecting" ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#4c1d95] dark:text-[#d9c8fa]" />
                  Detecting GPS location...
                </>
              ) : status === "prompt" ? (
                <>
                  <Navigation className="h-3.5 w-3.5 text-[#4c1d95] dark:text-[#d9c8fa]" />
                  Location Permission Needed
                </>
              ) : status === "granted" ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#15803d] dark:text-emerald-400" />
                  GPS Location Active
                </>
              ) : status === "denied" || status === "fallback" ? (
                <>
                  <AlertCircle className="h-3.5 w-3.5 text-[#b45309] dark:text-amber-300" />
                  Using Fallback Location
                </>
              ) : (
                <>
                  <MapPin className="h-3.5 w-3.5 text-[#4c1d95] dark:text-[#d9c8fa]" />
                  Custom Location
                </>
              )}
            </span>
          </div>

          <h1 className="font-editorial text-2xl sm:text-4xl md:text-5xl leading-tight">
            Care &amp; Wellness Directory
          </h1>

          <p className="text-xs sm:text-base font-semibold flex flex-wrap items-center gap-1.5">
            <MapPin className="h-4 w-4 shrink-0" />
            <span>
              Showing care options near{" "}
              <strong className="underline decoration-2 underline-offset-4">
                {location.label}
              </strong>
            </span>
          </p>
        </div>

        {/* Update Location / Use GPS Popover */}
        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto shrink-0">
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="w-full sm:w-auto justify-center rounded-xl bg-white dark:bg-[#181326] text-[#120d1d] dark:text-white border-2 border-[#120d1d]/20 dark:border-[#d9c8fa]/40 hover:bg-[#faf7ff] dark:hover:bg-[#251e38] font-extrabold shadow-xs"
              >
                <SlidersHorizontal className="h-4 w-4 mr-2 text-[#4c1d95] dark:text-[#d9c8fa]" />
                Update Location / Use GPS
              </Button>
            </PopoverTrigger>
            <PopoverContent
              align="end"
              className="w-[calc(100vw-2rem)] sm:w-96 p-4 bg-card text-card-foreground border-2 border-border rounded-2xl shadow-xl space-y-4"
            >
              <div className="space-y-1">
                <h3 className="font-bold text-sm text-foreground">Set Your Location</h3>
                <p className="text-xs text-muted-foreground">
                  Enter any US ZIP code or City, State to rank nearby care by distance.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="flex gap-2">
                <Input
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value)
                    if (error) setError(null)
                  }}
                  placeholder="ZIP (30040) or City, ST"
                  aria-label="ZIP code or City and State"
                  className="h-9 text-sm"
                  disabled={submitting}
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={submitting}
                  className="h-9 px-3.5 font-bold shrink-0"
                >
                  {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Update"}
                </Button>
              </form>

              {error && (
                <p className="text-xs font-semibold text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-lg px-2.5 py-2">
                  {error}
                </p>
              )}

              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Quick Metro Switch
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_LOCATIONS.map((preset) => {
                    const isCurrent = location.label === preset.label
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          onSelectQuickLocation(preset)
                          setError(null)
                          setOpen(false)
                        }}
                        className={`px-2.5 py-1 rounded-full text-xs font-bold border transition-colors ${
                          isCurrent
                            ? "bg-[#120d1d] text-[#d9c8fa] border-[#120d1d] dark:bg-[#d9c8fa] dark:text-[#120d1d]"
                            : "bg-secondary text-foreground border-border hover:bg-accent"
                        }`}
                      >
                        {preset.city}, {preset.state}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="pt-2 border-t border-border">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setOpen(false)
                    onRequestGps()
                  }}
                  className="w-full font-bold text-xs rounded-xl"
                >
                  <Navigation className="h-3.5 w-3.5 mr-2 text-[#4c1d95] dark:text-[#d9c8fa]" />
                  Use My Current GPS Coordinates
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Explicit Permission Request Banner before calling browser geolocation */}
      {status === "prompt" && (
        <div
          role="region"
          aria-label="Request browser location permission"
          className="p-4 rounded-2xl bg-white dark:bg-[#181326] text-[#120d1d] dark:text-white border-2 border-[#120d1d]/20 dark:border-[#d9c8fa]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
        >
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-[#d9c8fa] text-[#120d1d] shrink-0 mt-0.5">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div className="space-y-0.5">
              <p className="text-sm font-extrabold">
                Allow Flare to Care to use your device location?
              </p>
              <p className="text-xs font-medium text-[#2e2640] dark:text-[#ece5f8]">
                Your coordinates stay on your device and are only used to rank nearby doctors, dietitians, and clinics by distance. Nothing is tracked or sold.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2 shrink-0 w-full sm:w-auto">
            <Button
              type="button"
              size="sm"
              onClick={onRequestGps}
              className="w-full sm:w-auto h-10 sm:h-9 rounded-xl font-extrabold text-xs"
            >
              <Navigation className="h-3.5 w-3.5 mr-1.5" />
              Allow Location Access
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                onDismissPrompt()
                setOpen(true)
              }}
              className="w-full sm:w-auto h-10 sm:h-9 rounded-xl font-bold text-xs border-2"
            >
              Enter ZIP or City Instead
            </Button>
          </div>
        </div>
      )}

      {/* Clear diagnostic banner when geolocation failed or was denied */}
      {locationError && (status === "denied" || status === "fallback") && (
        <div
          role="status"
          className="p-3.5 rounded-xl bg-white/95 dark:bg-[#181326] text-[#120d1d] dark:text-white border-2 border-amber-400/80 dark:border-amber-600/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-xs font-semibold">
            <AlertCircle className="h-4 w-4 text-[#b45309] dark:text-amber-300 shrink-0 mt-0.5" />
            <span>{locationError}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onRequestGps}
              className="h-8 rounded-lg text-xs font-bold"
            >
              Try GPS Again
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => setOpen(true)}
              className="h-8 rounded-lg text-xs font-extrabold"
            >
              Enter ZIP / City
            </Button>
          </div>
        </div>
      )}

      <div className="pt-2 border-t border-[#120d1d]/15 dark:border-white/15 flex flex-col sm:flex-row sm:items-center gap-2">
        <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider shrink-0">
          Search Radius:
        </span>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 sm:flex-wrap sm:overflow-visible">
          {RADIUS_OPTIONS.map((option) => {
            const active = radius === option.value
            const isTelehealth = option.value === "telehealth"
            return (
              <button
                key={String(option.value)}
                type="button"
                onClick={() => onRadiusChange(option.value)}
                className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold border-2 transition-all ${
                  active
                    ? "bg-[#120d1d] text-[#d9c8fa] border-[#120d1d] dark:bg-[#d9c8fa] dark:text-[#120d1d] dark:border-[#d9c8fa] shadow-xs"
                    : "bg-white/90 dark:bg-[#181326] text-[#120d1d] dark:text-white border-[#120d1d]/20 dark:border-white/20 hover:bg-white dark:hover:bg-[#251e38]"
                }`}
              >
                {isTelehealth && <Globe className="h-3.5 w-3.5 shrink-0" />}
                {option.label}
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
