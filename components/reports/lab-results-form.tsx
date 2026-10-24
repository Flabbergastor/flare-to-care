"use client"

import type React from "react"

import { useState } from "react"
import { createLabResult } from "@/lib/actions"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Info, Sparkles } from "lucide-react"

export function LabResultsForm({ userId, onSwitchToOCR }: { userId: string; onSwitchToOCR?: () => void }) {
  const [testDate, setTestDate] = useState(new Date().toISOString().split("T")[0])
  const [crpLevel, setCrpLevel] = useState("")
  const [fecalCalprotectin, setFecalCalprotectin] = useState("")
  const [hemoglobin, setHemoglobin] = useState("")
  const [esr, setEsr] = useState("")
  const [albumin, setAlbumin] = useState("")
  const [wbcCount, setWbcCount] = useState("")
  const [notes, setNotes] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    setSuccess(false)

    try {
      const result = await createLabResult({
        test_date: testDate,
        crp_level: crpLevel ? Number.parseFloat(crpLevel) : null,
        fecal_calprotectin: fecalCalprotectin ? Number.parseFloat(fecalCalprotectin) : null,
        hemoglobin: hemoglobin ? Number.parseFloat(hemoglobin) : null,
        esr: esr ? Number.parseFloat(esr) : null,
        albumin: albumin ? Number.parseFloat(albumin) : null,
        white_blood_cell_count: wbcCount ? Number.parseFloat(wbcCount) : null,
        notes: notes || null,
      })

      if (result.error) throw new Error(result.error)

      setSuccess(true)
      setCrpLevel("")
      setFecalCalprotectin("")
      setHemoglobin("")
      setEsr("")
      setAlbumin("")
      setWbcCount("")
      setNotes("")

      router.refresh()
      setTimeout(() => setSuccess(false), 3000)
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Failed to save lab results")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="border-purple-200 w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="text-purple-900">Enter Lab Results</CardTitle>
        <CardDescription>Input your latest inflammatory markers and blood work results</CardDescription>
      </CardHeader>
      <CardContent>
        {onSwitchToOCR && (
          <div className="mb-6 p-4 rounded-xl border-2 border-purple-200 bg-purple-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-purple-900 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-purple-700" />
                Have a paper or photo of your lab results?
              </p>
              <p className="text-xs text-purple-700">
                Import CRP, Calprotectin, and blood counts instantly with private on-device scanner.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onSwitchToOCR}
              className="bg-white hover:bg-purple-100 text-purple-900 border-purple-300 font-bold text-xs shrink-0"
            >
              Scan Blood Work
            </Button>
          </div>
        )}

        <Alert className="mb-6 border-blue-300 bg-blue-50">
          <Info className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800 text-sm">
            Focus on inflammatory markers: CRP (C-Reactive Protein) and Fecal Calprotectin are key indicators for IBD
            activity. Enter values as they appear on your lab report.
          </AlertDescription>
        </Alert>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="testDate">Test Date *</Label>
            <Input
              id="testDate"
              type="date"
              required
              value={testDate}
              onChange={(e) => setTestDate(e.target.value)}
              className="border-purple-200"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="crpLevel">
                CRP Level (mg/L)
                <span className="text-xs text-gray-500 ml-2">Normal: {"<"}3</span>
              </Label>
              <Input
                id="crpLevel"
                type="number"
                step="0.01"
                placeholder="e.g., 5.2"
                value={crpLevel}
                onChange={(e) => setCrpLevel(e.target.value)}
                className="border-purple-200"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="fecalCalprotectin">
                Fecal Calprotectin (ug/g)
                <span className="text-xs text-gray-500 ml-2">Normal: {"<"}50</span>
              </Label>
              <Input
                id="fecalCalprotectin"
                type="number"
                step="0.01"
                placeholder="e.g., 120"
                value={fecalCalprotectin}
                onChange={(e) => setFecalCalprotectin(e.target.value)}
                className="border-purple-200"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="hemoglobin">
                Hemoglobin (g/dL)
                <span className="text-xs text-gray-500 ml-2">Normal: 12-17</span>
              </Label>
              <Input
                id="hemoglobin"
                type="number"
                step="0.1"
                placeholder="e.g., 13.5"
                value={hemoglobin}
                onChange={(e) => setHemoglobin(e.target.value)}
                className="border-purple-200"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="esr">
                ESR (mm/hr)
                <span className="text-xs text-gray-500 ml-2">Normal: 0-20</span>
              </Label>
              <Input
                id="esr"
                type="number"
                step="0.1"
                placeholder="e.g., 15"
                value={esr}
                onChange={(e) => setEsr(e.target.value)}
                className="border-purple-200"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="albumin">
                Albumin (g/dL)
                <span className="text-xs text-gray-500 ml-2">Normal: 3.5-5.5</span>
              </Label>
              <Input
                id="albumin"
                type="number"
                step="0.1"
                placeholder="e.g., 4.2"
                value={albumin}
                onChange={(e) => setAlbumin(e.target.value)}
                className="border-purple-200"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="wbcCount">
                WBC Count (x10^3/uL)
                <span className="text-xs text-gray-500 ml-2">Normal: 4-11</span>
              </Label>
              <Input
                id="wbcCount"
                type="number"
                step="0.1"
                placeholder="e.g., 7.5"
                value={wbcCount}
                onChange={(e) => setWbcCount(e.target.value)}
                className="border-purple-200"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes</Label>
            <Textarea
              id="notes"
              placeholder="Any observations from your doctor or additional context..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="border-purple-200 min-h-20"
            />
          </div>

          {error && <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{error}</div>}

          {success && (
            <div className="text-sm text-green-600 bg-green-50 p-3 rounded-md">Lab results saved successfully!</div>
          )}

          <Button type="submit" className="w-full bg-purple-600 hover:bg-purple-700" disabled={isLoading}>
            {isLoading ? "Saving..." : "Save Lab Results"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
