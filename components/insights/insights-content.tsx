"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Lightbulb, TrendingUp, AlertTriangle } from "lucide-react"

interface Symptom {
  id: string
  log_date: string
  pain_level: number
  fatigue_level: number
  bowel_movements: number
  blood_present: boolean
  notes: string | null
}

interface DietLog {
  id: string
  log_date: string
  meal_type: string
  food_items: string
  diet_phase: string
  reaction: string | null
}

interface Insight {
  type: "pattern" | "trigger" | "recommendation"
  title: string
  description: string
  severity: "info" | "warning" | "success"
}

export default function InsightsContent() {
  const [symptoms, setSymptoms] = useState<Symptom[]>([])
  const [dietLogs, setDietLogs] = useState<DietLog[]>([])
  const [insights, setInsights] = useState<Insight[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createBrowserClient()

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      const [symptomsRes, dietRes] = await Promise.all([
        supabase
          .from("symptom_logs")
          .select("*")
          .gte("log_date", thirtyDaysAgo.toISOString())
          .order("log_date", { ascending: false }),
        supabase
          .from("diet_logs")
          .select("*")
          .gte("log_date", thirtyDaysAgo.toISOString())
          .order("log_date", { ascending: false }),
      ])

      if (symptomsRes.data) setSymptoms(symptomsRes.data)
      if (dietRes.data) setDietLogs(dietRes.data)

      analyzeData(symptomsRes.data || [], dietRes.data || [])
    } finally {
      setLoading(false)
    }
  }

  function analyzeData(symptomData: Symptom[], dietData: DietLog[]) {
    const newInsights: Insight[] = []

    if (symptomData.length >= 3) {
      const recentPain = symptomData.slice(0, 3).map((s) => s.pain_level)
      const avgRecentPain = recentPain.reduce((a, b) => a + b, 0) / recentPain.length

      if (avgRecentPain > 6) {
        newInsights.push({
          type: "pattern",
          title: "High Pain Levels Detected",
          description: `Your pain levels have averaged ${avgRecentPain.toFixed(1)}/10 over the last 3 logs. Consider contacting your healthcare provider and reviewing your diet phase.`,
          severity: "warning",
        })
      }
    }

    const recentBlood = symptomData.slice(0, 7).filter((s) => s.blood_present).length
    if (recentBlood >= 3) {
      newInsights.push({
        type: "trigger",
        title: "Blood Present in Multiple Recent Logs",
        description: `Blood has been present in ${recentBlood} of your last 7 symptom logs. This may indicate active inflammation. Please consult your doctor.`,
        severity: "warning",
      })
    }

    const whiteDietLogs = dietData.filter((d) => d.diet_phase === "white")
    const yellowDietLogs = dietData.filter((d) => d.diet_phase === "yellow")
    const greenDietLogs = dietData.filter((d) => d.diet_phase === "green")

    if (whiteDietLogs.length > yellowDietLogs.length + greenDietLogs.length) {
      newInsights.push({
        type: "pattern",
        title: "Predominantly White Diet Phase",
        description:
          "You've been primarily on the White Diet phase, indicating active symptoms. Focus on bland, easy-to-digest foods and track your reactions carefully.",
        severity: "info",
      })
    } else if (greenDietLogs.length > dietData.length * 0.7) {
      newInsights.push({
        type: "pattern",
        title: "Stable Remission Pattern",
        description:
          "You've been consistently in the Green Diet phase! This suggests good disease control. Continue monitoring for any changes.",
        severity: "success",
      })
    }

    const negativeReactions = dietData.filter(
      (d) =>
        d.reaction?.toLowerCase().includes("pain") ||
        d.reaction?.toLowerCase().includes("discomfort") ||
        d.reaction?.toLowerCase().includes("bloating"),
    )

    if (negativeReactions.length > 0) {
      const foodTriggers = new Map<string, number>()
      negativeReactions.forEach((log) => {
        const foods = log.food_items
          .toLowerCase()
          .split(",")
          .map((f) => f.trim())
        foods.forEach((food) => {
          foodTriggers.set(food, (foodTriggers.get(food) || 0) + 1)
        })
      })

      const topTriggers = Array.from(foodTriggers.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([food]) => food)

      if (topTriggers.length > 0) {
        newInsights.push({
          type: "trigger",
          title: "Potential Trigger Foods Identified",
          description: `These foods appear frequently with negative reactions: ${topTriggers.join(", ")}. Consider avoiding them and discussing with your doctor.`,
          severity: "warning",
        })
      }
    }

    if (symptomData.length >= 5) {
      const avgFatigue = symptomData.slice(0, 5).reduce((sum, s) => sum + s.fatigue_level, 0) / 5
      if (avgFatigue > 7) {
        newInsights.push({
          type: "recommendation",
          title: "High Fatigue Levels",
          description: `Your fatigue has averaged ${avgFatigue.toFixed(1)}/10 recently. Ensure you're getting adequate rest, staying hydrated, and discussing with your doctor about possible nutrient deficiencies.`,
          severity: "info",
        })
      }
    }

    const recentBM = symptomData.slice(0, 7)
    if (recentBM.length >= 5) {
      const avgBM = recentBM.reduce((sum, s) => sum + s.bowel_movements, 0) / recentBM.length
      if (avgBM > 6) {
        newInsights.push({
          type: "pattern",
          title: "Frequent Bowel Movements",
          description: `You're averaging ${avgBM.toFixed(1)} bowel movements per day. This may indicate increased inflammation. Consider moving to a more restrictive diet phase.`,
          severity: "warning",
        })
      }
    }

    if (symptomData.length === 0 || dietData.length === 0) {
      newInsights.push({
        type: "recommendation",
        title: "Start Logging Symptoms & Meals",
        description:
          "Begin logging your symptoms and diet regularly to help identify patterns and triggers. Consistent tracking is key to understanding your IBD.",
        severity: "info",
      })
    }

    if (symptomData.length > 0 && dietData.length > 0 && newInsights.length === 0) {
      newInsights.push({
        type: "recommendation",
        title: "Keep Up the Good Work!",
        description:
          "Your tracking looks good with no major concerns detected. Continue monitoring your symptoms and maintaining your current diet approach.",
        severity: "success",
      })
    }

    setInsights(newInsights)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-purple-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Analyzing your data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white">
      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <div className="text-center mb-12">
          <Lightbulb className="h-16 w-16 text-purple-600 mx-auto mb-4" />
          <h1 className="text-4xl font-bold mb-4 text-gray-900">Symptom & Trigger Insights</h1>
          <p className="text-lg text-gray-700 max-w-2xl mx-auto">
            On-device pattern checks across your symptom logs and meals to spot possible triggers.
          </p>
        </div>

        <Card className="mb-8 bg-purple-50 border-purple-200">
          <CardContent className="py-8">
            <p className="text-center text-gray-600 font-medium">Advertisement Space</p>
            <p className="text-center text-sm text-gray-500 mt-2">
              Supporting IBD research through the Crohn's & Colitis Foundation
            </p>
          </CardContent>
        </Card>

        <div className="mb-8">
          <Card className="border-purple-100">
            <CardHeader>
              <CardTitle className="text-gray-900 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-purple-600" />
                Data Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <p className="text-3xl font-bold text-purple-600">{symptoms.length}</p>
                  <p className="text-sm text-gray-600">Symptom Logs (30 days)</p>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <p className="text-3xl font-bold text-purple-600">{dietLogs.length}</p>
                  <p className="text-sm text-gray-600">Diet Logs (30 days)</p>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <p className="text-3xl font-bold text-purple-600">{insights.length}</p>
                  <p className="text-sm text-gray-600">Insights Generated</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          {insights.map((insight, idx) => (
            <Alert
              key={idx}
              className={
                insight.severity === "warning"
                  ? "border-orange-300 bg-orange-50"
                  : insight.severity === "success"
                    ? "border-green-300 bg-green-50"
                    : "border-blue-300 bg-blue-50"
              }
            >
              <div className="flex items-start gap-3">
                {insight.type === "trigger" && <AlertTriangle className="h-5 w-5 text-orange-600 mt-0.5" />}
                {insight.type === "pattern" && <TrendingUp className="h-5 w-5 text-blue-600 mt-0.5" />}
                {insight.type === "recommendation" && <Lightbulb className="h-5 w-5 text-purple-600 mt-0.5" />}
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-1">{insight.title}</h3>
                  <AlertDescription className="text-gray-700">{insight.description}</AlertDescription>
                </div>
              </div>
            </Alert>
          ))}
        </div>

        <div className="mt-8 flex justify-center">
          <Button onClick={loadData} className="bg-purple-600 hover:bg-purple-700">
            Refresh Analysis
          </Button>
        </div>

        <div className="mt-8 p-6 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-gray-800 leading-relaxed">
            <strong className="text-gray-900">Important:</strong> These insights are based on pattern analysis of your
            logged data and are NOT medical advice. Always consult your healthcare provider before making changes to
            your treatment or diet plan.
          </p>
        </div>
      </div>
    </div>
  )
}
