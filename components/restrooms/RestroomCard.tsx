"use client"

import Link from "next/link"
import {
  Accessibility,
  ArrowRight,
  ChevronDown,
  DoorClosed,
  Map as MapIcon,
  MapPin,
  Navigation,
  ThumbsUp,
} from "lucide-react"
import { useState } from "react"
import { getGoogleMapsDirectionsUrl } from "@/lib/refuge-api"
import type { Restroom } from "@/types"

type RestroomCardProps = {
  restroom: Restroom
  rank?: number
  isClosest?: boolean
  isSelected?: boolean
  onSelect?: (restroom: Restroom) => void
  originLat?: number
  originLng?: number
}

/** Rough walking time at ~3 mph. */
function walkingMinutes(miles: number): string {
  const minutes = Math.max(1, Math.round((miles / 3) * 60))
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60)
    const rest = minutes % 60
    return rest ? `${hours} hr ${rest} min walk` : `${hours} hr walk`
  }
  return `${minutes} min walk`
}

export function RestroomCard({
  restroom,
  rank,
  isClosest = false,
  isSelected = false,
  onSelect,
  originLat,
  originLng,
}: RestroomCardProps) {
  const [showNotes, setShowNotes] = useState(false)
  const mapsUrl = getGoogleMapsDirectionsUrl(restroom.latitude, restroom.longitude)

  const qs = new URLSearchParams()
  if (originLat !== undefined && originLng !== undefined) {
    qs.set("lat", String(originLat))
    qs.set("lng", String(originLng))
  }
  const detailUrl = `/restrooms/${restroom.id}${qs.toString() ? `?${qs.toString()}` : ""}`

  const totalVotes = restroom.upvote + restroom.downvote
  const positivePct = totalVotes > 0 ? Math.round((restroom.upvote / totalVotes) * 100) : null

  return (
    <article
      className={`editorial-card overflow-hidden transition-all ${
        isSelected ? "ring-2 ring-[#9366e8] dark:ring-[#d9c8fa] ring-offset-2 ring-offset-background" : ""
      }`}
    >
      {isClosest && (
        <div className="flex items-center gap-1.5 bg-[#120d1d] dark:bg-[#d9c8fa] px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-white dark:text-[#120d1d]">
          <Navigation className="h-3 w-3" />
          Closest to you
        </div>
      )}

      <div className="flex gap-4 p-4 sm:p-5">
        {/* Rank column */}
        {rank !== undefined && (
          <div className="hidden sm:flex flex-col items-center pt-0.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#d9c8fa] text-sm font-extrabold text-[#120d1d] border-2 border-[#a882f0]">
              {rank}
            </span>
          </div>
        )}

        <div className="min-w-0 flex-1 space-y-3">
          {/* Title + distance */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <Link
                href={detailUrl}
                className="font-editorial text-lg sm:text-xl font-medium text-foreground dark:text-white hover:underline underline-offset-4 line-clamp-2"
              >
                {rank !== undefined && <span className="sm:hidden mr-1.5 text-[#4c1d95] dark:text-[#d9c8fa] font-bold">{rank}.</span>}
                {restroom.name}
              </Link>
              <p className="mt-1 flex items-start gap-1.5 text-xs sm:text-sm text-foreground/80 dark:text-zinc-200 font-medium">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4c1d95] dark:text-[#d9c8fa]" />
                <span className="line-clamp-1">
                  {restroom.street}, {restroom.city}, {restroom.state}
                </span>
              </p>
            </div>

            <div className="shrink-0 text-right">
              <p className="font-editorial text-2xl leading-none text-foreground dark:text-white">
                {restroom.distance.toFixed(1)}
                <span className="ml-0.5 text-xs font-sans font-extrabold text-foreground/75 dark:text-zinc-300">mi</span>
              </p>
              <p className="mt-1 text-[11px] font-bold text-foreground/80 dark:text-zinc-200 whitespace-nowrap">
                {walkingMinutes(restroom.distance)}
              </p>
            </div>
          </div>

          {/* Feature tags */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold border ${
                restroom.accessible
                  ? "bg-emerald-50 dark:bg-emerald-950/70 text-emerald-950 dark:text-emerald-100 border-emerald-300 dark:border-emerald-700"
                  : "bg-secondary dark:bg-[#251e38] text-foreground/85 dark:text-zinc-200 border-border dark:border-[#3d315b]"
              }`}
            >
              <Accessibility className="h-3 w-3" />
              {restroom.accessible ? "Accessible" : "Accessibility unknown"}
            </span>
            {restroom.unisex && (
              <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold bg-[#efe7fd] dark:bg-[#31274a] text-[#120d1d] dark:text-white border border-[#cbb5f6] dark:border-[#523d7c]">
                <DoorClosed className="h-3 w-3" />
                Single-stall / Unisex
              </span>
            )}
            {positivePct !== null && (
              <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold bg-secondary dark:bg-[#251e38] text-foreground dark:text-white border border-border dark:border-[#3d315b]">
                <ThumbsUp className="h-3 w-3 text-[#4c1d95] dark:text-[#d9c8fa]" />
                {positivePct}% helpful
                <span className="font-semibold text-foreground/75 dark:text-zinc-300">({totalVotes})</span>
              </span>
            )}
          </div>

          {restroom.directions && (
            <p className="rounded-xl bg-secondary/80 dark:bg-[#251e38] border border-border dark:border-[#3d315b] px-3 py-2 text-xs sm:text-sm text-foreground dark:text-white font-medium leading-relaxed">
              <span className="font-extrabold text-[#120d1d] dark:text-[#d9c8fa]">Inside: </span>
              {restroom.directions}
            </p>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#d9c8fa] text-[#120d1d] border-2 border-[#9366e8] text-xs font-extrabold hover:bg-[#cbb4f7] shadow-[0_2px_0_0_#9366e8]"
            >
              <Navigation className="h-3.5 w-3.5" />
              Directions
            </a>
            <Link
              href={detailUrl}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 border-border dark:border-[#3d315b] bg-background dark:bg-[#181326] text-foreground dark:text-white text-xs font-extrabold hover:bg-secondary dark:hover:bg-[#251e38]"
            >
              Details &amp; Save
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            {onSelect && (
              <button
                type="button"
                onClick={() => onSelect(restroom)}
                aria-pressed={isSelected}
                className={`hidden lg:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
                  isSelected
                    ? "bg-[#120d1d] text-white dark:bg-[#d9c8fa] dark:text-[#120d1d] border-2 border-[#120d1d] dark:border-[#d9c8fa]"
                    : "text-foreground dark:text-white border-2 border-transparent hover:bg-secondary dark:hover:bg-[#251e38]"
                }`}
              >
                <MapIcon className="h-3.5 w-3.5" />
                {isSelected ? "On map" : "Show on map"}
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowNotes((current) => !current)}
              aria-expanded={showNotes}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-extrabold text-foreground dark:text-white hover:bg-secondary dark:hover:bg-[#251e38] cursor-pointer"
            >
              Notes
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showNotes ? "rotate-180" : ""}`} />
            </button>
          </div>

          {showNotes && (
            <div className="rounded-xl border border-border dark:border-[#3d315b] bg-secondary/80 dark:bg-[#251e38] p-3.5 space-y-2">
              {positivePct !== null ? (
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-extrabold text-foreground dark:text-white">
                    <span>{restroom.upvote} helpful</span>
                    <span>{restroom.downvote} not helpful</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-border dark:bg-[#3d315b] overflow-hidden">
                    <div className="h-full rounded-full bg-[#9366e8] dark:bg-[#d9c8fa]" style={{ width: `${positivePct}%` }} />
                  </div>
                </div>
              ) : (
                <p className="text-[11px] font-extrabold text-foreground/80 dark:text-zinc-200">No ratings yet.</p>
              )}
              <p className="text-xs sm:text-sm text-foreground dark:text-zinc-100 font-medium leading-relaxed">
                {restroom.comment || "No community note for this location yet."}
              </p>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
