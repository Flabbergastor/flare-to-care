"use client"

import { useEffect, useState, useCallback } from "react"
import { fetchDietLogs, deleteDietLog } from "@/lib/actions"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Trash2, Utensils } from "lucide-react"
import { useRouter } from "next/navigation"

interface DietLog {
  id: string
  log_date: string
  meal_type: string
  food_items: string
  diet_color: string
  reaction: string | null
  notes: string | null
}

export function DietHistory({ userId }: { userId: string }) {
  const [logs, setLogs] = useState<DietLog[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  const loadLogs = useCallback(async () => {
    setIsLoading(true)
    const result = await fetchDietLogs()
    if (result.data) {
      setLogs(result.data)
    }
    setIsLoading(false)
  }, [])

  useEffect(() => {
    loadLogs()
  }, [loadLogs])

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this meal log?")) return

    const result = await deleteDietLog({ id })
    if (!result.error) {
      setLogs(logs.filter((log) => log.id !== id))
      router.refresh()
    }
  }

  const getColorBadge = (color: string) => {
    const colorMap = {
      green: "bg-green-500 text-white hover:bg-green-600",
      yellow: "bg-yellow-500 text-white hover:bg-yellow-600",
      white: "bg-gray-400 text-white hover:bg-gray-500",
    }
    return colorMap[color as keyof typeof colorMap] || colorMap.green
  }

  const getMealIcon = (mealType: string) => {
    return mealType.charAt(0).toUpperCase() + mealType.slice(1)
  }

  if (isLoading) {
    return (
      <Card className="border-purple-200 w-full max-w-2xl mx-auto">
        <CardContent className="py-8">
          <p className="text-center text-gray-500">Loading diet history...</p>
        </CardContent>
      </Card>
    )
  }

  if (logs.length === 0) {
    return (
      <Card className="border-purple-200 w-full max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="text-purple-900">Diet History</CardTitle>
          <CardDescription>Your meal logs will appear here</CardDescription>
        </CardHeader>
        <CardContent className="py-8">
          <div className="text-center text-gray-500">
            <Utensils className="h-12 w-12 mx-auto mb-3 text-gray-400" />
            <p>No meal logs yet</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-purple-200 w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="text-purple-900">Diet History</CardTitle>
        <CardDescription>Your last 30 meal entries</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {logs.map((log) => (
            <div
              key={log.id}
              className="flex items-start justify-between p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <Badge className={getColorBadge(log.diet_color)}>{log.diet_color.toUpperCase()}</Badge>
                  <Badge variant="outline" className="text-purple-700 border-purple-300">
                    {getMealIcon(log.meal_type)}
                  </Badge>
                  <span className="text-xs text-gray-600">
                    {new Date(log.log_date).toLocaleDateString("en-US", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <p className="text-sm font-medium text-gray-900 mb-1">{log.food_items}</p>
                {log.reaction && (
                  <p className="text-sm text-gray-600 mb-1">
                    <span className="font-medium">Reaction:</span> {log.reaction}
                  </p>
                )}
                {log.notes && <p className="text-sm text-gray-500 italic">{log.notes}</p>}
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleDelete(log.id)}
                className="text-red-500 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
