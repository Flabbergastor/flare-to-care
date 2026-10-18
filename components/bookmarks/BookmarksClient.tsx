"use client"

import Link from "next/link"
import { ArrowLeft, ExternalLink, MapPin, Trash2, Plus } from "lucide-react"
import { useCallback, useEffect, useState } from "react"
import {
  getBookmarkSnapshots,
  removeBookmark,
  type BookmarkSnapshot,
} from "@/lib/bookmarks"
import { createClient as createSupabaseBrowserClient } from "@/lib/supabase/browser"
import {
  listCloudBookmarks,
  removeCloudBookmarkByRefugeId,
} from "@/lib/bookmarks-remote"
import { ensureAnonUserId } from "@/lib/supabase/anon"
import { getGoogleMapsDirectionsUrl } from "@/lib/refuge-api"

export function BookmarksClient() {
  const [items, setItems] = useState<BookmarkSnapshot[]>([])
  const [loading, setLoading] = useState(true)

  const reload = useCallback(async () => {
    const localItems = getBookmarkSnapshots()
    const supabase = createSupabaseBrowserClient()
    if (!supabase) {
      setItems(localItems)
      return
    }

    try {
      const uid = await ensureAnonUserId(supabase)
      if (!uid) {
        setItems(localItems)
        return
      }
      const cloud = await listCloudBookmarks(supabase)
      const merged = [...cloud]
      for (const loc of localItems) {
        if (!merged.some((c) => c.id === loc.id)) {
          merged.push(loc)
        }
      }
      setItems(merged)
    } catch {
      setItems(localItems)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    void (async () => {
      setLoading(true)
      await reload()
      if (!cancelled) setLoading(false)
    })()

    const bump = () => {
      void reload()
    }

    window.addEventListener("remissio-bookmarks", bump)

    return () => {
      cancelled = true
      window.removeEventListener("remissio-bookmarks", bump)
    }
  }, [reload])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/restrooms"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 border-border bg-card text-xs font-extrabold text-foreground hover:bg-[#d9c8fa] hover:text-[#120d1d] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Restroom Finder
        </Link>
        <Link
          href="/restrooms/new"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#d9c8fa] text-[#120d1d] border-2 border-[#9366e8] text-xs font-extrabold"
        >
          <Plus className="h-4 w-4" />
          Add a Restroom
        </Link>
      </div>

      {loading ? (
        <div className="editorial-card p-8 text-center text-sm font-bold text-foreground">
          Loading saved restrooms…
        </div>
      ) : items.length === 0 ? (
        <div className="editorial-card p-8 text-center space-y-3">
          <p className="text-base font-bold text-foreground">
            No saved restrooms yet.
          </p>
          <p className="text-sm text-foreground font-medium">
            Search for a restroom and tap <strong>Save Restroom</strong> for quick access during flares.
          </p>
          <Link
            href="/restrooms"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#d9c8fa] text-[#120d1d] border-2 border-[#9366e8] text-xs font-extrabold"
          >
            Find Restrooms Nearby
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {items.map((b) => (
            <BookmarkRow
              key={b.id}
              snapshot={b}
              onRemoved={() => void reload()}
            />
          ))}
        </ul>
      )}
    </div>
  )
}

function BookmarkRow({
  snapshot,
  onRemoved,
}: {
  snapshot: BookmarkSnapshot
  onRemoved: () => void
}) {
  const qs = new URLSearchParams({
    lat: String(snapshot.latitude),
    lng: String(snapshot.longitude),
  })
  const detailHref = `/restrooms/${snapshot.id}?${qs.toString()}`
  const mapsHref = getGoogleMapsDirectionsUrl(
    snapshot.latitude,
    snapshot.longitude
  )

  const handleRemove = () => {
    void (async () => {
      removeBookmark(snapshot.id)
      const supabase = createSupabaseBrowserClient()
      if (supabase) {
        try {
          const uid = await ensureAnonUserId(supabase)
          if (uid) {
            await removeCloudBookmarkByRefugeId(supabase, snapshot.id)
          }
        } catch {
          /* ignore */
        }
      }
      onRemoved()
    })()
  }

  return (
    <li className="editorial-card p-5 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <Link
            href={detailHref}
            className="font-editorial text-xl font-medium text-foreground hover:underline"
          >
            {snapshot.name}
          </Link>
          <p className="mt-1 flex items-start gap-1.5 text-sm text-foreground font-medium">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#4c1d95] dark:text-[#d9c8fa]" />
            <span>
              {snapshot.street}, {snapshot.city}, {snapshot.state}
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={handleRemove}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-border text-foreground hover:border-red-400 hover:bg-red-50 hover:text-red-700 transition cursor-pointer"
          aria-label={`Remove ${snapshot.name} from saved`}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      <div className="flex flex-wrap gap-2.5">
        <a
          href={mapsHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#d9c8fa] text-[#120d1d] border-2 border-[#9366e8] text-xs font-extrabold"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Google Maps
        </a>
        <Link
          href={detailHref}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 border-border bg-background text-xs font-extrabold text-foreground hover:bg-secondary"
        >
          View Details
        </Link>
      </div>
    </li>
  )
}
