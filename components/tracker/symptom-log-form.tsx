"use client"

import type React from "react"

import { useState } from "react"
import { createSymptomLog } from "@/lib/actions"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Slider } from "@/components/ui/slider"
import { Checkbox } from "@/components/ui/checkbox"

export function SymptomLogForm({ userId }: { userId: string }) {
  const [painLevel, setPainLevel] = useState([5])
  const [fatigueLevel, setFatigueLevel] = useState([5])
  const [bowelMovements, setBowelMovements] = useState(0)
  const [bloodPresent, setBloodPresent] = useState(false)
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
      const result = await createSymptomLog({
        pain_level: painLevel[0],
        fatigue_level: fatigueLevel[0],
        bowel_movements: bowelMovements,
        blood_present: bloodPresent,
        notes: notes || null,
      })

      if (result.error) throw new Error(result.error)

      setSuccess(true)
      setPainLevel([5])
      setFatigueLevel([5])
      setBowelMovements(0)
      setBloodPresent(false)
      setNotes("")

      router.refresh()
      setTimeout(() => setSuccess(false), 3000)
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Failed to save symptom log")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="border-purple-200 max-w-2xl mx-auto w-full">
      <CardHeader>
        <CardTitle className="text-purple-900">Log Today's Symptoms</CardTitle>
        <CardDescription>Track how you're feeling to identify patterns</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label>Pain Level: {painLevel[0]}/10</Label>
            <Slider value={painLevel} onValueChange={setPainLevel} max={10} step={1} className="py-4" />
            <div className="flex justify-between text-xs text-gray-500">
              <span>No Pain</span>
              <span>Severe Pain</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Fatigue Level: {fatigueLevel[0]}/10</Label>
            <Slider value={fatigueLevel} onValueChange={setFatigueLevel} max={10} step={1} className="py-4" />
            <div className="flex justify-between text-xs text-gray-500">
              <span>Energetic</span>
              <span>Exhausted</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="bowelMovements">Bowel Movements Today</Label>
            <Input
              id="bowelMovements"
              type="number"
              min="0"
              value={bowelMovements}
              onChange={(e) => setBowelMovements(Number.parseInt(e.target.value) || 0)}
              className="border-purple-200"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="bloodPresent"
              checked={bloodPresent}
              onCheckedChange={(checked) => setBloodPresent(checked as boolean)}
            />
            <Label htmlFor="bloodPresent" className="cursor-pointer">
              Blood present in stool
            </Label>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes (Optional)</Label>
            <Textarea
              id="notes"
              placeholder="Any additional observations or triggers..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="border-purple-200 min-h-24"
            />
          </div>

          {error && <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{error}</div>}

          {success && (
            <div className="text-sm text-green-600 bg-green-50 p-3 rounded-md">Symptom log saved successfully!</div>
          )}

          <Button type="submit" className="w-full bg-purple-600 hover:bg-purple-700" disabled={isLoading}>
            {isLoading ? "Saving..." : "Save Symptom Log"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
