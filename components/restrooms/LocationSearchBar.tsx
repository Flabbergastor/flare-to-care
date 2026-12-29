"use client"

import { Search } from "lucide-react"
import { useState, useEffect, useCallback } from "react"
import {
  getSessionSearch,
  setSessionSearch,
  type LocationSearchInput,
} from "@/lib/search-session-memory"

export type { LocationSearchInput }

type LocationSearchBarProps = {
  onSearch: (input: LocationSearchInput) => void
  loading?: boolean
}

const fieldClass =
  "w-full bg-transparent px-3 py-2.5 text-sm font-semibold text-foreground dark:text-white placeholder:text-muted-foreground/80 dark:placeholder:text-zinc-400 placeholder:font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg disabled:opacity-60"

export function LocationSearchBar({ onSearch, loading = false }: LocationSearchBarProps) {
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
    street.trim().length > 0 && city.trim().length > 0 && state.trim().length > 0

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
    <form onSubmit={handleSubmit} aria-label="Search restrooms by address">
      <div className="flex flex-col md:flex-row md:items-stretch gap-2 md:gap-0 rounded-2xl border-2 border-border dark:border-[#3d315b] bg-background dark:bg-[#181326] p-1.5 focus-within:border-[#9366e8] dark:focus-within:border-[#d9c8fa] transition-colors">
        <label className="flex-[1.6] min-w-0">
          <span className="sr-only">Street address</span>
          <input
            id="street-address"
            type="text"
            value={street}
            onChange={(event) => handleStreetChange(event.target.value)}
            placeholder="Street address"
            autoComplete="address-line1"
            required
            className={fieldClass}
            disabled={loading}
          />
        </label>
        <div className="hidden md:block w-px my-2 bg-border dark:bg-[#3d315b]" aria-hidden />
        <div className="flex gap-2 md:gap-0 md:flex-[1.4] min-w-0">
          <label className="flex-1 min-w-0 rounded-xl md:rounded-none bg-secondary/50 dark:bg-[#251e38] md:bg-transparent dark:md:bg-transparent">
            <span className="sr-only">City</span>
            <input
              id="city"
              type="text"
              value={city}
              onChange={(event) => handleCityChange(event.target.value)}
              placeholder="City"
              autoComplete="address-level2"
              required
              className={fieldClass}
              disabled={loading}
            />
          </label>
          <div className="hidden md:block w-px my-2 bg-border dark:bg-[#3d315b]" aria-hidden />
          <label className="w-20 shrink-0 rounded-xl md:rounded-none bg-secondary/50 dark:bg-[#251e38] md:bg-transparent dark:md:bg-transparent">
            <span className="sr-only">State</span>
            <input
              id="state"
              type="text"
              value={state}
              onChange={(event) => handleStateChange(event.target.value)}
              placeholder="State"
              autoComplete="address-level1"
              maxLength={20}
              required
              className={`${fieldClass} uppercase`}
              disabled={loading}
            />
          </label>
        </div>
        <button
          type="submit"
          disabled={loading || !canSearch}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#d9c8fa] px-5 py-2.5 text-sm font-extrabold text-[#120d1d] border-2 border-[#9366e8] hover:bg-[#cbb4f7] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer md:ml-1.5 shadow-[0_2px_0_0_#9366e8]"
        >
          <Search className="h-4 w-4" />
          Search
        </button>
      </div>
    </form>
  )
}
