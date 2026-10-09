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
    frequency: "",
    infusion_schedule_days: "",
    last_infusion_date: "",
    notes: "",
  })
  const router = useRouter()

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
        frequency: "",
        infusion_schedule_days: "",
        last_infusion_date: "",
        notes: "",
      })
      loadMedications()
      router.refresh()
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to remove this medication?")) return

    const result = await deactivateMedication({ id })
    if (!result.error) {
      loadMedications()
      router.refresh()
    }
  }

  return (
    <div className="space-y-6 w-full max-w-2xl mx-auto">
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
                <div className="space-y-2">
                  <Label htmlFor="frequency">Frequency</Label>
                  <Input
                    id="frequency"
                    value={formData.frequency}
                    onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                    placeholder="e.g., Every 8 weeks"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="infusion_schedule_days">Schedule (days between infusions)</Label>
                  <Input
                    id="infusion_schedule_days"
                    type="number"
                    value={formData.infusion_schedule_days}
                    onChange={(e) => setFormData({ ...formData, infusion_schedule_days: e.target.value })}
                    placeholder="e.g., 56 for 8 weeks"
                  />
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
