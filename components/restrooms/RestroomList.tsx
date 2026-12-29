"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  Accessibility,
  Bookmark,
  ChevronRight,
  Clock,
  DoorClosed,
  History,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  Navigation,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  ThumbsUp,
  X,
} from "lucide-react"
import { LocationSearchBar } from "@/components/restrooms/LocationSearchBar"
import type { LocationSearchInput } from "@/components/restrooms/LocationSearchBar"
import { RestroomCard } from "@/components/restrooms/RestroomCard"
import { useRestroomSearch } from "@/hooks/useRestroomSearch"
import { setSessionSearch } from "@/lib/search-session-memory"
import { getGoogleMapsDirectionsUrl } from "@/lib/refuge-api"
import type { Restroom } from "@/types"

type FilterKey = "accessible" | "unisex" | "rated"
type SortKey = "distance" | "rating"

const FILTERS: { key: FilterKey; label: string; icon: typeof Accessibility }[] = [
  { key: "accessible", label: "Accessible", icon: Accessibility },
  { key: "unisex", label: "Single-stall", icon: DoorClosed },
  { key: "rated", label: "Well rated", icon: ThumbsUp },
]

function ratingScore(r: Restroom): number {
  const total = r.upvote + r.downvote
  return total > 0 ? r.upvote / total : -1
}

function RestroomSkeletons() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="editorial-card p-5 animate-pulse flex gap-4" aria-hidden>
          <div className="hidden sm:block h-9 w-9 rounded-full bg-secondary" />
          <div className="flex-1 space-y-3">
            <div className="flex justify-between gap-4">
              <div className="h-5 w-1/2 rounded bg-secondary" />
              <div className="h-6 w-12 rounded bg-secondary" />
            </div>
            <div className="h-4 w-3/4 rounded bg-secondary" />
            <div className="flex gap-2">
              <div className="h-6 w-24 rounded-full bg-secondary" />
              <div className="h-6 w-28 rounded-full bg-secondary" />
            </div>
            <div className="h-9 w-48 rounded-xl bg-secondary" />
          </div>
        </div>
      ))}
    </div>
  )
}

/** Click-to-load map so no location data is sent to Google until the user asks. */
function MapPreview({ restroom }: { restroom: Restroom }) {
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setLoaded(false)
  }, [restroom.id])

  const src = `https://maps.google.com/maps?q=${restroom.latitude},${restroom.longitude}&z=16&output=embed`

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border-2 border-border bg-secondary">
      {loaded ? (
        <iframe
          title={`Map of ${restroom.name}`}
          src={src}
          className="absolute inset-0 h-full w-full"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      ) : (
        <button
          type="button"
          onClick={() => setLoaded(true)}
          className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center cursor-pointer group"
          style={{
            backgroundImage:
              "linear-gradient(rgba(147,102,232,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(147,102,232,0.12) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#d9c8fa] border-2 border-[#9366e8] text-[#120d1d] group-hover:scale-105 transition-transform">
            <MapIcon className="h-5 w-5" />
          </span>
          <span className="text-xs font-extrabold text-foreground">Tap to load map preview</span>
          <span className="text-[11px] font-medium text-muted-foreground max-w-[220px]">
            Maps load only when you ask, to keep your location private.
          </span>
        </button>
      )}
    </div>
  )
}

