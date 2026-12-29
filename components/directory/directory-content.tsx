"use client"

import { useState, useEffect, useMemo, useCallback, useRef } from "react"
import { MapPinOff, Globe, ArrowUpRight, RotateCcw, Bookmark, ArrowUpDown, ShieldCheck, Loader2, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { LocationBar } from "@/components/directory/location-bar"
import { CategoryFilterBar } from "@/components/directory/category-filter-bar"
import { ProviderCard } from "@/components/directory/provider-card"
import { ProviderDetailModal } from "@/components/directory/provider-detail-modal"
import { OutreachModal } from "@/components/directory/outreach-modal"
import { SuggestProviderModal } from "@/components/directory/suggest-provider-modal"
import { ReportOutdatedModal } from "@/components/directory/report-outdated-modal"
import {
  DEFAULT_LOCATION,
  GeolocationFailure,
  checkLocationPermission,
  detectBrowserLocation,
  haversineDistanceMiles,
  loadPersistedLocation,
  resolveLocationQueryAsync,
  savePersistedLocation,
} from "@/lib/location"
import {
  fetchDirectoryProviders,
  fetchLiveNppesProviders,
  getLocalCommunityProviders,
  getReportedProviderIds,
  getSavedCareTeamIds,
  toggleCareTeamProvider,
} from "@/lib/directory-storage"
import { SEED_PROVIDERS } from "@/lib/providers-seed"
import { inferCareApproach, inferModalityTags } from "@/lib/taxonomies"
import {
  CATEGORY_META,
  type CareApproach,
  type LocationStatus,
  type Provider,
  type ProviderCategory,
  type ProviderWithDistance,
  type RadiusFilter,
  type SortOption,
  type UserLocation,
} from "@/types/directory"

function matchesTelehealthInState(provider: Provider, stateCode: string): boolean {
  if (!provider.careFormats.includes("telehealth")) return false
  if (provider.telehealthStates.includes("ALL")) return true
  if (!stateCode) return true
  return provider.telehealthStates.includes(stateCode.toUpperCase())
}

function matchesSearch(provider: Provider, query: string): boolean {
  if (!query) return true
  const q = query.toLowerCase()
  return (
    provider.name.toLowerCase().includes(q) ||
    provider.credentials.toLowerCase().includes(q) ||
    provider.specialty.toLowerCase().includes(q) ||
    provider.clinicName.toLowerCase().includes(q) ||
    provider.city.toLowerCase().includes(q) ||
    provider.bio.toLowerCase().includes(q) ||
    (provider.modalities ?? []).some((m) => m.toLowerCase().includes(q)) ||
    provider.conditionsTreated.some((c) => c.toLowerCase().includes(q)) ||
    provider.insuranceAccepted.some((i) => i.toLowerCase().includes(q))
  )
}

function hydrateProvider(provider: Provider): Provider {
  return {
    ...provider,
    careApproach:
      provider.careApproach ?? inferCareApproach(provider.category, provider.specialty),
    modalities:
      provider.modalities && provider.modalities.length > 0
        ? provider.modalities
        : inferModalityTags(provider.category, provider.specialty),
  }
}

const PAGE_SIZE = 9

function getPaginationItems(currentPage: number, totalPages: number): Array<number | "ellipsis"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  }
  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, "ellipsis", totalPages]
  }
  if (currentPage >= totalPages - 3) {
    return [1, "ellipsis", totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages]
  }
  return [1, "ellipsis", currentPage - 1, currentPage, currentPage + 1, "ellipsis", totalPages]
}

