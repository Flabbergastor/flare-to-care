"use client"

import { useEffect, useState, useCallback } from "react"
import { fetchSymptomLogs, deleteSymptomLog } from "@/lib/actions"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Trash2, Calendar } from "lucide-react"
import { useRouter } from "next/navigation"

interface SymptomLog {
  id: string
  log_date: string
  pain_level: number
  fatigue_level: number
  bowel_movements: number
  blood_present: boolean
  notes: string | null
}

export function SymptomHistory({ userId }: { userId: string }) {
  const [logs, setLogs] = useState<SymptomLog[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  const loadLogs = useCallback(async () => {
    setIsLoading(true)
    const result = await fetchSymptomLogs()
    if (result.data) {
      setLogs(result.data)
    }
    setIsLoading(false)
  }, [])

  useEffect(() => {
    loadLogs()
  }, [loadLogs])

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this log?")) return

    const result = await deleteSymptomLog({ id })
    if (!result.error) {
      setLogs(logs.filter((log) => log.id !== id))
      router.refresh()
    }
  }

  if (isLoading) {
    return (
      <Card className="border-purple-200 w-full max-w-2xl mx-auto">
        <CardContent className="py-8">
          <p className="text-center text-gray-500">Loading symptom history...</p>
        </CardContent>
      </Card>
    )
  }

  if (logs.length === 0) {
    return (
      <Card className="border-purple-200 w-full max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="text-purple-900">Symptom History</CardTitle>
          <CardDescription>Your past symptom logs will appear here</CardDescription>
        </CardHeader>
        <CardContent className="py-8">
          <div className="text-center text-gray-500">
            <Calendar className="h-12 w-12 mx-auto mb-3 text-gray-400" />
            <p>No symptom logs yet</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-purple-200 w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="text-purple-900">Symptom History</CardTitle>
        <CardDescription>Your last 30 symptom entries</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {logs.map((log) => (
            <div
              key={log.id}
              className="flex items-start justify-between p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="h-4 w-4 text-purple-600" />
                  <p className="text-sm font-semibold text-gray-900">
                    {new Date(log.log_date).toLocaleDateString("en-US", {
                      weekday: "short",
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs text-gray-600 mb-2">
                  <div>
                    <span className="font-medium">Pain:</span> {log.pain_level}/10
                  </div>
                  <div>
                    <span className="font-medium">Fatigue:</span> {log.fatigue_level}/10
                  </div>
                  <div>
                    <span className="font-medium">BM:</span> {log.bowel_movements}
                  </div>
                  <div>
                    <span className="font-medium">Blood:</span> {log.blood_present ? "Yes" : "No"}
                  </div>
                </div>
                {log.notes && <p className="text-sm text-gray-700 mt-2 italic">"{log.notes}"</p>}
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
