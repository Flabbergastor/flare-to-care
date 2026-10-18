"use client"

import { useCallback, useState, useEffect } from "react"
import { geocodeAddress, reverseGeocode } from "@/lib/geocoding"
import { getCurrentLocation } from "@/lib/geolocation"
import { fetchRestroomsByLocation } from "@/lib/refuge-api"
import { persistLastSearchCenter } from "@/lib/last-search-center"
import {
  getSessionSearch,
  setSessionSearch,
  type LocationSearchInput,
} from "@/lib/search-session-memory"
import type { Restroom } from "@/types"

function sortByDistance(restrooms: Restroom[]): Restroom[] {
  return [...restrooms].sort((a, b) => a.distance - b.distance)
}

export function useRestroomSearch() {
  const [restrooms, setRestrooms] = useState<Restroom[]>([])
  const [loading, setLoading] = useState(false)
  const [locating, setLocating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [locationLabel, setLocationLabel] = useState<string | null>(null)
  const [hasSearched, setHasSearched] = useState(false)
  const [searchCenter, setSearchCenter] = useState<{
    lat: number
    lng: number
  } | null>(null)

  useEffect(() => {
    const session = getSessionSearch()
    if (session.hasSearched) {
      setRestrooms(session.restrooms)
      setLocationLabel(session.locationLabel)
      setHasSearched(session.hasSearched)
      setSearchCenter(session.searchCenter)
    }
  }, [])

  useEffect(() => {
    const handleSync = () => {
      const session = getSessionSearch()
      setRestrooms(session.restrooms)
      setLocationLabel(session.locationLabel)
      setHasSearched(session.hasSearched)
      setSearchCenter(session.searchCenter)
    }
    window.addEventListener("remissio-sync-search-inputs", handleSync)
    return () => {
      window.removeEventListener("remissio-sync-search-inputs", handleSync)
    }
  }, [])

  const loadRestrooms = useCallback(
    async (lat: number, lng: number, label: string) => {
      setLoading(true)
      setError(null)
      setLocationLabel(label)
      setHasSearched(true)
      setSearchCenter({ lat, lng })
      persistLastSearchCenter(lat, lng)

      try {
        const data = await fetchRestroomsByLocation(lat, lng)
        const sorted = sortByDistance(data)
        setRestrooms(sorted)
        setSessionSearch({
          restrooms: sorted,
          locationLabel: label,
          hasSearched: true,
          searchCenter: { lat, lng },
        })
        return { restrooms: sorted, locationLabel: label, searchCenter: { lat, lng } }
      } catch {
        setError("Unable to load restrooms right now. Please try again.")
        setRestrooms([])
        setSessionSearch({
          restrooms: [],
          locationLabel: null,
          hasSearched: false,
          searchCenter: null,
        })
        return null
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const loadFromCachedSearch = useCallback(
    (cached: {
      restrooms: Restroom[]
      locationLabel: string
      searchCenter: { lat: number; lng: number }
    }) => {
      setLoading(false)
      setError(null)
      setRestrooms(cached.restrooms)
      setLocationLabel(cached.locationLabel)
      setSearchCenter(cached.searchCenter)
      setHasSearched(true)
      persistLastSearchCenter(cached.searchCenter.lat, cached.searchCenter.lng)
      setSessionSearch({
        restrooms: cached.restrooms,
        locationLabel: cached.locationLabel,
        hasSearched: true,
        searchCenter: cached.searchCenter,
      })
    },
    []
  )

  const loadFromGeolocation = useCallback(async () => {
    setError(null)
    setLocating(true)
    setLoading(true)

    try {
      const position = await getCurrentLocation()
      const { lat, lng, accuracy } = position

      setHasSearched(true)
      setSearchCenter({ lat, lng })
      persistLastSearchCenter(lat, lng)

      const [restroomsRes, labelRes] = await Promise.allSettled([
        fetchRestroomsByLocation(lat, lng),
        reverseGeocode(lat, lng),
      ])

      const labelText =
        labelRes.status === "fulfilled" ? labelRes.value : "Your current location"
      const fullLabel = `${labelText} (within ~${Math.round(accuracy)}m)`
      setLocationLabel(fullLabel)

      if (restroomsRes.status === "fulfilled") {
        const sorted = sortByDistance(restroomsRes.value)
        setRestrooms(sorted)
        setSessionSearch({
          restrooms: sorted,
          locationLabel: fullLabel,
          hasSearched: true,
          searchCenter: { lat, lng },
        })
      } else {
        throw restroomsRes.reason
      }
    } catch (locationError) {
      setLoading(false)
      setHasSearched(true)
      setRestrooms([])
      setLocationLabel(null)
      setSearchCenter(null)
      setError(
        locationError instanceof Error
          ? locationError.message
          : "Unable to use your location."
      )
      setSessionSearch({
        restrooms: [],
        locationLabel: null,
        hasSearched: true,
        searchCenter: null,
      })
    } finally {
      setLocating(false)
      setLoading(false)
    }
  }, [])

  const handleLocationSearch = useCallback(
    async (input: LocationSearchInput) => {
      setLoading(true)
      setError(null)

      try {
        const result = await geocodeAddress({
          street: input.street,
          city: input.city,
          state: input.state,
        })

        const loaded = await loadRestrooms(result.lat, result.lng, result.label)
        if (loaded && typeof window !== "undefined") {
          try {
            const key = [input.street, input.city, input.state]
              .filter(Boolean)
              .join(", ")
              .toLowerCase()
            const rawCache = localStorage.getItem("remissio_search_cache")
            const cache = rawCache ? JSON.parse(rawCache) : {}
            cache[key] = loaded
            localStorage.setItem("remissio_search_cache", JSON.stringify(cache))
          } catch {
            /* ignore */
          }
        }
      } catch (searchError) {
        setLoading(false)
        setHasSearched(true)
        setRestrooms([])
        setSearchCenter(null)
        setError(
          searchError instanceof Error
            ? searchError.message
            : "Unable to find that location."
        )
        setSessionSearch({
          restrooms: [],
          locationLabel: null,
          hasSearched: true,
          searchCenter: null,
        })
      }
    },
    [loadRestrooms]
  )

  return {
    restrooms,
    loading,
    locating,
    error,
    locationLabel,
    hasSearched,
    searchCenter,
    loadRestrooms,
    loadFromCachedSearch,
    loadFromGeolocation,
    handleLocationSearch,
    isBusy: loading || locating,
  }
}
