"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, X, RotateCcw, AlertCircle, Check } from "lucide-react"
import { DEFAULT_TRIGGER_BLOCKLIST } from "@/lib/fodmapDictionary"

interface TriggerBlocklistManagerProps {
  blocklist: string[]
  onUpdateBlocklist: (newList: string[]) => void
}

export function TriggerBlocklistManager({
  blocklist,
  onUpdateBlocklist,
}: TriggerBlocklistManagerProps) {
  const [newIngredient, setNewIngredient] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [confirmClearOpen, setConfirmClearOpen] = useState(false)

  const handleAdd = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    const trimmed = newIngredient.trim().toLowerCase()
    if (!trimmed) return

    if (blocklist.some((item) => item.toLowerCase() === trimmed)) {
      setError(`"${trimmed}" is already in your trigger blocklist.`)
      setSuccessMsg(null)
      setTimeout(() => setError(null), 3500)
      return
    }

    const updated = [...blocklist, trimmed]
    onUpdateBlocklist(updated)
    setNewIngredient("")
    setError(null)
    setSuccessMsg(`Added "${trimmed}" to your local trigger blocklist.`)
    setTimeout(() => setSuccessMsg(null), 3000)
  }

  const handleRemove = (wordToRemove: string) => {
    const updated = blocklist.filter((w) => w.toLowerCase() !== wordToRemove.toLowerCase())
    onUpdateBlocklist(updated)
  }

  const handleResetDefaults = () => {
    onUpdateBlocklist([...DEFAULT_TRIGGER_BLOCKLIST])
    setConfirmClearOpen(false)
    setSuccessMsg(`Restored ${DEFAULT_TRIGGER_BLOCKLIST.length} default clinical IBD triggers.`)
    setTimeout(() => setSuccessMsg(null), 3000)
  }

  const handleConfirmClearAll = () => {
    onUpdateBlocklist([])
    setConfirmClearOpen(false)
    setSuccessMsg("Cleared custom trigger blocklist.")
    setTimeout(() => setSuccessMsg(null), 3000)
  }

  return (
    <div className="editorial-card p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
        <div>
          <h3 className="font-editorial text-xl text-foreground">
            Your Watched Triggers ({blocklist.length})
          </h3>
          <p className="text-xs text-foreground font-medium mt-0.5">
            Add or remove ingredients you want flagged on food labels and recipes.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleResetDefaults}
            className="text-xs h-8 bg-background"
          >
            <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
            Reset Defaults
          </Button>
          {blocklist.length > 0 && !confirmClearOpen && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setConfirmClearOpen(true)}
              className="text-xs h-8 text-muted-foreground hover:text-red-600"
            >
              Clear All
            </Button>
          )}
        </div>
      </div>

      {/* Confirmation prompt before clearing blocklist (Video 3 #17) */}
      {confirmClearOpen && (
        <div
          role="alertdialog"
          aria-label="Confirm clearing trigger blocklist"
          className="p-3.5 rounded-lg border border-red-300 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
        >
          <span className="font-medium text-red-900 dark:text-red-200">
            Are you sure you want to remove all {blocklist.length} triggers from your blocklist?
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setConfirmClearOpen(false)}
              className="h-7 text-xs bg-card"
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              onClick={handleConfirmClearAll}
              className="h-7 text-xs"
            >
              Yes, Clear Blocklist
            </Button>
          </div>
        </div>
      )}

      {/* Add Input Form */}
      <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-2">
        <Input
          value={newIngredient}
          onChange={(e) => setNewIngredient(e.target.value)}
          placeholder="Add custom trigger compound (e.g., red 40, soy lecithin, titanium dioxide)..."
          className="text-sm bg-background"
          aria-label="New custom trigger ingredient"
        />
        <Button type="submit" className="shrink-0 font-semibold">
          <Plus className="h-4 w-4 mr-1.5" />
          Add Trigger
        </Button>
      </form>

      {error && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1.5 font-medium">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      )}

      {successMsg && (
        <p role="status" className="text-xs text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5 font-medium">
          <Check className="h-3.5 w-3.5 shrink-0" />
          {successMsg}
        </p>
      )}

      {/* Trigger Pills */}
      <div className="flex flex-wrap gap-1.5 pt-1 max-h-56 overflow-y-auto pr-1">
        {blocklist.length === 0 ? (
          <p className="text-xs text-muted-foreground italic py-2">
            No triggers currently active. Add custom compounds above or click &ldquo;Reset Defaults&rdquo;.
          </p>
        ) : (
          blocklist.map((trigger) => (
            <span
              key={trigger}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-secondary text-foreground border border-border"
            >
              <span>{trigger}</span>
              <button
                type="button"
                onClick={() => handleRemove(trigger)}
                className="rounded hover:bg-background p-0.5 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={`Remove ${trigger} from blocklist`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))
        )}
      </div>
    </div>
  )
}