export function DirectoryContent() {
  const [seedProviders, setSeedProviders] = useState<Provider[]>(SEED_PROVIDERS)
  const [nppesProviders, setNppesProviders] = useState<Provider[]>([])
  const [communityProviders, setCommunityProviders] = useState<Provider[]>([])
  const [loadingProviders, setLoadingProviders] = useState(true)
  const [loadingLiveNppes, setLoadingLiveNppes] = useState(false)
  const nppesCacheRef = useRef<Map<string, Provider[]>>(new Map())

  const [location, setLocation] = useState<UserLocation>(DEFAULT_LOCATION)
  const [locationStatus, setLocationStatus] = useState<LocationStatus>("prompt")
  const [locationError, setLocationError] = useState<string | null>(null)

  const [radius, setRadius] = useState<RadiusFilter>(25)
  const [activeTab, setActiveTab] = useState<"all" | "care-team">("all")
  const [selectedCategory, setSelectedCategory] = useState<ProviderCategory | "all">("all")
  const [selectedApproach, setSelectedApproach] = useState<CareApproach | "all">("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [sortBy, setSortBy] = useState<SortOption>("distance")

  const [acceptingOnly, setAcceptingOnly] = useState(false)
  const [inPersonOnly, setInPersonOnly] = useState(false)
  const [telehealthOnly, setTelehealthOnly] = useState(false)
  const [slidingScaleOnly, setSlidingScaleOnly] = useState(false)

  const [savedIds, setSavedIds] = useState<string[]>([])
  const [reportedIds, setReportedIds] = useState<string[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const resultsTopRef = useRef<HTMLDivElement | null>(null)
  const [detailProvider, setDetailProvider] = useState<ProviderWithDistance | null>(null)
  const [outreachProvider, setOutreachProvider] = useState<ProviderWithDistance | null>(null)
  const [reportProvider, setReportProvider] = useState<ProviderWithDistance | null>(null)
  const [suggestOpen, setSuggestOpen] = useState(false)

  const runGpsDetection = useCallback(async () => {
    setLocationError(null)
    setLocationStatus("detecting")
    try {
      const gpsLocation = await detectBrowserLocation()
      setLocation(gpsLocation)
      setLocationStatus("granted")
      savePersistedLocation(gpsLocation)
    } catch (err) {
      if (err instanceof GeolocationFailure) {
        setLocationError(err.message)
        setLocationStatus(err.code === "denied" ? "denied" : "fallback")
        return
      }
      const isDenied =
        typeof err === "object" &&
        err !== null &&
        "code" in err &&
        (err as { code?: number }).code === 1
      setLocationError(
        isDenied
          ? "Location access was denied. Allow location in your browser settings or enter your ZIP/city."
          : "Unable to read device GPS coordinates. Enter your ZIP or city instead."
      )
      setLocationStatus(isDenied ? "denied" : "fallback")
    }
  }, [])

  useEffect(() => {
    let mounted = true

    fetchDirectoryProviders().then(({ providers: loaded }) => {
      if (!mounted) return
      setSeedProviders(loaded)
      setCommunityProviders(getLocalCommunityProviders())
      setLoadingProviders(false)
    })

    setSavedIds(getSavedCareTeamIds())
    setReportedIds(getReportedProviderIds())

    const savedLoc = loadPersistedLocation()
    if (savedLoc && savedLoc.source === "manual") {
      setLocation(savedLoc)
      setLocationStatus("manual")
      return () => {
        mounted = false
      }
    }

    checkLocationPermission().then((perm) => {
      if (!mounted) return
      if (perm === "granted") {
        runGpsDetection()
      } else if (perm === "denied") {
        setLocationStatus("denied")
        setLocationError(
          "Location access is blocked for this site. Re-enable it in your browser's site settings or enter your ZIP/city."
        )
      } else if (perm === "unsupported") {
        setLocationStatus("fallback")
        setLocationError(
          typeof window !== "undefined" && !window.isSecureContext
            ? "Browser location requires localhost or HTTPS. Open via localhost or enter your ZIP/city."
            : "Browser location is unavailable here. Enter your ZIP or city to rank nearby care."
        )
      } else {
        setLocationStatus("prompt")
      }
    })

    return () => {
      mounted = false
    }
  }, [runGpsDetection])

  useEffect(() => {
    let cancelled = false
    const cacheKey = `${location.zip ?? ""}|${location.city}|${location.state}|${selectedCategory}`
    const cached = nppesCacheRef.current.get(cacheKey)

    if (cached) {
      setNppesProviders(cached)
      return
    }

    setLoadingLiveNppes(true)
    fetchLiveNppesProviders({
      zip: location.zip,
      city: location.city !== "Current Location" ? location.city : undefined,
      state: location.state || undefined,
      lat: location.lat,
      lng: location.lng,
      category: selectedCategory,
    }).then((live) => {
      if (cancelled) return
      nppesCacheRef.current.set(cacheKey, live)
      setNppesProviders(live)
      setLoadingLiveNppes(false)
    })

    return () => {
      cancelled = true
    }
  }, [location.zip, location.city, location.state, location.lat, location.lng, selectedCategory])

  const providers = useMemo(() => {
    const byId = new Map<string, Provider>()
    for (const c of communityProviders) byId.set(c.id, hydrateProvider(c))
    if (nppesProviders.length > 0) {
      for (const n of nppesProviders) byId.set(n.id, hydrateProvider(n))
      // Always preserve curated telehealth & holistic/traditional practitioners alongside live NPPES records
      for (const s of seedProviders) {
        const shouldKeep =
          s.careFormats.includes("telehealth") ||
          s.category === "ayurveda" ||
          s.isCommunitySubmitted ||
          s.careApproach === "ayurvedic-traditional" ||
          s.careApproach === "integrative-functional"
        if (shouldKeep && !byId.has(s.id)) {
          byId.set(s.id, hydrateProvider(s))
        }
      }
    } else {
      for (const s of seedProviders) {
        if (!byId.has(s.id)) byId.set(s.id, hydrateProvider(s))
      }
    }
    return Array.from(byId.values())
  }, [communityProviders, nppesProviders, seedProviders])

  const handleSelectLocationQuery = async (raw: string): Promise<boolean> => {
    const resolved = await resolveLocationQueryAsync(raw)
    if (!resolved) return false
    setLocationError(null)
    setLocation(resolved)
    setLocationStatus("manual")
    savePersistedLocation(resolved)
    return true
  }

  const handleSelectQuickLocation = (loc: UserLocation) => {
    const next: UserLocation = { ...loc, source: "manual" }
    setLocationError(null)
    setLocation(next)
    setLocationStatus("manual")
    savePersistedLocation(next)
  }

  const handleDismissPrompt = () => {
    setLocationError(null)
    setLocationStatus("fallback")
  }

  const handleToggleSave = (providerId: string) => {
    const updated = toggleCareTeamProvider(providerId)
    setSavedIds(updated)
  }

  const handleProviderAdded = (created: Provider) => {
    setCommunityProviders((prev) => [created, ...prev])
    setActiveTab("all")
    setSelectedCategory(created.category)
  }

  // Attach Haversine distance to all providers
  const providersWithDistance = useMemo<ProviderWithDistance[]>(() => {
    return providers.map((p) => ({
      ...p,
      distanceMiles: haversineDistanceMiles(
        location.lat,
        location.lng,
        p.latitude,
        p.longitude
      ),
    }))
  }, [providers, location.lat, location.lng])

  // Base filter: Tab (All vs Care Team), Radius, Search, Quick Toggles (without Category so counts stay accurate)
  const radiusAndToggleMatched = useMemo(() => {
    return providersWithDistance.filter((p) => {
      if (activeTab === "care-team" && !savedIds.includes(p.id)) {
        return false
      }

      if (activeTab === "all") {
        if (radius === "telehealth") {
          if (!matchesTelehealthInState(p, location.state)) return false
        } else {
          if (p.distanceMiles > radius) return false
        }
      }

      if (selectedApproach !== "all" && p.careApproach !== selectedApproach) return false
      if (!matchesSearch(p, searchQuery)) return false
      if (acceptingOnly && !p.acceptingNewPatients) return false
      if (inPersonOnly && !p.careFormats.includes("in-person")) return false
      if (telehealthOnly && !p.careFormats.includes("telehealth")) return false
      if (slidingScaleOnly && !p.slidingScale) return false

      return true
    })
  }, [
    providersWithDistance,
    activeTab,
    savedIds,
    radius,
    location.state,
    selectedApproach,
    searchQuery,
    acceptingOnly,
    inPersonOnly,
    telehealthOnly,
    slidingScaleOnly,
  ])

  const categoryCounts = useMemo<Record<ProviderCategory | "all", number>>(() => {
    const counts: Record<ProviderCategory | "all", number> = {
      all: radiusAndToggleMatched.length,
      physicians: 0,
      ayurveda: 0,
      integrative: 0,
      nutrition: 0,
      "mental-health": 0,
      rehab: 0,
    }
    for (const p of radiusAndToggleMatched) {
      counts[p.category] += 1
    }
    return counts
  }, [radiusAndToggleMatched])

  const filteredAndSorted = useMemo(() => {
    const list =
      selectedCategory === "all"
        ? [...radiusAndToggleMatched]
        : radiusAndToggleMatched.filter((p) => p.category === selectedCategory)

    list.sort((a, b) => {
      if (sortBy === "availability") {
        if (a.acceptingNewPatients !== b.acceptingNewPatients) {
          return a.acceptingNewPatients ? -1 : 1
        }
        return a.nextAvailableDays - b.nextAvailableDays || a.distanceMiles - b.distanceMiles
      }
      if (sortBy === "specialty") {
        return a.specialty.localeCompare(b.specialty) || a.distanceMiles - b.distanceMiles
      }
      return a.distanceMiles - b.distanceMiles
    })

    return list
  }, [radiusAndToggleMatched, selectedCategory, sortBy])

  useEffect(() => {
    setCurrentPage(1)
  }, [
    activeTab,
    selectedCategory,
    selectedApproach,
    searchQuery,
    radius,
    sortBy,
    acceptingOnly,
    inPersonOnly,
    telehealthOnly,
    slidingScaleOnly,
    location.zip,
    location.city,
    location.state,
    location.lat,
    location.lng,
  ])

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages)
    }
  }, [currentPage, totalPages])

  const pageStartIndex = (safePage - 1) * PAGE_SIZE
  const paginatedProviders = useMemo(
    () => filteredAndSorted.slice(pageStartIndex, pageStartIndex + PAGE_SIZE),
    [filteredAndSorted, pageStartIndex]
  )
  const rangeStart = filteredAndSorted.length === 0 ? 0 : pageStartIndex + 1
  const rangeEnd = Math.min(pageStartIndex + PAGE_SIZE, filteredAndSorted.length)

  const handlePageChange = (nextPage: number) => {
    const clamped = Math.min(Math.max(1, nextPage), totalPages)
    if (clamped === safePage) return
    setCurrentPage(clamped)
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    resultsTopRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    })
  }

  // Smart Empty-Radius Recovery Metrics
  const recoveryHints = useMemo(() => {
    if (filteredAndSorted.length > 0 || activeTab === "care-team") return null

    const matchingCategoryAndSearch = providersWithDistance.filter((p) => {
      if (selectedCategory !== "all" && p.category !== selectedCategory) return false
      if (!matchesSearch(p, searchQuery)) return false
      return true
    })

    const within25 = matchingCategoryAndSearch.filter((p) => p.distanceMiles <= 25).length
    const within50 = matchingCategoryAndSearch.filter((p) => p.distanceMiles <= 50).length
    const telehealthCount = matchingCategoryAndSearch.filter((p) =>
      matchesTelehealthInState(p, location.state)
    ).length

    return { within25, within50, telehealthCount }
  }, [
    filteredAndSorted.length,
    activeTab,
    providersWithDistance,
    selectedCategory,
    searchQuery,
    location.state,
  ])

  const clearAllFilters = () => {
    setSelectedCategory("all")
    setSelectedApproach("all")
    setSearchQuery("")
    setAcceptingOnly(false)
    setInPersonOnly(false)
    setTelehealthOnly(false)
    setSlidingScaleOnly(false)
    setRadius(25)
  }

  return (
    <main className="flex-1 bg-background text-foreground py-5 sm:py-8 md:py-10">
      <div className="container mx-auto px-3.5 sm:px-6 lg:px-8 max-w-7xl space-y-4 sm:space-y-6">
        <LocationBar
          location={location}
          status={locationStatus}
          locationError={locationError}
          radius={radius}
          onRadiusChange={setRadius}
          onSelectLocationQuery={handleSelectLocationQuery}
          onSelectQuickLocation={handleSelectQuickLocation}
          onRequestGps={runGpsDetection}
          onDismissPrompt={handleDismissPrompt}
        />

        <CategoryFilterBar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          careTeamCount={savedIds.length}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          categoryCounts={categoryCounts}
          selectedApproach={selectedApproach}
          onApproachChange={setSelectedApproach}
          sortBy={sortBy}
          onSortChange={setSortBy}
          acceptingOnly={acceptingOnly}
          onAcceptingOnlyChange={setAcceptingOnly}
          inPersonOnly={inPersonOnly}
          onInPersonOnlyChange={setInPersonOnly}
          telehealthOnly={telehealthOnly}
          onTelehealthOnlyChange={setTelehealthOnly}
          slidingScaleOnly={slidingScaleOnly}
          onSlidingScaleOnlyChange={setSlidingScaleOnly}
          onOpenSuggestModal={() => setSuggestOpen(true)}
          totalFiltered={filteredAndSorted.length}
        />

        {/* Results Grid or Empty State */}
        {loadingProviders ? (
          <div className="grid grid-cols-1 min-[740px]:grid-cols-2 min-[1120px]:grid-cols-3 gap-4 sm:gap-5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="editorial-card p-5 h-72 animate-pulse bg-card/60" />
            ))}
          </div>
        ) : filteredAndSorted.length === 0 ? (
          <div className="editorial-card p-8 sm:p-10 text-center max-w-2xl mx-auto space-y-4">
            {activeTab === "care-team" ? (
              <>
                <div className="mx-auto h-12 w-12 rounded-2xl bg-[#d9c8fa] text-[#120d1d] border border-[#9366e8] flex items-center justify-center">
                  <Bookmark className="h-6 w-6" />
                </div>
                <h2 className="font-editorial text-2xl sm:text-3xl text-foreground">
                  Your Care Team Is Empty
                </h2>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  Tap the bookmark icon on any doctor, dietitian, therapist, or specialist card to save them here for fast calling and directions.
                </p>
                <Button
                  type="button"
                  onClick={() => setActiveTab("all")}
                  className="rounded-xl font-extrabold"
                >
                  Browse All Providers
                </Button>
              </>
            ) : (
              <>
                <div className="mx-auto h-12 w-12 rounded-2xl bg-secondary text-[#4c1d95] dark:text-[#d9c8fa] border border-border flex items-center justify-center">
                  <MapPinOff className="h-6 w-6" />
                </div>
                <h2 className="font-editorial text-2xl sm:text-3xl text-foreground">
                  {selectedCategory !== "all"
                    ? `No ${CATEGORY_META[selectedCategory].shortLabel} found ${
                        radius === "telehealth"
                          ? `via Telehealth in ${location.state || "your state"}`
                          : `within ${radius} miles of ${location.city}`
                      }`
                    : `No providers matched within ${
                        radius === "telehealth" ? "Telehealth Statewide" : `${radius} miles`
                      }`}
                </h2>
                <p className="text-sm text-muted-foreground max-w-lg mx-auto">
                  Try expanding your driving radius, checking licensed statewide telehealth clinicians, or resetting active filters.
                </p>

                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                  {radius !== 25 && radius !== 50 && (recoveryHints?.within25 ?? 0) > 0 && (
                    <Button
                      type="button"
                      onClick={() => setRadius(25)}
                      className="rounded-xl font-extrabold"
                    >
                      <ArrowUpRight className="h-4 w-4 mr-1.5" />
                      Expand to 25 miles ({recoveryHints?.within25})
                    </Button>
                  )}

                  {radius !== 50 && (recoveryHints?.within50 ?? 0) > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setRadius(50)}
                      className="rounded-xl font-bold border-2"
                    >
                      Expand to 50 miles ({recoveryHints?.within50})
                    </Button>
                  )}

                  {radius !== "telehealth" && (recoveryHints?.telehealthCount ?? 0) > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setRadius("telehealth")}
                      className="rounded-xl font-bold border-2"
                    >
                      <Globe className="h-4 w-4 mr-1.5" />
                      View Telehealth ({recoveryHints?.telehealthCount})
                    </Button>
                  )}

                  <Button
                    type="button"
                    variant="ghost"
                    onClick={clearAllFilters}
                    className="rounded-xl font-bold text-xs"
                  >
                    <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
                    Reset Filters
                  </Button>
                </div>
              </>
            )}
          </div>
        ) : (
          <div ref={resultsTopRef} className="space-y-4 scroll-mt-24">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-muted-foreground px-1">
              <div className="flex flex-wrap items-center gap-2">
                <span>
                  Showing{" "}
                  <strong className="text-foreground">
                    {filteredAndSorted.length > PAGE_SIZE
                      ? `${rangeStart}-${rangeEnd}`
                      : filteredAndSorted.length}
                  </strong>{" "}
                  {filteredAndSorted.length > PAGE_SIZE ? (
                    <>
                      of <strong className="text-foreground">{filteredAndSorted.length}</strong>{" "}
                      providers
                    </>
                  ) : filteredAndSorted.length === 1 ? (
                    "provider"
                  ) : (
                    "providers"
                  )}
                  {radius === "telehealth"
                    ? ` available via Virtual / Telehealth (${location.state || "Nationwide"})`
                    : activeTab === "all"
                      ? ` within ${radius} miles of ${location.label}`
                      : " saved in My Care Team"}
                </span>

                {loadingLiveNppes ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary text-foreground border border-border text-[11px]">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Querying CMS NPI Registry...
                  </span>
                ) : nppesProviders.length > 0 ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-[#15803d] dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[11px]">
                    <ShieldCheck className="h-3 w-3" />
                    Live CMS NPI Registry • {nppesProviders.length} real providers loaded
                  </span>
                ) : null}
              </div>
              <span className="inline-flex items-center gap-1">
                <ArrowUpDown className="h-3.5 w-3.5 text-[#4c1d95] dark:text-[#d9c8fa]" />
                Sorted by{" "}
                {sortBy === "distance"
                  ? "Closest First"
                  : sortBy === "availability"
                    ? "Earliest Availability"
                    : "Specialty"}
              </span>
            </div>

            <div className="grid grid-cols-1 min-[740px]:grid-cols-2 min-[1120px]:grid-cols-3 gap-4 sm:gap-5">
              {paginatedProviders.map((provider) => (
                <ProviderCard
                  key={provider.id}
                  provider={provider}
                  isSaved={savedIds.includes(provider.id)}
                  isReported={reportedIds.includes(provider.id)}
                  onToggleSave={handleToggleSave}
                  onOpenDetails={(p) => setDetailProvider(p)}
                  onOpenOutreach={(p) => setOutreachProvider(p)}
                  onOpenReport={(p) => setReportProvider(p)}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <nav
                aria-label="Directory pagination"
                className="editorial-card px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3"
              >
                <p className="text-xs font-bold text-muted-foreground">
                  Page <strong className="text-foreground">{safePage}</strong> of{" "}
                  <strong className="text-foreground">{totalPages}</strong> · Showing{" "}
                  <strong className="text-foreground">{rangeStart}-{rangeEnd}</strong> of{" "}
                  <strong className="text-foreground">{filteredAndSorted.length}</strong>
                </p>

                <div className="flex items-center justify-center gap-1.5 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => handlePageChange(safePage - 1)}
                    disabled={safePage <= 1}
                    aria-label="Previous page"
                    className="inline-flex items-center justify-center gap-1 h-11 sm:h-9 px-3 rounded-xl text-xs font-bold border border-border bg-card text-foreground hover:bg-secondary transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4c1d95] dark:focus-visible:ring-[#d9c8fa]"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Previous</span>
                  </button>

                  <span className="sm:hidden px-3 text-xs font-bold text-foreground tabular-nums">
                    Page {safePage} / {totalPages}
                  </span>

                  <div className="hidden sm:flex items-center gap-1">
                    {getPaginationItems(safePage, totalPages).map((item, idx) =>
                      item === "ellipsis" ? (
                        <span
                          key={`ellipsis-${idx}`}
                          aria-hidden="true"
                          className="px-2 text-xs font-bold text-muted-foreground select-none"
                        >
                          ...
                        </span>
                      ) : (
                        <button
                          type="button"
                          key={item}
                          onClick={() => handlePageChange(item)}
                          aria-label={`Go to page ${item}`}
                          aria-current={item === safePage ? "page" : undefined}
                          className={
                            item === safePage
                              ? "inline-flex items-center justify-center min-w-9 h-9 px-2.5 rounded-xl text-xs border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4c1d95] dark:focus-visible:ring-[#d9c8fa] bg-[#d9c8fa] text-[#120d1d] border-[#8c6ec4] dark:border-[#d9c8fa] font-extrabold"
                              : "inline-flex items-center justify-center min-w-9 h-9 px-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4c1d95] dark:focus-visible:ring-[#d9c8fa] bg-card text-foreground border-border hover:bg-secondary"
                          }
                        >
                          {item}
                        </button>
                      )
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handlePageChange(safePage + 1)}
                    disabled={safePage >= totalPages}
                    aria-label="Next page"
                    className="inline-flex items-center justify-center gap-1 h-11 sm:h-9 px-3 rounded-xl text-xs font-bold border border-border bg-card text-foreground hover:bg-secondary transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4c1d95] dark:focus-visible:ring-[#d9c8fa]"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </nav>
            )}
          </div>
        )}

        {/* Helpful Note on Cash-Only Holistic Coverage & Stale Info */}
        <div className="editorial-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <p className="text-muted-foreground leading-relaxed">
            <strong className="text-foreground">Nationwide CMS NPI Coverage (All 50 States &amp; D.C.):</strong>{" "}
            Queries live federal records with zero database bloat. Cash-only holistic clinicians (acupuncturists, nutritionists, health coaches) don&apos;t always hold an NPI. Help others by adding local favorites or flagging outdated phone or address info.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setSuggestOpen(true)}
            className="rounded-xl font-bold text-xs shrink-0"
          >
            Suggest a Local Provider
          </Button>
        </div>
      </div>

      <ProviderDetailModal
        provider={detailProvider}
        open={Boolean(detailProvider)}
        onOpenChange={(open) => {
          if (!open) setDetailProvider(null)
        }}
        isSaved={detailProvider ? savedIds.includes(detailProvider.id) : false}
        isReported={detailProvider ? reportedIds.includes(detailProvider.id) : false}
        onToggleSave={handleToggleSave}
        onOpenOutreach={(p) => setOutreachProvider(p)}
        onOpenReport={(p) => setReportProvider(p)}
      />

      <OutreachModal
        provider={outreachProvider}
        open={Boolean(outreachProvider)}
        onOpenChange={(open) => {
          if (!open) setOutreachProvider(null)
        }}
      />

      <ReportOutdatedModal
        provider={reportProvider}
        open={Boolean(reportProvider)}
        onOpenChange={(open) => {
          if (!open) setReportProvider(null)
        }}
        onReported={(id) =>
          setReportedIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
        }
      />

      <SuggestProviderModal
        open={suggestOpen}
        onOpenChange={setSuggestOpen}
        onProviderAdded={handleProviderAdded}
      />
    </main>
  )
}
