"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Bookmark, ExternalLink, MapPin, RefreshCw, Accessibility } from "lucide-react"
import { isBookmarked, toggleBookmark } from "@/lib/bookmarks"
import { readLastSearchCenter } from "@/lib/last-search-center"
import {
  fetchRestroomById,
  fetchRestroomsByLocation,
  getGoogleMapsDirectionsUrl,
} from "@/lib/refuge-api"
import { createClient as createSupabaseBrowserClient } from "@/lib/supabase/browser"
import { isCloudBookmarked, toggleCloudBookmark } from "@/lib/bookmarks-remote"
import { ensureAnonUserId } from "@/lib/supabase/anon"
import type { Restroom } from "@/types"

type RestroomDetailClientProps = {
  restroomId: number
  queryLat: number | null
  queryLng: number | null
}

export function RestroomDetailClient({
  restroomId,
  queryLat,
  queryLng,
}: RestroomDetailClientProps) {
  const [restroom, setRestroom] = useState<Restroom | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [bookmarked, setBookmarked] = useState(false)
  const [bookmarkBusy, setBookmarkBusy] = useState(false)
  const [retryKey, setRetryKey] = useState(0)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior })
  }, [restroomId])

  useEffect(() => {
    const r = restroom
    if (!r) return undefined

    const refugeId = r.id
    let cancelled = false

    const supabase = createSupabaseBrowserClient()
    if (!supabase) {
      setBookmarked(isBookmarked(refugeId))
      return undefined
    }

    void (async () => {
      try {
        const uid = await ensureAnonUserId(supabase)
        if (!uid) {
          if (!cancelled) setBookmarked(isBookmarked(refugeId))
          return
        }
        const bookmarkedStatus = await isCloudBookmarked(supabase, refugeId)
        if (!cancelled) setBookmarked(bookmarkedStatus || isBookmarked(refugeId))
      } catch {
        if (!cancelled) setBookmarked(isBookmarked(refugeId))
      }
    })()

    return () => {
      cancelled = true
    }
  }, [restroom])

  useEffect(() => {
    let cancelled = false

    function saveRecentRestroom(match: Restroom) {
      if (typeof window === "undefined") return
      try {
        const raw = localStorage.getItem("remissio_recent_restrooms")
        let recentList = raw ? JSON.parse(raw) : []
        recentList = recentList.filter((item: Restroom) => item.id !== match.id)
        recentList.unshift(match)
        if (recentList.length > 10) {
          recentList.pop()
        }
        localStorage.setItem(
          "remissio_recent_restrooms",
          JSON.stringify(recentList)
        )

        const rawDict = localStorage.getItem("remissio_recent_restroom_details")
        const dict = rawDict ? JSON.parse(rawDict) : {}
        dict[match.id] = match
        localStorage.setItem(
          "remissio_recent_restroom_details",
          JSON.stringify(dict)
        )
      } catch (err) {
        console.error("Failed to save recent restroom", err)
      }
    }

    async function load() {
      setLoading(true)
      setError(null)

      if (typeof window !== "undefined") {
        try {
          const rawDict = localStorage.getItem("remissio_recent_restroom_details")
          if (rawDict) {
            const dict = JSON.parse(rawDict)
            if (dict[restroomId]) {
              setRestroom(dict[restroomId])
              setLoading(false)
              return
            }
          }
        } catch {
          /* ignore */
        }
      }

      try {
        const directMatch = await fetchRestroomById(restroomId)
        if (directMatch && !cancelled) {
          setRestroom(directMatch)
          saveRecentRestroom(directMatch)
          setLoading(false)
          return
        }
      } catch {
        // Fall back to location search below
      }

      let lat = queryLat
      let lng = queryLng

      if (lat === null || lng === null) {
        const center = readLastSearchCenter()
        if (center) {
          lat = center.lat
          lng = center.lng
        }
      }

      if (lat !== null && lng !== null) {
        try {
          const list = await fetchRestroomsByLocation(lat, lng)
          if (cancelled) return
          const match = list.find((r) => r.id === restroomId) ?? null
          if (match) {
            setRestroom(match)
            saveRecentRestroom(match)
            setLoading(false)
            return
          }
        } catch {
          // Handled below
        }
      }

      if (!cancelled) {
        setError(
          "Unable to load restroom details right now. Please check your connection and try again."
        )
        setRestroom(null)
        setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [restroomId, queryLat, queryLng, retryKey])

  const mapsUrl = restroom
    ? getGoogleMapsDirectionsUrl(restroom.latitude, restroom.longitude)
    : "#"

  const onToggleSave = async () => {
    if (!restroom) return
    setBookmarkBusy(true)
    try {
      // Always sync local bookmark snapshot as well so offline/anon works seamlessly
      const localState = toggleBookmark(restroom)
      setBookmarked(localState)

      const supabase = createSupabaseBrowserClient()
      if (supabase) {
        const userId = await ensureAnonUserId(supabase)
        if (userId) {
          const cloudState = await toggleCloudBookmark(supabase, userId, restroom)
          setBookmarked(cloudState)
        }
      }
    } catch {
      // Local bookmark already updated
    } finally {
      setBookmarkBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/restrooms"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 border-border bg-card text-xs font-extrabold text-foreground hover:bg-[#d9c8fa] hover:text-[#120d1d] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Restroom Finder
        </Link>
        <Link
          href="/bookmarks"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#d9c8fa] text-[#120d1d] border-2 border-[#9366e8] text-xs font-extrabold"
        >
          <Bookmark className="h-3.5 w-3.5" />
          Saved Restrooms
        </Link>
      </div>

      {loading && (
        <div className="editorial-card p-6 animate-pulse space-y-3">
          <div className="h-6 w-2/3 rounded bg-secondary" />
          <div className="h-4 w-full rounded bg-secondary" />
        </div>
      )}

      {!loading && error && (
        <div className="editorial-card border-2 border-red-400 bg-red-50 dark:bg-red-950/40 p-5 text-sm text-red-950 dark:text-red-200 font-semibold space-y-3">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => setRetryKey((k) => k + 1)}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-red-400 bg-white dark:bg-card px-3 py-1.5 text-xs font-extrabold text-red-900 dark:text-red-200 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Try Again</span>
          </button>
        </div>
      )}

      {!loading && restroom && (
        <article className="editorial-card p-6 space-y-5">
          <div>
            <h1 className="font-editorial text-2xl sm:text-3xl text-foreground">
              {restroom.name}
            </h1>
            <p className="mt-2 flex items-start gap-2 text-sm text-foreground font-medium">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#4c1d95] dark:text-[#d9c8fa]" />
              <span>
                {restroom.street}, {restroom.city}, {restroom.state}
              </span>
            </p>
            {typeof restroom.distance === "number" && restroom.distance > 0 && (
              <p className="mt-1.5 text-xs font-extrabold text-foreground">
                About {restroom.distance.toFixed(1)} miles away
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold ${
                restroom.accessible
                  ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-950 dark:text-emerald-200"
                  : "bg-secondary text-foreground"
              }`}
            >
              <Accessibility className="h-3.5 w-3.5" />
              {restroom.accessible ? "Wheelchair Accessible" : "Accessibility Unknown"}
            </span>
            {restroom.unisex && (
              <span className="px-3 py-1 rounded-full bg-[#d9c8fa] text-[#120d1d] text-xs font-extrabold">
                Unisex / Single-Stall
              </span>
            )}
          </div>

          {restroom.directions && (
            <div className="rounded-xl bg-secondary p-4 border border-border">
              <p className="text-xs font-extrabold uppercase tracking-wider text-foreground">
                Directions Inside
              </p>
              <p className="mt-1 text-sm text-foreground font-medium">{restroom.directions}</p>
            </div>
          )}

          <div className="rounded-xl border border-border bg-secondary/50 p-4 space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-wider text-foreground">
              Community Notes &amp; Votes
            </p>
            <p className="text-xs font-bold text-foreground">
              {restroom.upvote + restroom.downvote > 0
                ? `${restroom.upvote} helpful · ${restroom.downvote} not helpful (${Math.round(
                    (restroom.upvote / (restroom.upvote + restroom.downvote)) * 100
                  )}% positive)`
                : "No votes yet for this restroom."}
            </p>
            <p className="text-sm text-foreground font-medium leading-relaxed whitespace-pre-wrap">
              {restroom.comment || "No written community note on this listing yet."}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#d9c8fa] text-[#120d1d] border-2 border-[#9366e8] text-xs sm:text-sm font-extrabold hover:bg-[#cbb4f7] transition-colors"
            >
              <ExternalLink className="h-4 w-4" />
              Get Directions in Google Maps
            </a>
            <button
              type="button"
              disabled={bookmarkBusy}
              onClick={() => void onToggleSave()}
              className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
                bookmarked
                  ? "bg-[#120d1d] text-[#d9c8fa] border-[#120d1d] dark:bg-[#d9c8fa] dark:text-[#120d1d] dark:border-[#d9c8fa]"
                  : "bg-background text-foreground border-border dark:border-[#3d315b] hover:bg-secondary dark:hover:bg-[#251e38]"
              }`}
            >
              <Bookmark className="h-4 w-4" />
              {bookmarkBusy ? "Saving…" : bookmarked ? "Saved to Bookmarks" : "Save Restroom"}
            </button>
          </div>
        </article>
      )}
    </div>
  )
}
