import type { Restroom } from "@/types"

export type LocationSearchInput = {
  street: string
  city: string
  state: string
}

interface SearchSessionData {
  restrooms: Restroom[]
  locationLabel: string | null
  hasSearched: boolean
  searchCenter: { lat: number; lng: number } | null
  typedSearch: LocationSearchInput | null
}

let memoryStore: SearchSessionData = {
  restrooms: [],
  locationLabel: null,
  hasSearched: false,
  searchCenter: null,
  typedSearch: null,
}

export function getSessionSearch() {
  return memoryStore
}

export function setSessionSearch(data: Partial<SearchSessionData>) {
  memoryStore = { ...memoryStore, ...data }
}