export function RestroomList() {
  const {
    restrooms,
    locating,
    error,
    locationLabel,
    hasSearched,
    searchCenter,
    handleLocationSearch,
    loadFromCachedSearch,
    loadFromGeolocation,
    isBusy,
  } = useRestroomSearch()

  const [recentSearches, setRecentSearches] = useState<LocationSearchInput[]>([])
  const [recentRestrooms, setRecentRestrooms] = useState<Restroom[]>([])
  const [showHistoryModal, setShowHistoryModal] = useState(false)
  const [filters, setFilters] = useState<Record<FilterKey, boolean>>({
    accessible: false,
    unisex: false,
    rated: false,
  })
  const [sortBy, setSortBy] = useState<SortKey>("distance")
  const [selectedId, setSelectedId] = useState<number | null>(null)

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const rawSearches = localStorage.getItem("remissio_recent_searches")
        if (rawSearches) setRecentSearches(JSON.parse(rawSearches))
        const rawRestrooms = localStorage.getItem("remissio_recent_restrooms")
        if (rawRestrooms) setRecentRestrooms(JSON.parse(rawRestrooms))
      } catch (e) {
        console.error("Failed to load recent search and restroom data", e)
      }
    }
  }, [])

  // Reset the map selection whenever a new result set arrives
  useEffect(() => {
    setSelectedId(null)
  }, [restrooms])

  const visibleRestrooms = useMemo(() => {
    const filtered = restrooms.filter((r) => {
      if (filters.accessible && !r.accessible) return false
      if (filters.unisex && !r.unisex) return false
      if (filters.rated && !(r.upvote > 0 && r.upvote >= r.downvote)) return false
      return true
    })
    if (sortBy === "rating") {
      return [...filtered].sort((a, b) => ratingScore(b) - ratingScore(a) || a.distance - b.distance)
    }
    return filtered
  }, [restrooms, filters, sortBy])

  const closest = restrooms[0] ?? null
  const selected =
    visibleRestrooms.find((r) => r.id === selectedId) ?? visibleRestrooms[0] ?? null
  const activeFilterCount = Object.values(filters).filter(Boolean).length

  const onSearchSubmit = (input: LocationSearchInput) => {
    void handleLocationSearch(input)

    if (typeof window !== "undefined") {
      try {
        setSessionSearch({ typedSearch: input })
        window.dispatchEvent(new Event("remissio-sync-search-inputs"))

        const raw = localStorage.getItem("remissio_recent_searches")
        let list: LocationSearchInput[] = raw ? JSON.parse(raw) : []
        list = list.filter(
          (item) =>
            !(
              item.street.toLowerCase() === input.street.toLowerCase() &&
              item.city.toLowerCase() === input.city.toLowerCase() &&
              item.state.toLowerCase() === input.state.toLowerCase()
            )
        )
        list.unshift(input)
        if (list.length > 5) list.pop()
        localStorage.setItem("remissio_recent_searches", JSON.stringify(list))
        setRecentSearches(list)
      } catch (e) {
        console.error("Failed to save search", e)
      }
    }
  }

  const handleChipClick = (item: LocationSearchInput) => {
    if (typeof window !== "undefined") {
      try {
        const key = [item.street, item.city, item.state].filter(Boolean).join(", ").toLowerCase()
        const rawCache = localStorage.getItem("remissio_search_cache")
        if (rawCache) {
          const cache = JSON.parse(rawCache)
          if (cache[key]) {
            loadFromCachedSearch(cache[key])
            setSessionSearch({ typedSearch: item })
            window.dispatchEvent(new Event("remissio-sync-search-inputs"))
            return
          }
        }
      } catch {
        /* fallback to API */
      }
    }
    onSearchSubmit(item)
  }

  const clearRecentSearches = () => {
    try {
      localStorage.removeItem("remissio_recent_searches")
    } catch {
      /* ignore */
    }
    setRecentSearches([])
  }

  const toggleFilter = (key: FilterKey) =>
    setFilters((prev) => ({ ...prev, [key]: !prev[key] }))

  const detailHref = (r: Restroom) =>
    `/restrooms/${r.id}${r.latitude && r.longitude ? `?lat=${r.latitude}&lng=${r.longitude}` : ""}`

  const renderRecentlyViewed = (compact = false) =>
    recentRestrooms.length > 0 ? (
      <div className="editorial-card p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-foreground dark:text-zinc-200 flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[#4c1d95] dark:text-[#d9c8fa]" />
            Recently Viewed
          </p>
          {!compact && recentRestrooms.length > 4 && (
            <button
              type="button"
              onClick={() => setShowHistoryModal(true)}
              className="text-xs font-extrabold text-[#4c1d95] dark:text-[#d9c8fa] hover:underline cursor-pointer"
            >
              View all ({recentRestrooms.length})
            </button>
          )}
        </div>
        <div className={compact ? "flex flex-col gap-1.5" : "grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5"}>
          {recentRestrooms.slice(0, compact ? 3 : 4).map((r) => (
            <Link
              key={r.id}
              href={detailHref(r)}
              className="group flex items-center gap-3 rounded-xl p-2.5 bg-secondary/50 hover:bg-secondary dark:hover:bg-[#251e38] border border-border/60 dark:border-[#3d315b]/60 transition-colors"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary dark:bg-[#251e38] group-hover:bg-[#d9c8fa] text-[#4c1d95] dark:text-[#d9c8fa] group-hover:text-[#120d1d]">
                <MapPin className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold text-foreground dark:text-white truncate">{r.name}</p>
                <p className="text-[11px] font-medium text-muted-foreground dark:text-zinc-300 truncate">
                  {r.street}, {r.city}
                </p>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground dark:text-zinc-400" />
            </Link>
          ))}
        </div>
        {compact && recentRestrooms.length > 3 && (
          <button
            type="button"
            onClick={() => setShowHistoryModal(true)}
            className="w-full rounded-xl border-2 border-dashed border-border dark:border-[#3d315b] py-2 text-center text-xs font-extrabold text-foreground dark:text-white hover:bg-secondary dark:hover:bg-[#251e38] cursor-pointer"
          >
            View all ({recentRestrooms.length})
          </button>
        )}
      </div>
    ) : null

  return (
    <div className="space-y-6">
      {/* ── HERO ─────────────────────────────────────────── */}
      <section className="lavender-hero-banner overflow-hidden">
        <div className="grid md:grid-cols-[1.35fr_1fr] gap-6 p-6 sm:p-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-[#181326] text-[#120d1d] dark:text-white text-xs font-extrabold border-2 border-[#120d1d]/15 dark:border-[#d9c8fa]/50">
              <MapPin className="h-3.5 w-3.5 text-[#4c1d95] dark:text-[#d9c8fa]" />
              Emergency Restroom Locator
            </div>
            <div className="space-y-2">
              <h1 className="font-editorial text-4xl sm:text-5xl leading-[1.05] text-[#120d1d] dark:text-white">
                Find a restroom,
                <br />
                <em className="not-italic underline decoration-[#9366e8] dark:decoration-[#d9c8fa] decoration-4 underline-offset-[6px]">fast.</em>
              </h1>
              <p className="text-sm sm:text-base font-semibold max-w-md text-[#120d1d] dark:text-zinc-100">
                One tap shows the closest public, accessible, and single-stall restrooms near you.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => void loadFromGeolocation()}
                disabled={isBusy}
                className="h-11 sm:h-12 px-5 inline-flex items-center justify-center gap-2 rounded-xl bg-[#120d1d] text-[#d9c8fa] dark:bg-[#d9c8fa] dark:text-[#120d1d] border-2 border-[#120d1d] dark:border-[#d9c8fa] text-xs sm:text-sm font-extrabold shadow-[0_3px_0_0_rgba(18,13,29,0.35)] dark:shadow-[0_3px_0_0_rgba(217,200,250,0.3)] hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-wait cursor-pointer transition-all"
              >
                <LocateFixed className={`h-4 w-4 ${locating ? "animate-spin" : ""}`} />
                <span>{locating ? "Finding location…" : "Find Nearest Restroom"}</span>
              </button>
              <Link
                href="/bookmarks"
                className="h-11 sm:h-12 px-5 inline-flex items-center justify-center gap-2 rounded-xl bg-white text-[#120d1d] dark:bg-[#181326] dark:text-white border-2 border-[#120d1d]/20 dark:border-[#d9c8fa]/60 text-xs sm:text-sm font-extrabold hover:bg-white/90 dark:hover:bg-[#251e38] shadow-[0_3px_0_0_rgba(18,13,29,0.15)] dark:shadow-[0_3px_0_0_rgba(217,200,250,0.25)] hover:-translate-y-0.5 transition-all"
              >
                <Bookmark className="h-4 w-4 text-[#4c1d95] dark:text-[#d9c8fa]" />
                <span>Saved</span>
              </Link>
              <Link
                href="/restrooms/new"
                className="h-11 sm:h-12 px-5 inline-flex items-center justify-center gap-2 rounded-xl bg-white text-[#120d1d] dark:bg-[#181326] dark:text-white border-2 border-[#120d1d]/20 dark:border-[#d9c8fa]/60 text-xs sm:text-sm font-extrabold hover:bg-white/90 dark:hover:bg-[#251e38] shadow-[0_3px_0_0_rgba(18,13,29,0.15)] dark:shadow-[0_3px_0_0_rgba(217,200,250,0.25)] hover:-translate-y-0.5 transition-all"
              >
                <Plus className="h-4 w-4 text-[#4c1d95] dark:text-[#d9c8fa]" />
                <span>Add One</span>
              </Link>
            </div>
          </div>

          {/* Feature tiles */}
          <div className="grid grid-cols-1 min-[480px]:grid-cols-3 md:grid-cols-1 gap-2.5 md:self-center">
            {[
              { icon: LocateFixed, title: "One-tap GPS", text: "Nearest first, with walk times" },
              { icon: Accessibility, title: "Filter what matters", text: "Accessible & single-stall" },
              { icon: ShieldCheck, title: "Private", text: "Searches stay on this device" },
            ].map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="flex flex-col md:flex-row md:items-center gap-2 md:gap-3 rounded-2xl bg-white/80 dark:bg-[#181326] border-2 border-[#120d1d]/15 dark:border-[#d9c8fa]/40 p-3"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#d9c8fa] dark:bg-[#31274a] border border-[#9366e8] dark:border-[#d9c8fa]/50 text-[#120d1d] dark:text-white">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#120d1d] dark:text-white">{title}</p>
                  <p className="hidden sm:block text-[11px] font-semibold text-[#2e2640] dark:text-zinc-200">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ADDRESS SEARCH ───────────────────────────────── */}
      <section className="editorial-card p-4 sm:p-5 space-y-3 w-full">
        <div className="flex items-center gap-2">
          <Search className="h-4 w-4 text-[#4c1d95] dark:text-[#d9c8fa]" />
          <h2 className="text-sm font-extrabold text-foreground dark:text-white">Or search near an address</h2>
        </div>
        <LocationSearchBar onSearch={onSearchSubmit} loading={isBusy} />

        {recentSearches.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground dark:text-zinc-300">
              <History className="h-3.5 w-3.5" />
              Recent
            </span>
            {recentSearches.map((item, idx) => (
              <button
                key={idx}
                type="button"
                disabled={isBusy}
                onClick={() => handleChipClick(item)}
                className="max-w-full truncate px-3 py-1 text-xs font-bold rounded-full border-2 border-border dark:border-[#3d315b] bg-secondary/80 dark:bg-[#251e38] text-foreground dark:text-white hover:bg-[#d9c8fa] hover:text-[#120d1d] hover:border-[#9366e8] cursor-pointer disabled:opacity-50 transition-colors"
              >
                {[item.street, item.city, item.state].filter(Boolean).join(", ")}
              </button>
            ))}
            <button
              type="button"
              onClick={clearRecentSearches}
              className="text-[11px] font-extrabold text-muted-foreground dark:text-zinc-300 hover:text-foreground dark:hover:text-white underline underline-offset-2 cursor-pointer"
            >
              Clear
            </button>
          </div>
        )}
      </section>

      {/* ── EMPTY STATE (before any search) ─────────────── */}
      {!hasSearched && !isBusy && !error && (
        <section className="space-y-5 w-full">
          <div className="editorial-card p-5 sm:p-6 space-y-5 w-full">
            <h2 className="font-editorial text-2xl text-foreground dark:text-white">How it works</h2>
            <ol className="grid sm:grid-cols-3 gap-4">
              {[
                { n: 1, icon: LocateFixed, title: "Share location", text: "Tap the button above or type an address." },
                { n: 2, icon: Accessibility, title: "Pick what you need", text: "Filter for accessible or single-stall spots." },
                { n: 3, icon: Navigation, title: "Get directions", text: "Open turn-by-turn directions in one tap." },
              ].map(({ n, icon: Icon, title, text }) => (
                <li key={n} className="rounded-2xl bg-secondary/80 dark:bg-[#251e38] border border-border dark:border-[#3d315b] p-4 sm:p-5 space-y-2 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#d9c8fa] border border-[#9366e8] text-[#120d1d]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-editorial text-3xl text-[#9366e8] dark:text-[#d9c8fa] leading-none">{n}</span>
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-foreground dark:text-white">{title}</p>
                    <p className="text-xs font-medium text-muted-foreground dark:text-zinc-200 leading-relaxed mt-1">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="flex items-start gap-2 rounded-xl border border-border dark:border-[#3d315b] bg-background dark:bg-[#181326] px-3.5 py-2.5 text-xs font-medium text-muted-foreground dark:text-zinc-200">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-px" />
              Your browsing history and personal health logs stay private on this device. Search coordinates are only used to query public restroom and mapping directories to fetch nearby results.
            </p>
          </div>
          {renderRecentlyViewed(false)}
        </section>
      )}

      {/* ── LOADING ─────────────────────────────────────── */}
      {isBusy && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-foreground dark:text-white">
            <RefreshCw className="h-4 w-4 animate-spin text-[#4c1d95] dark:text-[#d9c8fa]" />
            {locating ? "Getting your location…" : "Searching nearby restrooms…"}
          </div>
          <RestroomSkeletons />
        </div>
      )}

      {/* ── ERROR ───────────────────────────────────────── */}
      {!isBusy && error && (
        <div className="editorial-card border-2 !border-red-300 dark:!border-red-800 bg-red-50 dark:bg-red-950/60 p-5 flex flex-col sm:flex-row sm:items-center gap-4">
          <p className="flex-1 text-sm text-red-950 dark:text-red-100 font-semibold">{error}</p>
          <button
            type="button"
            onClick={() => void loadFromGeolocation()}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-red-300 dark:border-red-700 bg-white dark:bg-[#181326] px-4 py-2 text-xs font-extrabold text-red-900 dark:text-red-200 hover:bg-red-100 dark:hover:bg-red-950 cursor-pointer shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Try GPS Again
          </button>
        </div>
      )}

      {/* ── NO RESULTS ──────────────────────────────────── */}
      {!isBusy && !error && hasSearched && restrooms.length === 0 && (
        <div className="editorial-card p-8 text-center space-y-3">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-secondary dark:bg-[#251e38] text-[#4c1d95] dark:text-[#d9c8fa]">
            <MapPin className="h-6 w-6" />
          </span>
          <p className="font-editorial text-xl text-foreground dark:text-white">No restrooms found nearby</p>
          <p className="text-sm text-muted-foreground dark:text-zinc-200 font-medium">
            Nothing listed near {locationLabel ?? "that location"} yet. Try another address or retry GPS.
          </p>
          <button
            type="button"
            onClick={() => void loadFromGeolocation()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-extrabold rounded-xl bg-[#d9c8fa] text-[#120d1d] border-2 border-[#9366e8] cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry GPS
          </button>
        </div>
      )}

      {/* ── RESULTS ─────────────────────────────────────── */}
      {!isBusy && !error && restrooms.length > 0 && (
        <section className="grid min-[1040px]:grid-cols-[1fr_320px] gap-5 items-start">
          <div className="space-y-4 min-w-0">
            {/* Results toolbar */}
            <div className="editorial-card p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground dark:text-zinc-300">
                    Results near
                  </p>
                  <p className="font-editorial text-xl text-foreground dark:text-white truncate">{locationLabel}</p>
                </div>
                <p className="text-xs font-bold text-muted-foreground dark:text-zinc-300 shrink-0">
                  Showing {visibleRestrooms.length} of {restrooms.length}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border dark:border-[#3d315b]">
                <div className="flex flex-wrap gap-1.5">
                  {FILTERS.map(({ key, label, icon: Icon }) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleFilter(key)}
                      aria-pressed={filters[key]}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold border-2 cursor-pointer transition-colors ${
                        filters[key]
                          ? "bg-[#d9c8fa] text-[#120d1d] border-[#9366e8] dark:border-[#d9c8fa]"
                          : "bg-background dark:bg-[#181326] text-foreground dark:text-white border-border dark:border-[#3d315b] hover:bg-secondary dark:hover:bg-[#251e38]"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {label}
                    </button>
                  ))}
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setFilters({ accessible: false, unisex: false, rated: false })}
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-extrabold text-muted-foreground dark:text-zinc-300 hover:text-foreground dark:hover:text-white cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                      Clear
                    </button>
                  )}
                </div>
                <div className="inline-flex rounded-xl border-2 border-border dark:border-[#3d315b] bg-secondary/50 dark:bg-[#251e38] p-0.5 text-xs font-extrabold">
                  {(["distance", "rating"] as SortKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSortBy(key)}
                      aria-pressed={sortBy === key}
                      className={`px-3 py-1 rounded-lg cursor-pointer transition-colors ${
                        sortBy === key ? "bg-[#d9c8fa] text-[#120d1d]" : "text-foreground dark:text-white hover:bg-background dark:hover:bg-[#181326]"
                      }`}
                    >
                      {key === "distance" ? "Nearest" : "Top rated"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {visibleRestrooms.length === 0 ? (
              <div className="editorial-card p-6 text-center space-y-2">
                <p className="text-sm font-bold text-foreground dark:text-white">No restrooms match these filters.</p>
                <button
                  type="button"
                  onClick={() => setFilters({ accessible: false, unisex: false, rated: false })}
                  className="text-xs font-extrabold underline underline-offset-2 text-[#4c1d95] dark:text-[#d9c8fa] cursor-pointer"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              visibleRestrooms.map((restroom) => (
                <RestroomCard
                  key={restroom.id}
                  restroom={restroom}
                  rank={restrooms.indexOf(restroom) + 1}
                  isClosest={closest?.id === restroom.id}
                  isSelected={selected?.id === restroom.id}
                  onSelect={(r) => setSelectedId(r.id)}
                  originLat={searchCenter?.lat}
                  originLng={searchCenter?.lng}
                />
              ))
            )}
          </div>

          {/* Sticky side panel */}
          <aside className="hidden lg:block space-y-4 lg:sticky lg:top-24">
            {selected && (
              <div className="editorial-card p-4 space-y-3">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground dark:text-zinc-300 flex items-center gap-1.5">
                  <MapIcon className="h-3.5 w-3.5 text-[#4c1d95] dark:text-[#d9c8fa]" />
                  Map Preview
                </p>
                <MapPreview restroom={selected} />
                <div className="space-y-0.5">
                  <p className="text-sm font-extrabold text-foreground dark:text-white line-clamp-1">{selected.name}</p>
                  <p className="text-xs font-medium text-muted-foreground dark:text-zinc-200 line-clamp-1">
                    {selected.distance.toFixed(1)} mi · {selected.street}, {selected.city}
                  </p>
                </div>
                <a
                  href={getGoogleMapsDirectionsUrl(selected.latitude, selected.longitude)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#120d1d] dark:bg-[#d9c8fa] px-4 py-2.5 text-xs font-extrabold text-[#d9c8fa] dark:text-[#120d1d] hover:opacity-90"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  Start Directions
                </a>
              </div>
            )}
            {renderRecentlyViewed(true)}
          </aside>
        </section>
      )}

      {/* ── HISTORY MODAL ───────────────────────────────── */}
      {showHistoryModal && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 p-4 pt-16 backdrop-blur-xs overflow-y-auto"
          onClick={() => setShowHistoryModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Restroom history"
            className="w-full max-w-md editorial-card p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border dark:border-[#3d315b] pb-3">
              <h3 className="font-editorial text-lg text-foreground dark:text-white flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-[#4c1d95] dark:text-[#d9c8fa]" />
                Restroom History
              </h3>
              <button
                type="button"
                onClick={() => setShowHistoryModal(false)}
                aria-label="Close"
                className="rounded-full bg-secondary dark:bg-[#251e38] p-1.5 text-foreground dark:text-white hover:bg-[#d9c8fa] hover:text-[#120d1d] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto pr-1 flex flex-col gap-1.5">
              {recentRestrooms.map((r) => (
                <Link
                  key={r.id}
                  href={detailHref(r)}
                  onClick={() => setShowHistoryModal(false)}
                  className="flex items-center justify-between rounded-xl px-3 py-2.5 text-xs text-foreground dark:text-white hover:bg-secondary dark:hover:bg-[#251e38]"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-extrabold truncate">{r.name}</p>
                    <p className="text-[11px] font-medium text-muted-foreground dark:text-zinc-300 truncate">
                      {r.street}, {r.city}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 ml-2 text-muted-foreground dark:text-zinc-400" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
