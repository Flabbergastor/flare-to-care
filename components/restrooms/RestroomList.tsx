"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ChevronRight, MapPin, History, RefreshCw, X } from "lucide-react"
import { LocationSearchBar } from "@/components/restrooms/LocationSearchBar"
import type { LocationSearchInput } from "@/components/restrooms/LocationSearchBar"
import { RestroomCard } from "@/components/restrooms/RestroomCard"
import { useRestroomSearch } from "@/hooks/useRestroomSearch"
import { setSessionSearch } from "@/lib/search-session-memory"
import type { Restroom } from "@/types"

function RestroomSkeletons() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="editorial-card p-5 animate-pulse space-y-3"
          aria-hidden
        >
          <div className="h-5 w-1/2 rounded bg-secondary" />
          <div className="h-4 w-3/4 rounded bg-secondary" />
          <div className="h-9 w-36 rounded bg-secondary" />
        </div>
      ))}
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

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const rawSearches = localStorage.getItem("remissio_recent_searches")
        if (rawSearches) {
          setRecentSearches(JSON.parse(rawSearches))
        }
        const rawRestrooms = localStorage.getItem("remissio_recent_restrooms")
        if (rawRestrooms) {
          setRecentRestrooms(JSON.parse(rawRestrooms))
        }
      } catch (e) {
        console.error("Failed to load recent search and restroom data", e)
      }
    }
  }, [])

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
      window.scrollTo({ top: 0, behavior: "smooth" })
      try {
        const key = [item.street, item.city, item.state]
          .filter(Boolean)
          .join(", ")
          .toLowerCase()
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

  return (
    <div className="space-y-5">
      <LocationSearchBar
        onSearch={onSearchSubmit}
        onUseLocation={() => {
          void loadFromGeolocation()
        }}
        loading={isBusy}
        locating={locating}
      />

      {/* Recent Searches */}
      {!isBusy && recentSearches.length > 0 && (
        <div className="editorial-card p-4 space-y-2.5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-foreground flex items-center gap-1.5">
            <History className="h-3.5 w-3.5 text-[#4c1d95] dark:text-[#d9c8fa]" />
            <span>Recent Searches</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {recentSearches.map((item, idx) => {
              const label = [item.street, item.city, item.state].filter(Boolean).join(", ")
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleChipClick(item)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-extrabold rounded-full border-2 border-border bg-secondary text-foreground hover:bg-[#d9c8fa] hover:text-[#120d1d] hover:border-[#9366e8] transition-colors cursor-pointer"
                >
                  <span>{label}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Recently Viewed Restrooms */}
      {!isBusy && recentRestrooms.length > 0 && (
        <div className="editorial-card p-4 space-y-2.5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-foreground flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#4c1d95] dark:text-[#d9c8fa]" />
            <span>Recently Viewed Restrooms</span>
          </p>
          <div className="flex flex-col gap-2">
            {recentRestrooms.slice(0, 3).map((r) => {
              const query = r.latitude && r.longitude ? `?lat=${r.latitude}&lng=${r.longitude}` : ""
              const detailUrl = `/restrooms/${r.id}${query}`
              return (
                <Link
                  key={r.id}
                  href={detailUrl}
                  onClick={() => {
                    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" })
                  }}
                  className="flex items-center justify-between rounded-xl border border-border bg-secondary/60 px-3.5 py-2.5 text-xs text-foreground hover:bg-[#d9c8fa] hover:text-[#120d1d] transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-extrabold truncate">{r.name}</p>
                    <p className="text-[11px] font-medium opacity-85 truncate">
                      {r.street}, {r.city}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 ml-2" />
                </Link>
              )
            })}

            {recentRestrooms.length > 3 && (
              <button
                type="button"
                onClick={() => setShowHistoryModal(true)}
                className="mt-1 w-full rounded-xl border-2 border-dashed border-border py-2 text-center text-xs font-extrabold text-foreground hover:bg-secondary transition cursor-pointer"
              >
                View All History ({recentRestrooms.length})
              </button>
            )}
          </div>
        </div>
      )}

      {/* History Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-12 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-md editorial-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="font-editorial text-lg font-medium text-foreground flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#4c1d95] dark:text-[#d9c8fa]" />
                <span>Restroom History</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowHistoryModal(false)}
                className="rounded-full bg-secondary p-1.5 text-foreground hover:bg-[#d9c8fa] hover:text-[#120d1d] transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-72 overflow-y-auto pr-1 flex flex-col gap-2">
              {recentRestrooms.map((r) => {
                const query = r.latitude && r.longitude ? `?lat=${r.latitude}&lng=${r.longitude}` : ""
                const detailUrl = `/restrooms/${r.id}${query}`
                return (
                  <Link
                    key={r.id}
                    href={detailUrl}
                    onClick={() => {
                      setShowHistoryModal(false)
                      if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" })
                    }}
                    className="flex items-center justify-between rounded-xl border border-border bg-secondary px-3 py-2.5 text-xs text-foreground hover:bg-[#d9c8fa] hover:text-[#120d1d] transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-extrabold truncate">{r.name}</p>
                      <p className="text-[11px] font-medium truncate">
                        {r.street}, {r.city}
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 ml-2" />
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {!hasSearched && !isBusy && (
        <div className="editorial-card p-5 text-sm text-foreground font-medium">
          Tap <strong>Find Nearest (GPS)</strong> or enter a street address above to see nearby accessible restrooms sorted by distance.
        </div>
      )}

      {isBusy && <RestroomSkeletons />}

      {!isBusy && error && (
        <div className="editorial-card border-2 border-red-400 bg-red-50 dark:bg-red-950/40 p-4 text-sm text-red-950 dark:text-red-200 font-semibold space-y-3">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => void loadFromGeolocation()}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-red-400 bg-white dark:bg-card px-3 py-1.5 text-xs font-extrabold text-red-900 dark:text-red-200 hover:bg-red-100 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Try GPS Search Again</span>
          </button>
        </div>
      )}

      {!isBusy && !error && hasSearched && restrooms.length === 0 && (
        <div className="editorial-card p-5 space-y-3">
          <p className="text-sm text-foreground font-semibold">
            No restrooms found near {locationLabel ?? "that location"}. Try another address or retry GPS.
          </p>
          <button
            type="button"
            onClick={() => void loadFromGeolocation()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-extrabold rounded-xl bg-[#d9c8fa] text-[#120d1d] border-2 border-[#9366e8] cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Retry GPS Search</span>
          </button>
        </div>
      )}

      {!isBusy && !error && restrooms.length > 0 && (
        <div className="space-y-4">
          <p className="text-sm text-foreground font-bold">
            Closest restrooms to{" "}
            <span className="px-2 py-0.5 rounded-md bg-[#d9c8fa] text-[#120d1d] font-extrabold">
              {locationLabel}
            </span>{" "}
            ({restrooms.length} found, nearest first)
          </p>
          {restrooms.map((restroom, index) => (
            <RestroomCard
              key={restroom.id}
              restroom={restroom}
              rank={index + 1}
              isClosest={index === 0}
              originLat={searchCenter?.lat}
              originLng={searchCenter?.lng}
            />
          ))}
        </div>
      )}
    </div>
  )
}
