import type { Restroom } from "@/types"

const KEY = "remissio_bookmarked_restrooms"

export const BOOKMARK_STORAGE_KEY = KEY

export type BookmarkSnapshot = {
  id: number
  name: string
  street: string
  city: string
  state: string
  latitude: number
  longitude: number
  savedAt: string
}

function readAll(): BookmarkSnapshot[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const data = JSON.parse(raw) as BookmarkSnapshot[]
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

export function notifyBookmarksChanged(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("remissio-bookmarks"))
  }
}

function writeAll(items: BookmarkSnapshot[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(items))
    notifyBookmarksChanged()
  } catch {
    /* ignore */
  }
}

export function getBookmarkSnapshots(): BookmarkSnapshot[] {
  return readAll().sort(
    (a, b) =>
      new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime()
  )
}

export function isBookmarked(id: number): boolean {
  return readAll().some((b) => b.id === id)
}

export function toggleBookmark(restroom: Restroom): boolean {
  const list = readAll()
  const idx = list.findIndex((b) => b.id === restroom.id)
  if (idx >= 0) {
    list.splice(idx, 1)
    writeAll(list)
    return false
  }
  list.push({
    id: restroom.id,
    name: restroom.name,
    street: restroom.street,
    city: restroom.city,
    state: restroom.state,
    latitude: restroom.latitude,
    longitude: restroom.longitude,
    savedAt: new Date().toISOString(),
  })
  writeAll(list)
  return true
}

export function removeBookmark(id: number): void {
  writeAll(readAll().filter((b) => b.id !== id))
}
