"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface LabResult {
  test_date: string
  crp_level: number | null
  fecal_calprotectin: number | null
  hemoglobin: number | null
  esr: number | null
  albumin: number | null
  white_blood_cell_count: number | null
}

export function LabResultsChart({ userId }: { userId: string }) {
  const [results, setResults] = useState<LabResult[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedMarker, setSelectedMarker] = useState("crp_level")
  const supabase = createClient()

  useEffect(() => {
    fetchResults()
  }, [userId])

  const fetchResults = async () => {
    setIsLoading(true)
    const { data, error } = await supabase
      .from("lab_results")
      .select("*")
      .eq("user_id", userId)
      .order("test_date", { ascending: true })

    if (!error && data) {
      setResults(data)
    }
    setIsLoading(false)
  }

  const markerConfig = {
    crp_level: { name: "CRP (mg/L)", color: "#ef4444", normalMax: 3 },
    fecal_calprotectin: { name: "Fecal Calprotectin (µg/g)", color: "#f59e0b", normalMax: 50 },
    hemoglobin: { name: "Hemoglobin (g/dL)", color: "#10b981", normalMax: null },
    esr: { name: "ESR (mm/hr)", color: "#3b82f6", normalMax: 20 },
    albumin: { name: "Albumin (g/dL)", color: "#8b5cf6", normalMax: null },
    white_blood_cell_count: { name: "WBC (×10³/µL)", color: "#ec4899", normalMax: 11 },
  }

  const chartData = results
    .filter((r) => r[selectedMarker as keyof LabResult] !== null)
    .map((r) => ({
      date: new Date(r.test_date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      value: r[selectedMarker as keyof LabResult],
    }))

  const config = markerConfig[selectedMarker as keyof typeof markerConfig]

  if (isLoading) {
    return (
      <Card className="border-purple-200 w-full max-w-2xl mx-auto">
        <CardContent className="py-8">
          <p className="text-center text-gray-500">Loading chart data...</p>
        </CardContent>
      </Card>
    )
  }

  if (results.length === 0) {
    return (
      <Card className="border-purple-200 w-full max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="text-purple-900">Lab Results Trends</CardTitle>
          <CardDescription>Add lab results to see trends over time</CardDescription>
        </CardHeader>
        <CardContent className="py-8">
          <p className="text-center text-gray-500">No data available for charting</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-purple-200 w-full max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <CardTitle className="text-purple-900">Lab Results Trends</CardTitle>
            <CardDescription>Visualize how your markers change over time</CardDescription>
          </div>
          <Select value={selectedMarker} onValueChange={setSelectedMarker}>
            <SelectTrigger className="w-full md:w-64 border-purple-200">
              <SelectValue placeholder="Select marker" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="crp_level">CRP Level</SelectItem>
              <SelectItem value="fecal_calprotectin">Fecal Calprotectin</SelectItem>
              <SelectItem value="hemoglobin">Hemoglobin</SelectItem>
              <SelectItem value="esr">ESR</SelectItem>
              <SelectItem value="albumin">Albumin</SelectItem>
              <SelectItem value="white_blood_cell_count">WBC Count</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {chartData.length > 0 ? (
          <>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" stroke="#6b7280" style={{ fontSize: "12px" }} />
                <YAxis stroke="#6b7280" style={{ fontSize: "12px" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#fff",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke={config.color}
                  strokeWidth={3}
                  dot={{ fill: config.color, r: 6 }}
                  activeDot={{ r: 8, strokeWidth: 0 }}
                  isAnimationActive={true}
                  animationDuration={1200}
                  name={config.name}
                />
                {config.normalMax && (
                  <Line
                    type="monotone"
                    dataKey={() => config.normalMax}
                    stroke="#22c55e"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    dot={false}
                    isAnimationActive={true}
                    animationDuration={1200}
                    name="Normal Range"
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
            {config.normalMax && (
              <p className="text-sm text-gray-600 mt-4 text-center">
                Normal range: Below {config.normalMax} (shown as green dashed line)
              </p>
            )}
          </>
        ) : (
          <p className="text-center text-gray-500 py-8">No data available for {config.name}</p>
        )}
      </CardContent>
    </Card>
  )
}
