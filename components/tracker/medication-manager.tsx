"use client"

import type React from "react"

import { useEffect, useState, useCallback } from "react"
import { createMedication, fetchMedications, deactivateMedication } from "@/lib/actions"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Calendar, Trash2 } from "lucide-react"
import { useRouter } from "next/navigation"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

interface Medication {
  id: string
  medication_name: string
  dosage: string | null
  frequency: string | null
  infusion_schedule_days: number | null
  last_infusion_date: string | null
  next_infusion_date: string | null
  is_active: boolean
  notes: string | null
}

export function MedicationManager({ userId }: { userId: string }) {
  const [medications, setMedications] = useState<Medication[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isOpen, setIsOpen] = useState(false)
  const [formData, setFormData] = useState({
    medication_name: "",
    dosage: "",
    frequency: "Every 8 weeks",
    infusion_schedule_days: "56",
    last_infusion_date: "",
    notes: "",
  })
  const [intervalCount, setIntervalCount] = useState("8")
  const [intervalUnit, setIntervalUnit] = useState<"weeks" | "days">("weeks")
  const router = useRouter()

  const handleIntervalChange = (count: string, unit: "weeks" | "days") => {
    setIntervalCount(count)
    setIntervalUnit(unit)
    if (!count) {
      setFormData((prev) => ({
        ...prev,
        frequency: "",
        infusion_schedule_days: "",
      }))
      return
    }
    const num = Number.parseInt(count, 10)
    if (isNaN(num) || num <= 0) return

    const days = unit === "weeks" ? num * 7 : num
    const freqLabel = `Every ${num} ${unit === "weeks" ? (num === 1 ? "week" : "weeks") : (num === 1 ? "day" : "days")}`
    setFormData((prev) => ({
      ...prev,
      frequency: freqLabel,
      infusion_schedule_days: days.toString(),
    }))
  }

  const loadMedications = useCallback(async () => {
    setIsLoading(true)
    const result = await fetchMedications()
    if (result.data) {
      setMedications(result.data)
    }
    setIsLoading(false)
  }, [])

  useEffect(() => {
    loadMedications()
  }, [loadMedications])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const result = await createMedication({
      medication_name: formData.medication_name,
      dosage: formData.dosage || null,
      frequency: formData.frequency || null,
      infusion_schedule_days: formData.infusion_schedule_days
        ? Number.parseInt(formData.infusion_schedule_days)
        : null,
      last_infusion_date: formData.last_infusion_date || null,
      notes: formData.notes || null,
    })

    if (!result.error) {
      setIsOpen(false)
      setFormData({
        medication_name: "",
        dosage: "",
        frequency: "Every 8 weeks",
        infusion_schedule_days: "56",
        last_infusion_date: "",
        notes: "",
      })
      setIntervalCount("8")
      setIntervalUnit("weeks")
      loadMedications()
      router.refresh()
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to remove this medication?")) return

    setMedications((prev) => prev.filter((m) => m.id !== id))
    const result = await deactivateMedication({ id })
    if (result.error) {
      loadMedications()
    } else {
      router.refresh()
    }
  }

  return (
    <div className="space-y-6 w-full">
      <Card className="border-purple-200 w-full">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-purple-900">Your Medications</CardTitle>
            <CardDescription>Track infusions and medication schedules</CardDescription>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="bg-purple-600 hover:bg-purple-700">
                <Plus className="h-4 w-4 mr-2" />
                Add Medication
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Add New Medication</DialogTitle>
                <DialogDescription>Enter your medication details and infusion schedule</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="medication_name">Medication Name *</Label>
                  <Input
                    id="medication_name"
                    required
                    value={formData.medication_name}
                    onChange={(e) => setFormData({ ...formData, medication_name: e.target.value })}
                    placeholder="e.g., Remicade"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dosage">Dosage</Label>
                  <Input
                    id="dosage"
                    value={formData.dosage}
                    onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
                    placeholder="e.g., 5mg/kg"
                  />
                </div>
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="frequency_interval">Infusion Schedule &amp; Frequency</Label>
                    {intervalCount && (
                      <span className="text-xs font-bold text-purple-800 dark:text-purple-300">
                        {intervalUnit === "weeks"
                          ? `${Number(intervalCount) * 7} days between doses`
                          : `${intervalCount} days`}
                      </span>
                    )}
                  </div>

                  {/* Preset quick buttons */}
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { label: "Every 8 weeks", count: "8", unit: "weeks" as const },
                      { label: "Every 6 weeks", count: "6", unit: "weeks" as const },
                      { label: "Every 4 weeks", count: "4", unit: "weeks" as const },
                      { label: "Every 2 weeks", count: "2", unit: "weeks" as const },
                    ].map((preset) => {
                      const isActive = intervalCount === preset.count && intervalUnit === preset.unit
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => handleIntervalChange(preset.count, preset.unit)}
                          className={`text-xs px-2.5 py-1 rounded-full border transition-all font-semibold ${
                            isActive
                              ? "bg-purple-700 text-white border-purple-700 shadow-xs"
                              : "bg-background text-foreground border-border hover:bg-secondary"
                          }`}
                        >
                          {preset.label}
                        </button>
                      )
                    })}
                  </div>

                  {/* Single Unified Interval Input */}
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-sm font-medium text-foreground shrink-0">Every</span>
                    <Input
                      id="frequency_interval"
                      type="number"
                      min="1"
                      max="365"
                      value={intervalCount}
                      onChange={(e) => handleIntervalChange(e.target.value, intervalUnit)}
                      placeholder="8"
                      className="w-20 text-center font-bold"
                    />
                    <select
                      value={intervalUnit}
                      onChange={(e) => handleIntervalChange(intervalCount, e.target.value as "weeks" | "days")}
                      className="h-9 px-3 rounded-md border border-input bg-background text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      aria-label="Schedule interval unit"
                    >
                      <option value="weeks">Weeks</option>
                      <option value="days">Days</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last_infusion_date">Last Infusion Date</Label>
                  <Input
                    id="last_infusion_date"
                    type="date"
                    value={formData.last_infusion_date}
                    onChange={(e) => setFormData({ ...formData, last_infusion_date: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Any additional information..."
                  />
                </div>
                <Button type="submit" className="w-full bg-purple-600 hover:bg-purple-700">
                  Add Medication
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-center text-gray-500 py-8">Loading medications...</p>
          ) : medications.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="h-12 w-12 mx-auto mb-3 text-gray-400" />
              <p>No medications added yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {medications.map((med) => (
                <div key={med.id} className="flex items-start justify-between p-4 bg-purple-50 rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{med.medication_name}</h4>
                    {med.dosage && <p className="text-sm text-gray-600">Dosage: {med.dosage}</p>}
                    {med.frequency && <p className="text-sm text-gray-600">Frequency: {med.frequency}</p>}
                    {med.next_infusion_date && (
                      <div className="flex items-center gap-2 mt-2 text-sm">
                        <Calendar className="h-4 w-4 text-purple-600" />
                        <span className="font-medium text-purple-700">
                          Next: {new Date(med.next_infusion_date).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                    {med.notes && <p className="text-sm text-gray-500 mt-2 italic">{med.notes}</p>}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(med.id)}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
