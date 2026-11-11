"use client"

import type React from "react"

import { useEffect, useState, useCallback } from "react"
import { createFoodTolerance, fetchFoodTolerances, deleteFoodTolerance } from "@/lib/actions"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Trash2 } from "lucide-react"
import { useRouter } from "next/navigation"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"

interface FoodTolerance {
  id: string
  food_name: string
  tolerance_level: string
  notes: string | null
  last_updated: string
}

export function FoodToleranceManager({ userId }: { userId: string }) {
  const [foods, setFoods] = useState<FoodTolerance[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isOpen, setIsOpen] = useState(false)
  const [formData, setFormData] = useState({
    food_name: "",
    tolerance_level: "safe",
    notes: "",
  })
  const router = useRouter()

  const loadFoods = useCallback(async () => {
    setIsLoading(true)
    const result = await fetchFoodTolerances()
    if (result.data) {
      setFoods(result.data)
    }
    setIsLoading(false)
  }, [])

  useEffect(() => {
    loadFoods()
  }, [loadFoods])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const result = await createFoodTolerance({
      food_name: formData.food_name,
      tolerance_level: formData.tolerance_level,
      notes: formData.notes || null,
    })

    if (!result.error) {
      setIsOpen(false)
      setFormData({
        food_name: "",
        tolerance_level: "safe",
        notes: "",
      })
      loadFoods()
      router.refresh()
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Remove this food from your tolerance list?")) return

    setFoods((prev) => prev.filter((f) => f.id !== id))
    const result = await deleteFoodTolerance({ id })
    if (result.error) {
      loadFoods()
    } else {
      router.refresh()
    }
  }

  const groupedFoods = {
    safe: foods.filter((f) => f.tolerance_level === "safe"),
    caution: foods.filter((f) => f.tolerance_level === "caution"),
    avoid: foods.filter((f) => f.tolerance_level === "avoid"),
  }

  return (
    <div className="space-y-6 w-full">
      <Card className="border-purple-200 w-full">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-purple-900">Food Tolerance Tracker</CardTitle>
            <CardDescription>Track which foods are safe for you</CardDescription>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="bg-purple-600 hover:bg-purple-700">
                <Plus className="h-4 w-4 mr-2" />
                Add Food
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Add Food Tolerance</DialogTitle>
                <DialogDescription>Track how your body reacts to different foods</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="food_name">Food Name *</Label>
                  <Input
                    id="food_name"
                    required
                    value={formData.food_name}
                    onChange={(e) => setFormData({ ...formData, food_name: e.target.value })}
                    placeholder="e.g., Dairy, Spicy Foods, Raw Vegetables"
                  />
                </div>
                <div className="space-y-3">
                  <Label>Tolerance Level</Label>
                  <RadioGroup
                    value={formData.tolerance_level}
                    onValueChange={(value) => setFormData({ ...formData, tolerance_level: value })}
                    className="space-y-3"
                  >
                    <div className="flex items-center space-x-2 p-3 border-2 border-green-300 bg-green-50 rounded-lg">
                      <RadioGroupItem value="safe" id="safe" />
                      <Label htmlFor="safe" className="cursor-pointer flex-1">
                        <span className="font-semibold text-green-900">Safe</span>
                        <p className="text-xs text-green-700">No issues with this food</p>
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2 p-3 border-2 border-yellow-300 bg-yellow-50 rounded-lg">
                      <RadioGroupItem value="caution" id="caution" />
                      <Label htmlFor="caution" className="cursor-pointer flex-1">
                        <span className="font-semibold text-yellow-900">Caution</span>
                        <p className="text-xs text-yellow-700">Consume in moderation</p>
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2 p-3 border-2 border-red-300 bg-red-50 rounded-lg">
                      <RadioGroupItem value="avoid" id="avoid" />
                      <Label htmlFor="avoid" className="cursor-pointer flex-1">
                        <span className="font-semibold text-red-900">Avoid</span>
                        <p className="text-xs text-red-700">Triggers symptoms</p>
                      </Label>
                    </div>
                  </RadioGroup>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="When does it cause issues? What symptoms?"
                  />
                </div>
                <Button type="submit" className="w-full bg-purple-600 hover:bg-purple-700">
                  Add Food
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-center text-gray-500 py-8">Loading food tolerances...</p>
          ) : foods.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No foods tracked yet</p>
              <p className="text-sm mt-2">Start building your food tolerance list</p>
            </div>
          ) : (
            <div className="space-y-6">
              {groupedFoods.safe.length > 0 && (
                <div>
                  <h4 className="font-semibold text-green-900 mb-3 flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-green-500" />
                    Safe Foods ({groupedFoods.safe.length})
                  </h4>
                  <div className="grid md:grid-cols-2 gap-3">
                    {groupedFoods.safe.map((food) => (
                      <div
                        key={food.id}
                        className="flex items-start justify-between p-3 bg-green-50 rounded-lg border border-green-200"
                      >
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{food.food_name}</p>
                          {food.notes && <p className="text-xs text-gray-600 mt-1">{food.notes}</p>}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(food.id)}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50 h-8 w-8"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {groupedFoods.caution.length > 0 && (
                <div>
                  <h4 className="font-semibold text-yellow-900 mb-3 flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-yellow-500" />
                    Use Caution ({groupedFoods.caution.length})
                  </h4>
                  <div className="grid md:grid-cols-2 gap-3">
                    {groupedFoods.caution.map((food) => (
                      <div
                        key={food.id}
                        className="flex items-start justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-200"
                      >
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{food.food_name}</p>
                          {food.notes && <p className="text-xs text-gray-600 mt-1">{food.notes}</p>}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(food.id)}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50 h-8 w-8"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {groupedFoods.avoid.length > 0 && (
                <div>
                  <h4 className="font-semibold text-red-900 mb-3 flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-red-500" />
                    Avoid ({groupedFoods.avoid.length})
                  </h4>
                  <div className="grid md:grid-cols-2 gap-3">
                    {groupedFoods.avoid.map((food) => (
                      <div
                        key={food.id}
                        className="flex items-start justify-between p-3 bg-red-50 rounded-lg border border-red-200"
                      >
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{food.food_name}</p>
                          {food.notes && <p className="text-xs text-gray-600 mt-1">{food.notes}</p>}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(food.id)}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50 h-8 w-8"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
