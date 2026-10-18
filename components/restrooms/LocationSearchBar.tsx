"use client"

import { LocateFixed, MapPin, Search } from "lucide-react"
import { useState, useEffect, useCallback } from "react"
import {
  getSessionSearch,
  setSessionSearch,
  type LocationSearchInput,
} from "@/lib/search-session-memory"
import { Button } from "@/components/ui/button"

export type { LocationSearchInput }

type LocationSearchBarProps = {
  onSearch: (input: LocationSearchInput) => void
  onUseLocation: () => void
  loading?: boolean
  locating?: boolean
}

export function LocationSearchBar({
  onSearch,
  onUseLocation,
  loading = false,
  locating = false,
}: LocationSearchBarProps) {
  const [street, setStreet] = useState("")
  const [city, setCity] = useState("")
  const [state, setState] = useState("")

  const saveToSession = useCallback((s: string, c: string, st: string) => {
    setSessionSearch({
      typedSearch: { street: s, city: c, state: st },
    })
  }, [])

  const handleStreetChange = (val: string) => {
    setStreet(val)
    saveToSession(val, city, state)
  }
  const handleCityChange = (val: string) => {
    setCity(val)
    saveToSession(street, val, state)
  }
  const handleStateChange = (val: string) => {
    setState(val)
    saveToSession(street, city, val)
  }

  useEffect(() => {
    const session = getSessionSearch()
    if (session.typedSearch) {
      if (session.typedSearch.street) setStreet(session.typedSearch.street)
      if (session.typedSearch.city) setCity(session.typedSearch.city)
      if (session.typedSearch.state) setState(session.typedSearch.state)
    }
  }, [])

  useEffect(() => {
    const handleSync = () => {
      const session = getSessionSearch()
      if (session.typedSearch) {
        if (session.typedSearch.street !== undefined) setStreet(session.typedSearch.street)
        if (session.typedSearch.city !== undefined) setCity(session.typedSearch.city)
        if (session.typedSearch.state !== undefined) setState(session.typedSearch.state)
      }
    }
    window.addEventListener("remissio-sync-search-inputs", handleSync)
    return () => {
      window.removeEventListener("remissio-sync-search-inputs", handleSync)
    }
  }, [])

  const canSearch =
    street.trim().length > 0 &&
    city.trim().length > 0 &&
    state.trim().length > 0

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()

    if (canSearch) {
      onSearch({
        street: street.trim(),
        city: city.trim(),
        state: state.trim(),
      })
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="editorial-card p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
        <div>
          <h2 className="font-editorial text-xl sm:text-2xl text-foreground">
            Search by Address or GPS
          </h2>
          <p className="text-xs sm:text-sm text-foreground font-medium">
            Enter a street address or use GPS to find the closest restrooms.
          </p>
        </div>
        <Button
          type="button"
          onClick={onUseLocation}
          disabled={loading}
          className="font-extrabold rounded-xl shrink-0"
        >
          <LocateFixed className={locating ? "h-4 w-4 mr-2 animate-spin" : "h-4 w-4 mr-2"} />
          {locating ? "Finding GPS…" : "Find Nearest (GPS)"}
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-12">
        <label className="block space-y-1 sm:col-span-6">
          <span className="text-xs font-extrabold text-foreground">
            Street Address *
          </span>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground" />
            <input
              id="street-address"
              type="text"
              value={street}
              onChange={(event) => handleStreetChange(event.target.value)}
              placeholder="e.g. 4155 Drew Rd"
              autoComplete="address-line1"
              required
              className="w-full rounded-xl border-2 border-border bg-background py-2.5 pl-9 pr-3 text-sm font-medium text-foreground outline-none focus:border-[#9366e8]"
              disabled={loading}
            />
          </div>
        </label>

        <label className="block space-y-1 sm:col-span-4">
          <span className="text-xs font-extrabold text-foreground">
            City *
          </span>
          <input
            id="city"
            type="text"
            value={city}
            onChange={(event) => handleCityChange(event.target.value)}
            placeholder="e.g. Cumming"
            autoComplete="address-level2"
            required
            className="w-full rounded-xl border-2 border-border bg-background px-3 py-2.5 text-sm font-medium text-foreground outline-none focus:border-[#9366e8]"
            disabled={loading}
          />
        </label>

        <label className="block space-y-1 sm:col-span-2">
          <span className="text-xs font-extrabold text-foreground">
            State *
          </span>
          <input
            id="state"
            type="text"
            value={state}
            onChange={(event) => handleStateChange(event.target.value)}
            placeholder="GA"
            autoComplete="address-level1"
            maxLength={20}
            required
            className="w-full rounded-xl border-2 border-border bg-background px-3 py-2.5 text-sm font-bold uppercase text-foreground outline-none focus:border-[#9366e8]"
            disabled={loading}
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <Button
          type="submit"
          disabled={loading || !canSearch}
          className="font-extrabold rounded-xl"
        >
          <Search className="h-4 w-4 mr-1.5" />
          Find Closest Restrooms
        </Button>
      </div>
    </form>
  )
}
