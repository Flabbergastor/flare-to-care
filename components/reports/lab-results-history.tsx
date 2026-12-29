"use client"

import { useEffect, useState, useCallback } from "react"
import { fetchLabResults, deleteLabResult } from "@/lib/actions"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Trash2, Calendar, TrendingUp, TrendingDown, Minus } from "lucide-react"
import { useRouter } from "next/navigation"

interface LabResult {
  id: string
  test_date: string
  crp_level: number | null
  fecal_calprotectin: number | null
  hemoglobin: number | null
  esr: number | null
  albumin: number | null
  white_blood_cell_count: number | null
  notes: string | null
}

export function LabResultsHistory({ userId }: { userId: string }) {
  const [results, setResults] = useState<LabResult[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  const loadResults = useCallback(async () => {
    setIsLoading(true)
    const result = await fetchLabResults()
    if (result.data) {
      setResults(result.data)
    }
    setIsLoading(false)
  }, [])

  useEffect(() => {
    loadResults()
  }, [loadResults])

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this lab result?")) return

    setResults((prev) => prev.filter((r) => r.id !== id))
    const result = await deleteLabResult({ id })
    if (result.error) {
      loadResults()
    } else {
      router.refresh()
    }
  }

  const getTrendIcon = (current: number | null, previous: number | null, higherIsBad = true) => {
    if (!current || !previous) return <Minus className="h-4 w-4 text-gray-400" />

    if (current > previous) {
      return higherIsBad ? (
        <TrendingUp className="h-4 w-4 text-red-500" />
      ) : (
        <TrendingUp className="h-4 w-4 text-green-500" />
      )
    } else if (current < previous) {
      return higherIsBad ? (
        <TrendingDown className="h-4 w-4 text-green-500" />
      ) : (
        <TrendingDown className="h-4 w-4 text-red-500" />
      )
    }
    return <Minus className="h-4 w-4 text-gray-400" />
  }

  const getStatusBadge = (value: number | null, normalMax: number) => {
    if (!value) return null
    if (value <= normalMax) {
      return <Badge className="bg-emerald-700 text-white">Normal</Badge>
    } else if (value <= normalMax * 1.5) {
      return (
        <Badge className="bg-amber-100 text-amber-900 border border-amber-400 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-700">
          Elevated
        </Badge>
      )
    } else {
      return <Badge className="bg-red-700 text-white">High</Badge>
    }
  }

  if (isLoading) {
    return (
      <Card className="border-purple-200 w-full">
        <CardContent className="py-8">
          <p className="text-center text-gray-500">Loading lab results...</p>
        </CardContent>
      </Card>
    )
  }

  if (results.length === 0) {
    return (
      <Card className="border-purple-200 w-full">
        <CardHeader>
          <CardTitle className="text-purple-900">Lab Results History</CardTitle>
          <CardDescription>Your past lab results will appear here</CardDescription>
        </CardHeader>
        <CardContent className="py-8">
          <div className="text-center text-gray-500">
            <Calendar className="h-12 w-12 mx-auto mb-3 text-gray-400" />
            <p>No lab results yet</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-purple-200 w-full">
      <CardHeader>
        <CardTitle className="text-purple-900">Lab Results History</CardTitle>
        <CardDescription>Track your inflammatory markers over time</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {results.map((result, index) => {
            const previousResult = index < results.length - 1 ? results[index + 1] : null

            return (
              <div key={result.id} className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-purple-600" />
                    <span className="font-semibold text-gray-900">
                      {new Date(result.test_date).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(result.id)}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {result.crp_level !== null && (
                    <div className="p-3 bg-white rounded border border-purple-100">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-gray-600">CRP (mg/L)</span>
                        {getTrendIcon(result.crp_level, previousResult?.crp_level || null)}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold text-gray-900">{result.crp_level}</span>
                        {getStatusBadge(result.crp_level, 3)}
                      </div>
                    </div>
                  )}

                  {result.fecal_calprotectin !== null && (
                    <div className="p-3 bg-white rounded border border-purple-100">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-gray-600">Calprotectin (ug/g)</span>
                        {getTrendIcon(result.fecal_calprotectin, previousResult?.fecal_calprotectin || null)}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold text-gray-900">{result.fecal_calprotectin}</span>
                        {getStatusBadge(result.fecal_calprotectin, 50)}
                      </div>
                    </div>
                  )}

                  {result.hemoglobin !== null && (
                    <div className="p-3 bg-white rounded border border-purple-100">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-gray-600">Hemoglobin (g/dL)</span>
                        {getTrendIcon(result.hemoglobin, previousResult?.hemoglobin || null, false)}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold text-gray-900">{result.hemoglobin}</span>
                      </div>
                    </div>
                  )}

                  {result.esr !== null && (
                    <div className="p-3 bg-white rounded border border-purple-100">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-gray-600">ESR (mm/hr)</span>
                        {getTrendIcon(result.esr, previousResult?.esr || null)}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold text-gray-900">{result.esr}</span>
                        {getStatusBadge(result.esr, 20)}
                      </div>
                    </div>
                  )}

                  {result.albumin !== null && (
                    <div className="p-3 bg-white rounded border border-purple-100">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-gray-600">Albumin (g/dL)</span>
                        {getTrendIcon(result.albumin, previousResult?.albumin || null, false)}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold text-gray-900">{result.albumin}</span>
                      </div>
                    </div>
                  )}

                  {result.white_blood_cell_count !== null && (
                    <div className="p-3 bg-white rounded border border-purple-100">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-gray-600">WBC (x10^3/uL)</span>
                        {getTrendIcon(
                          result.white_blood_cell_count,
                          previousResult?.white_blood_cell_count || null,
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold text-gray-900">{result.white_blood_cell_count}</span>
                      </div>
                    </div>
                  )}
                </div>

                {result.notes && (
                  <div className="mt-3 p-2 bg-white rounded text-sm text-gray-700 italic border border-purple-100">
                    {result.notes}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
