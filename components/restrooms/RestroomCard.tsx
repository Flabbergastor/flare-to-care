"use client"

import Link from "next/link"
import { Accessibility, ChevronDown, ExternalLink, MapPin, ArrowRight } from "lucide-react"
import { useState } from "react"
import { getGoogleMapsDirectionsUrl } from "@/lib/refuge-api"
import type { Restroom } from "@/types"

type RestroomCardProps = {
  restroom: Restroom
  rank?: number
  isClosest?: boolean
  originLat?: number
  originLng?: number
}

export function RestroomCard({
  restroom,
  rank,
  isClosest = false,
  originLat,
  originLng,
}: RestroomCardProps) {
  const [showReviews, setShowReviews] = useState(false)
  const mapsUrl = getGoogleMapsDirectionsUrl(
    restroom.latitude,
    restroom.longitude
  )

  const qs = new URLSearchParams()
  if (originLat !== undefined && originLng !== undefined) {
    qs.set("lat", String(originLat))
    qs.set("lng", String(originLng))
  }
  const detailUrl = `/restrooms/${restroom.id}${qs.toString() ? `?${qs.toString()}` : ""}`

  return (
    <article className="editorial-card p-5 space-y-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {rank !== undefined && (
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#d9c8fa] text-xs font-extrabold text-[#120d1d] border border-[#a882f0]">
                {rank}
              </span>
            )}
            <Link
              href={detailUrl}
              className="font-editorial text-xl font-medium text-foreground hover:underline"
            >
              {restroom.name}
            </Link>
            {isClosest && (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-950 dark:text-emerald-200 text-xs font-extrabold">
                Closest
              </span>
            )}
          </div>
          <p className="mt-1 flex items-start gap-1.5 text-sm text-foreground font-medium">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#4c1d95] dark:text-[#d9c8fa]" />
            <span>
              {restroom.street}, {restroom.city}, {restroom.state}
            </span>
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-[#d9c8fa] px-3 py-1 text-xs font-extrabold text-[#120d1d] border border-[#a882f0]">
          {restroom.distance.toFixed(1)} mi
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold ${
            restroom.accessible
              ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-950 dark:text-emerald-200"
              : "bg-secondary text-foreground"
          }`}
        >
          <Accessibility className="h-3.5 w-3.5" />
          {restroom.accessible ? "Accessible" : "Accessibility unconfirmed"}
        </span>
        {restroom.unisex && (
          <span className="px-2.5 py-1 rounded-full bg-[#d9c8fa] text-[#120d1d] text-xs font-extrabold">
            Unisex / Single-Stall
          </span>
        )}
        <span className="px-2.5 py-1 rounded-full bg-secondary text-foreground text-xs font-bold border border-border">
          {restroom.upvote} helpful · {restroom.downvote} not helpful
        </span>
      </div>

      {restroom.directions && (
        <div className="rounded-xl bg-secondary p-3 border border-border">
          <p className="text-xs font-extrabold uppercase tracking-wider text-foreground">
            Directions Inside
          </p>
          <p className="mt-0.5 text-sm text-foreground font-medium">
            {restroom.directions}
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#d9c8fa] text-[#120d1d] border-2 border-[#9366e8] text-xs font-extrabold hover:bg-[#cbb4f7] transition-colors"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Google Maps
        </a>
        <Link
          href={detailUrl}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 border-border bg-background text-foreground text-xs font-extrabold hover:bg-secondary transition-colors"
        >
          Details &amp; Save
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <button
          type="button"
          onClick={() => setShowReviews((current) => !current)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold text-foreground hover:bg-secondary transition-colors"
        >
          {showReviews ? "Hide Notes" : "Community Notes"}
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${showReviews ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {showReviews && (
        <div className="rounded-xl border border-border bg-secondary/70 p-3.5 space-y-1.5">
          <p className="text-xs font-extrabold text-foreground">
            {restroom.upvote + restroom.downvote > 0
              ? `${restroom.upvote} helpful · ${restroom.downvote} not helpful (${Math.round(
                  (restroom.upvote / (restroom.upvote + restroom.downvote)) * 100
                )}% positive)`
              : "No ratings yet."}
          </p>
          <p className="text-xs sm:text-sm text-foreground font-medium leading-relaxed">
            {restroom.comment || "No written community note for this location yet."}
          </p>
        </div>
      )}
    </article>
  )
}
