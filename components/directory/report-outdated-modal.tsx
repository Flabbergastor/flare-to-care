"use client"

import { useState } from "react"
import { Flag, CheckCircle2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { submitProviderOutdatedReport } from "@/lib/directory-storage"
import type { OutdatedReportReason, ProviderWithDistance } from "@/types/directory"

interface ReportOutdatedModalProps {
  provider: ProviderWithDistance | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onReported: (providerId: string) => void
}

const REPORT_REASONS: { value: OutdatedReportReason; label: string }[] = [
  { value: "wrong-phone", label: "Wrong or disconnected phone number" },
  { value: "wrong-address", label: "Moved or incorrect street address" },
  { value: "closed", label: "No longer practicing / clinic closed" },
  { value: "wrong-specialty", label: "Wrong specialty or credentials" },
  { value: "other", label: "Other outdated detail" },
]

export function ReportOutdatedModal({
  provider,
  open,
  onOpenChange,
  onReported,
}: ReportOutdatedModalProps) {
  const [reason, setReason] = useState<OutdatedReportReason>("wrong-phone")
  const [correctedInfo, setCorrectedInfo] = useState("")
  const [notes, setNotes] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  if (!provider) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await submitProviderOutdatedReport({
        providerId: provider.id,
        providerName: provider.name,
        npi: provider.npi,
        reason,
        correctedInfo,
        notes,
      })
      onReported(provider.id)
      setSubmitted(true)
    } finally {
      setSubmitting(false)
    }
  }

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      setSubmitted(false)
      setReason("wrong-phone")
      setCorrectedInfo("")
      setNotes("")
    }
    onOpenChange(nextOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-editorial text-2xl">
            Report Outdated Info
          </DialogTitle>
          <DialogDescription>
            Help keep listings accurate for{" "}
            <strong className="text-foreground">{provider.name}</strong>
            {provider.npi ? ` (NPI #${provider.npi})` : ""}.
          </DialogDescription>
        </DialogHeader>

        {submitted ? (
          <div className="py-5 text-center space-y-3">
            <div className="mx-auto h-11 w-11 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-[#15803d] dark:text-emerald-300 flex items-center justify-center">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-base text-foreground">
              Thanks for Flagging This Listing
            </h3>
            <p className="text-xs text-muted-foreground">
              We recorded your update note locally and flagged this listing so others know to double-check before visiting.
            </p>
            <Button
              type="button"
              onClick={() => handleClose(false)}
              className="rounded-xl font-extrabold text-xs"
            >
              Back to Directory
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs font-bold">What seems outdated?</Label>
              <div className="space-y-1.5">
                {REPORT_REASONS.map((item) => (
                  <label
                    key={item.value}
                    className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                      reason === item.value
                        ? "bg-[#d9c8fa]/40 border-[#9366e8] text-foreground"
                        : "bg-card border-border text-foreground hover:bg-secondary/60"
                    }`}
                  >
                    <input
                      type="radio"
                      name="outdated-reason"
                      value={item.value}
                      checked={reason === item.value}
                      onChange={() => setReason(item.value)}
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="rep-corrected" className="text-xs font-bold">
                Updated Phone / Address (optional)
              </Label>
              <Input
                id="rep-corrected"
                value={correctedInfo}
                onChange={(e) => setCorrectedInfo(e.target.value)}
                placeholder="e.g., New phone (770) 555-0199 or new suite"
                className="text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="rep-notes" className="text-xs font-bold">
                Additional Notes (optional)
              </Label>
              <Textarea
                id="rep-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any helpful context for other patients..."
                className="text-xs sm:text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleClose(false)}
                className="rounded-xl font-bold text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="rounded-xl font-extrabold text-xs"
              >
                <Flag className="h-3.5 w-3.5 mr-1.5" />
                {submitting ? "Submitting..." : "Submit Report"}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
