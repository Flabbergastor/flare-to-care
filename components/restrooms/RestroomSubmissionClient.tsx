"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, LocateFixed, CheckCircle2 } from "lucide-react"
import { createClient as createSupabaseBrowserClient } from "@/lib/supabase/browser"
import { ensureAnonUserId } from "@/lib/supabase/anon"
import { SUBMISSION_COUNTRIES } from "@/lib/submission-countries"
import { Button } from "@/components/ui/button"

type SubmissionRow = {
  id: string
  name: string
  street: string
  city: string
  state: string
  country: string
  created_at: string
}

const LOCAL_SUBMISSIONS_KEY = "remissio_local_restroom_submissions"

export function RestroomSubmissionClient() {
  const [form, setForm] = useState({
    name: "",
    street: "",
    city: "",
    state: "",
    country: "United States",
    accessible: false,
    unisex: false,
    changingTable: false,
    directions: "",
    comment: "",
    latitude: "",
    longitude: "",
    middleName: "", // Honeypot field
  })

  const [busy, setBusy] = useState(false)
  const [locBusy, setLocBusy] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [subs, setSubs] = useState<SubmissionRow[]>([])
  const [previewMode, setPreviewMode] = useState(false)

  const loadSubs = useCallback(async () => {
    let localItems: SubmissionRow[] = []
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem(LOCAL_SUBMISSIONS_KEY)
        if (raw) localItems = JSON.parse(raw)
      } catch {
        /* ignore */
      }
    }

    const supabase = createSupabaseBrowserClient()
    if (!supabase) {
      setSubs(localItems)
      return
    }

    try {
      const { data } = await supabase
        .from("restroom_submissions")
        .select("id,name,street,city,state,country,created_at")
        .order("created_at", { ascending: false })
        .limit(20)
      const cloudItems = (data ?? []) as SubmissionRow[]
      const merged = [...cloudItems]
      for (const loc of localItems) {
        if (!merged.some((c) => c.id === loc.id)) {
          merged.push(loc)
        }
      }
      setSubs(merged)
    } catch {
      setSubs(localItems)
    }
  }, [])

  useEffect(() => {
    void loadSubs()
  }, [loadSubs])

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation isn't available in this browser.")
      return
    }
    setLocBusy(true)
    setError(null)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6))
        const lng = Number(pos.coords.longitude.toFixed(6))
        setForm((f) => ({
          ...f,
          latitude: String(lat),
          longitude: String(lng),
        }))
        try {
          const res = await fetch(`/api/reverse-geocode?lat=${lat}&lng=${lng}`)
          if (res.ok) {
            const data = (await res.json()) as {
              street: string | null
              city: string | null
              state: string | null
              country: string | null
            }
            setForm((f) => ({
              ...f,
              street: data.street ?? f.street,
              city: data.city ?? f.city,
              state: data.state ?? f.state,
              country: data.country ?? f.country,
            }))
          }
        } catch {
          // keep coords
        } finally {
          setLocBusy(false)
        }
      },
      () => {
        setLocBusy(false)
        setError("Could not read GPS. Please fill out the address fields below.")
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    )
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (form.middleName.trim() !== "") {
      setNotice("Thanks — restroom saved!")
      return
    }

    setBusy(true)
    setNotice(null)
    setError(null)

    try {
      const latParsed = form.latitude.trim() !== "" ? Number(form.latitude.trim()) : null
      const lngParsed = form.longitude.trim() !== "" ? Number(form.longitude.trim()) : null

      // Save to local backup list immediately
      const newLocalRow: SubmissionRow = {
        id: crypto.randomUUID(),
        name: form.name.trim(),
        street: form.street.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        country: form.country.trim(),
        created_at: new Date().toISOString(),
      }
      if (typeof window !== "undefined") {
        const raw = localStorage.getItem(LOCAL_SUBMISSIONS_KEY)
        const existing: SubmissionRow[] = raw ? JSON.parse(raw) : []
        localStorage.setItem(LOCAL_SUBMISSIONS_KEY, JSON.stringify([newLocalRow, ...existing].slice(0, 20)))
      }

      // Also insert into Supabase restroom_submissions if configured & anonymous auth is enabled
      const supabase = createSupabaseBrowserClient()
      if (supabase) {
        const userId = await ensureAnonUserId(supabase)
        if (userId) {
          const payload = {
            user_id: userId,
            name: form.name.trim(),
            street: form.street.trim(),
            city: form.city.trim(),
            state: form.state.trim(),
            country: form.country.trim(),
            latitude: latParsed !== null && Number.isFinite(latParsed) ? latParsed : null,
            longitude: lngParsed !== null && Number.isFinite(lngParsed) ? lngParsed : null,
            accessible: form.accessible,
            unisex: form.unisex,
            changing_table: form.changingTable,
            directions: form.directions.trim().length > 0 ? form.directions.trim() : null,
            comment: form.comment.trim().length > 0 ? form.comment.trim() : null,
          }
          await supabase.from("restroom_submissions").insert(payload)
        }
      }

      setForm({
        name: "",
        street: "",
        city: "",
        state: "",
        country: "United States",
        accessible: false,
        unisex: false,
        changingTable: false,
        directions: "",
        comment: "",
        latitude: "",
        longitude: "",
        middleName: "",
      })
      setPreviewMode(false)
      setNotice("Thanks — restroom saved to our community database!")
      void loadSubs()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save restroom.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/restrooms"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 border-border bg-card text-xs font-extrabold text-foreground hover:bg-[#d9c8fa] hover:text-[#120d1d] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Restroom Finder
        </Link>
      </div>

      <div className="editorial-card p-6 space-y-3">
        <h2 className="font-editorial text-xl text-foreground">Auto-Fill with GPS</h2>
        <p className="text-xs sm:text-sm text-foreground font-medium">
          Standing near the restroom? Tap below to fill the address automatically.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            onClick={useMyLocation}
            disabled={locBusy}
            className="font-extrabold rounded-xl"
          >
            <LocateFixed className="h-4 w-4 mr-2" />
            {locBusy ? "Reading GPS…" : "Use My GPS Location"}
          </Button>
          {form.latitude && form.longitude && (
            <span className="text-xs font-extrabold text-foreground">
              GPS: {form.latitude}, {form.longitude}
            </span>
          )}
        </div>
      </div>

      <form onSubmit={(e) => void onSubmit(e)} className="editorial-card p-6 space-y-5">
        <h2 className="font-editorial text-2xl text-foreground border-b border-border pb-3">
          Restroom Details
        </h2>

        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block space-y-1 sm:col-span-2">
            <span className="text-xs font-extrabold text-foreground">Place Name *</span>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Public Library First Floor"
              className="w-full rounded-xl border-2 border-border bg-background px-3 py-2.5 text-sm font-medium text-foreground outline-none focus:border-[#9366e8]"
            />
          </label>

          <label className="block space-y-1 sm:col-span-2">
            <span className="text-xs font-extrabold text-foreground">Street Address *</span>
            <input
              required
              value={form.street}
              onChange={(e) => setForm({ ...form, street: e.target.value })}
              placeholder="e.g. 4155 Drew Rd"
              className="w-full rounded-xl border-2 border-border bg-background px-3 py-2.5 text-sm font-medium text-foreground outline-none focus:border-[#9366e8]"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-extrabold text-foreground">City *</span>
            <input
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="Cumming"
              className="w-full rounded-xl border-2 border-border bg-background px-3 py-2.5 text-sm font-medium text-foreground outline-none focus:border-[#9366e8]"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-extrabold text-foreground">State / Province *</span>
            <input
              required
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              placeholder="GA"
              className="w-full rounded-xl border-2 border-border bg-background px-3 py-2.5 text-sm font-medium text-foreground outline-none focus:border-[#9366e8]"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-extrabold text-foreground">Country *</span>
            <select
              required
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              className="w-full rounded-xl border-2 border-border bg-background px-3 py-2.5 text-sm font-medium text-foreground outline-none focus:border-[#9366e8]"
            >
              {SUBMISSION_COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-extrabold text-foreground">Wheelchair Accessible</span>
            <select
              value={String(form.accessible)}
              onChange={(e) => setForm({ ...form, accessible: e.target.value === "true" })}
              className="w-full rounded-xl border-2 border-border bg-background px-3 py-2.5 text-sm font-medium text-foreground outline-none focus:border-[#9366e8]"
            >
              <option value="false">Not confirmed</option>
              <option value="true">Yes, Wheelchair Accessible</option>
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-extrabold text-foreground">Restroom Type</span>
            <select
              value={String(form.unisex)}
              onChange={(e) => setForm({ ...form, unisex: e.target.value === "true" })}
              className="w-full rounded-xl border-2 border-border bg-background px-3 py-2.5 text-sm font-medium text-foreground outline-none focus:border-[#9366e8]"
            >
              <option value="false">Standard Multi-Stall</option>
              <option value="true">Unisex / Single-Stall Safe</option>
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-extrabold text-foreground">Changing Table</span>
            <select
              value={String(form.changingTable)}
              onChange={(e) => setForm({ ...form, changingTable: e.target.value === "true" })}
              className="w-full rounded-xl border-2 border-border bg-background px-3 py-2.5 text-sm font-medium text-foreground outline-none focus:border-[#9366e8]"
            >
              <option value="false">No changing table</option>
              <option value="true">Has changing table</option>
            </select>
          </label>

          <label className="block space-y-1 sm:col-span-2">
            <span className="text-xs font-extrabold text-foreground">Directions Inside Building</span>
            <textarea
              value={form.directions}
              onChange={(e) => setForm({ ...form, directions: e.target.value })}
              rows={2}
              className="w-full rounded-xl border-2 border-border bg-background px-3 py-2 text-sm font-medium text-foreground outline-none focus:border-[#9366e8]"
              placeholder="e.g. Back hallway near customer service, no code needed."
            />
          </label>

          <label className="block space-y-1 sm:col-span-2">
            <span className="text-xs font-extrabold text-foreground">Community Note</span>
            <textarea
              value={form.comment}
              onChange={(e) => setForm({ ...form, comment: e.target.value })}
              rows={2}
              className="w-full rounded-xl border-2 border-border bg-background px-3 py-2 text-sm font-medium text-foreground outline-none focus:border-[#9366e8]"
              placeholder="e.g. Clean single stall, no purchase required."
            />
          </label>
        </div>

        {/* Honeypot */}
        <div className="hidden" aria-hidden="true">
          <input
            type="text"
            name="middle_name"
            value={form.middleName}
            onChange={(e) => setForm({ ...form, middleName: e.target.value })}
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button type="submit" disabled={busy} className="font-extrabold rounded-xl">
            {busy ? "Saving…" : "Save Restroom"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setPreviewMode((v) => !v)}
            className="font-extrabold rounded-xl border-2"
          >
            {previewMode ? "Hide Preview" : "Preview Card"}
          </Button>
        </div>

        <p className="text-xs font-medium text-muted-foreground dark:text-zinc-300">
          Note: Restroom details submitted here are added to the shared public community database.
        </p>

        {notice && (
          <div className="rounded-xl border-2 border-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-4 py-3 text-sm font-extrabold text-emerald-950 dark:text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {notice}
          </div>
        )}
        {error && (
          <p className="rounded-xl border-2 border-red-400 bg-red-50 dark:bg-red-950/50 px-4 py-3 text-sm font-extrabold text-red-950 dark:text-red-200">
            {error}
          </p>
        )}
      </form>

      {previewMode && (
        <div className="editorial-card p-5 space-y-2">
          <p className="text-xs font-extrabold uppercase tracking-wider text-foreground">Live Preview</p>
          <h3 className="font-editorial text-xl text-foreground">
            {form.name || "Restroom Name"}
          </h3>
          <p className="text-sm text-foreground font-medium">
            {form.street || "Street"}, {form.city || "City"}, {form.state || "State"} · {form.country}
          </p>
        </div>
      )}

      {subs.length > 0 && (
        <div className="editorial-card p-6 space-y-4">
          <h3 className="font-editorial text-xl text-foreground">Recent Restroom Submissions</h3>
          <ul className="grid gap-3 sm:grid-cols-2">
            {subs.map((row) => (
              <li
                key={row.id}
                className="rounded-xl border border-border bg-secondary p-4 text-sm text-foreground space-y-1"
              >
                <p className="font-extrabold text-foreground">{row.name}</p>
                <p className="text-xs font-medium text-foreground">
                  {row.street}, {row.city}, {row.state} · {row.country}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
