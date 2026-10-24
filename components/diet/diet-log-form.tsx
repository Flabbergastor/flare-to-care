"use client"

import type React from "react"

import { useState } from "react"
import { createDietLog } from "@/lib/actions"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

export function DietLogForm({ userId }: { userId: string }) {
  const [mealType, setMealType] = useState("breakfast")
  const [foodItems, setFoodItems] = useState("")
  const [dietColor, setDietColor] = useState("green")
  const [reaction, setReaction] = useState("")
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
      const result = await createDietLog({
        meal_type: mealType,
        food_items: foodItems,
        diet_color: dietColor,
        reaction: reaction || null,
        notes: notes || null,
      })

      if (result.error) throw new Error(result.error)

      setSuccess(true)
      setFoodItems("")
      setReaction("")
      setNotes("")

      router.refresh()
      setTimeout(() => setSuccess(false), 3000)
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Failed to save diet log")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="border-purple-200 w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="text-purple-900">Log Your Meal</CardTitle>
        <CardDescription>Track what you eat and how your body responds</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-3">
            <Label>Meal Type</Label>
            <RadioGroup value={mealType} onValueChange={setMealType} className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="breakfast" id="breakfast" />
                <Label htmlFor="breakfast" className="cursor-pointer">
                  Breakfast
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="lunch" id="lunch" />
                <Label htmlFor="lunch" className="cursor-pointer">
                  Lunch
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="dinner" id="dinner" />
                <Label htmlFor="dinner" className="cursor-pointer">
                  Dinner
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="snack" id="snack" />
                <Label htmlFor="snack" className="cursor-pointer">
                  Snack
                </Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label htmlFor="foodItems">What did you eat? *</Label>
            <Textarea
              id="foodItems"
              required
              placeholder="List the foods and beverages you consumed..."
              value={foodItems}
              onChange={(e) => setFoodItems(e.target.value)}
              className="border-purple-200 min-h-24"
            />
          </div>

          <div className="space-y-3">
            <Label>Diet Phase</Label>
            <RadioGroup value={dietColor} onValueChange={setDietColor} className="space-y-3">
              <div className="flex items-center space-x-2 p-3 border-2 border-green-300 bg-green-50 rounded-lg">
                <RadioGroupItem value="green" id="green" />
                <Label htmlFor="green" className="cursor-pointer flex-1">
                  <span className="font-semibold text-green-900">Green Diet</span>
                  <p className="text-xs text-green-700">In remission - more dietary freedom</p>
                </Label>
              </div>
              <div className="flex items-center space-x-2 p-3 border-2 border-yellow-300 bg-yellow-50 rounded-lg">
                <RadioGroupItem value="yellow" id="yellow" />
                <Label htmlFor="yellow" className="cursor-pointer flex-1">
                  <span className="font-semibold text-yellow-900">Yellow Diet</span>
                  <p className="text-xs text-yellow-700">Recovery phase - rice, grains, gentle foods</p>
                </Label>
              </div>
              <div className="flex items-center space-x-2.5 p-3 border-2 border-neutral-300 bg-white rounded-lg shadow-xs dark:bg-zinc-900 dark:border-zinc-700">
                <RadioGroupItem value="white" id="white" className="border-neutral-400 text-neutral-900 dark:text-zinc-100 focus-visible:ring-neutral-400" />
                <div className="h-4 w-4 rounded-full bg-white border-2 border-neutral-400 shrink-0 shadow-2xs" />
                <Label htmlFor="white" className="cursor-pointer flex-1">
                  <span className="font-semibold text-neutral-900 dark:text-zinc-100">White Diet</span>
                  <p className="text-xs text-neutral-600 dark:text-zinc-400">Active flare - bland, non-spiced foods</p>
                </Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reaction">How did your body react?</Label>
            <Input
              id="reaction"
              placeholder="e.g., No issues, Slight discomfort, Pain after 2 hours"
              value={reaction}
              onChange={(e) => setReaction(e.target.value)}
              className="border-purple-200"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes</Label>
            <Textarea
              id="notes"
              placeholder="Any triggers, observations, or context..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="border-purple-200"
            />
          </div>

          {error && <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{error}</div>}

          {success && (
            <div className="text-sm text-green-600 bg-green-50 p-3 rounded-md">Meal logged successfully!</div>
          )}

          <Button type="submit" className="w-full bg-purple-600 hover:bg-purple-700" disabled={isLoading}>
            {isLoading ? "Saving..." : "Log Meal"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
