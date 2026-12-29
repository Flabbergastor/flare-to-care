"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FileText, Printer, Copy, Check, RefreshCw } from "lucide-react"

export function MedicalReportGenerator({ userId }: { userId: string }) {
  const [dateRange, setDateRange] = useState("30")
  const [reportData, setReportData] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [copiedReport, setCopiedReport] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    generateReport()

    const handleSync = () => {
      generateReport()
    }

    window.addEventListener("focus", handleSync)
    window.addEventListener("storage", handleSync)
    return () => {
      window.removeEventListener("focus", handleSync)
      window.removeEventListener("storage", handleSync)
    }
  }, [dateRange, userId])

  const generateReport = async () => {
    setIsLoading(true)

    const daysAgo = Number.parseInt(dateRange)
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - daysAgo)

    // Fetch all relevant data
    const [symptomsRes, dietRes, labRes, medsRes, profileRes] = await Promise.all([
      supabase
        .from("symptom_logs")
        .select("*")
        .eq("user_id", userId)
        .gte("log_date", startDate.toISOString())
        .order("log_date", { ascending: false }),
      supabase
        .from("diet_logs")
        .select("*")
        .eq("user_id", userId)
        .gte("log_date", startDate.toISOString())
        .order("log_date", { ascending: false }),
      supabase
        .from("lab_results")
        .select("*")
        .eq("user_id", userId)
        .gte("test_date", startDate.toISOString())
        .order("test_date", { ascending: false }),
      supabase.from("medications").select("*").eq("user_id", userId),
      supabase.from("profiles").select("*").eq("id", userId).single(),
    ])

    const activeMeds = (medsRes.data || []).filter((m: any) => m.is_active !== false)

    setReportData({
      profile: profileRes.data,
      symptoms: symptomsRes.data || [],
      diet: dietRes.data || [],
      labs: labRes.data || [],
      medications: activeMeds,
      dateRange: daysAgo,
    })

    setIsLoading(false)
  }

  const handlePrint = () => {
    window.print()
  }

  const handleCopyReport = () => {
    if (!reportData) return
    const summary = [
      `Flare to Care: Clinical Health Report (Last ${reportData.dateRange} Days)`,
      `Generated: ${new Date().toLocaleDateString()}`,
      `Symptom Logs Recorded: ${reportData.symptoms.length}`,
      `Diet Logs Recorded: ${reportData.diet.length}`,
      `Lab Results Recorded: ${reportData.labs.length}`,
      `Active Medications: ${reportData.medications.length}`,
    ].join("\n")
    navigator.clipboard.writeText(summary)
    setCopiedReport(true)
    setTimeout(() => setCopiedReport(false), 2000)
  }

  return (
    <div className="space-y-6 w-full">
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="font-editorial text-2xl text-foreground">Generate Clinical Summary Report</CardTitle>
          <CardDescription>Compile a structured report of your on-device logs for your gastroenterologist</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Report Time Period</Label>
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="border-border bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="14">Last 2 weeks</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="60">Last 60 days</SelectItem>
                <SelectItem value="90">Last 3 months</SelectItem>
                <SelectItem value="180">Last 6 months</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button onClick={generateReport} className="w-full font-semibold" disabled={isLoading}>
            <FileText className="h-4 w-4 mr-2" />
            {isLoading ? "Generating..." : "Generate Report"}
          </Button>
        </CardContent>
      </Card>

      {reportData && (
        <Card className="border-border print:border-0" id="medical-report">
          <CardHeader className="print:pb-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle className="font-editorial text-2xl text-foreground mb-1">Medical Report</CardTitle>
                <CardDescription>
                  Generated on {new Date().toLocaleDateString()} | Period: Last {reportData.dateRange} days
                </CardDescription>
              </div>
              <div className="flex items-center gap-2 print:hidden">
                <Button onClick={generateReport} variant="outline" size="sm" className="bg-background text-xs" disabled={isLoading}>
                  <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${isLoading ? "animate-spin" : ""}`} />
                  Refresh Data
                </Button>
                <Button onClick={handleCopyReport} variant="outline" size="sm" className="bg-background text-xs">
                  {copiedReport ? (
                    <>
                      <Check className="h-3.5 w-3.5 mr-1.5 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 mr-1.5" />
                      Copy Summary
                    </>
                  )}
                </Button>
                <Button onClick={handlePrint} variant="outline" size="sm" className="bg-background text-xs">
                  <Printer className="h-3.5 w-3.5 mr-1.5" />
                  Print
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">

            {/* Current Medications */}
            {reportData.medications.length > 0 && (
              <div className="border-b pb-4">
                <h3 className="font-semibold text-lg mb-3">Current Medications</h3>
                <div className="space-y-2">
                  {reportData.medications.map((med: any) => (
                    <div key={med.id} className="bg-purple-50 p-3 rounded text-sm">
                      <p className="font-medium">{med.medication_name}</p>
                      {med.dosage && <p>Dosage: {med.dosage}</p>}
                      {med.frequency && <p>Frequency: {med.frequency}</p>}
                      {med.next_infusion_date && (
                        <p>Next Infusion: {new Date(med.next_infusion_date).toLocaleDateString()}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Compiled Tracked Markers Summary */}
            <div className="border-b pb-6">
              <h3 className="font-semibold text-lg mb-3">Tracked Health Markers Summary</h3>
              <div className="overflow-x-auto border rounded-lg border-purple-100">
                <table className="w-full text-left text-sm text-gray-700">
                  <thead className="text-xs text-purple-900 uppercase bg-purple-50">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Tracked Health Marker</th>
                      <th className="px-4 py-3 font-semibold text-center">Total Logs</th>
                      <th className="px-4 py-3 font-semibold text-center">Average Value</th>
                      <th className="px-4 py-3 font-semibold text-center">Latest Recorded Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {/* Pain Level */}
                    <tr className="hover:bg-purple-50/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900">Pain Level (0-10)</td>
                      <td className="px-4 py-3 text-center">{reportData.symptoms.length}</td>
                      <td className="px-4 py-3 text-center">
                        {reportData.symptoms.length > 0
                          ? `${(reportData.symptoms.reduce((acc: number, s: any) => acc + (s.pain_level || 0), 0) / reportData.symptoms.length).toFixed(1)}/10`
                          : "N/A"}
                      </td>
                      <td className="px-4 py-3 text-center font-semibold text-purple-700">
                        {reportData.symptoms.length > 0 ? `${reportData.symptoms[0].pain_level}/10` : "N/A"}
                      </td>
                    </tr>
                    {/* Fatigue Level */}
                    <tr className="hover:bg-purple-50/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900">Fatigue Level (0-10)</td>
                      <td className="px-4 py-3 text-center">{reportData.symptoms.length}</td>
                      <td className="px-4 py-3 text-center">
                        {reportData.symptoms.length > 0
                          ? `${(reportData.symptoms.reduce((acc: number, s: any) => acc + (s.fatigue_level || 0), 0) / reportData.symptoms.length).toFixed(1)}/10`
                          : "N/A"}
                      </td>
                      <td className="px-4 py-3 text-center font-semibold text-purple-700">
                        {reportData.symptoms.length > 0 ? `${reportData.symptoms[0].fatigue_level}/10` : "N/A"}
                      </td>
                    </tr>
                    {/* Bowel Movements */}
                    <tr className="hover:bg-purple-50/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900">Daily Bowel Movements</td>
                      <td className="px-4 py-3 text-center">{reportData.symptoms.length}</td>
                      <td className="px-4 py-3 text-center">
                        {reportData.symptoms.length > 0
                          ? (reportData.symptoms.reduce((acc: number, s: any) => acc + (s.bowel_movements || 0), 0) / reportData.symptoms.length).toFixed(1)
                          : "N/A"}
                      </td>
                      <td className="px-4 py-3 text-center font-semibold text-purple-700">
                        {reportData.symptoms.length > 0 ? reportData.symptoms[0].bowel_movements : "N/A"}
                      </td>
                    </tr>
                    {/* Blood Present */}
                    <tr className="hover:bg-purple-50/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900">Blood Present in Stool</td>
                      <td className="px-4 py-3 text-center">{reportData.symptoms.length}</td>
                      <td className="px-4 py-3 text-center">
                        {reportData.symptoms.length > 0
                          ? `${reportData.symptoms.filter((s: any) => s.blood_present).length} days`
                          : "N/A"}
                      </td>
                      <td className="px-4 py-3 text-center font-semibold text-purple-700">
                        {reportData.symptoms.length > 0 ? (reportData.symptoms[0].blood_present ? "Yes" : "No") : "N/A"}
                      </td>
                    </tr>
                    {/* CRP */}
                    <tr className="hover:bg-purple-50/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900">CRP Level (mg/L)</td>
                      <td className="px-4 py-3 text-center">{reportData.labs.filter((l: any) => l.crp_level !== null).length}</td>
                      <td className="px-4 py-3 text-center">
                        {reportData.labs.filter((l: any) => l.crp_level !== null).length > 0
                          ? `${(reportData.labs.reduce((acc: number, l: any) => acc + (l.crp_level || 0), 0) / reportData.labs.filter((l: any) => l.crp_level !== null).length).toFixed(2)}`
                          : "N/A"}
                      </td>
                      <td className="px-4 py-3 text-center font-semibold text-purple-700">
                        {reportData.labs.find((l: any) => l.crp_level !== null)?.crp_level !== undefined
                          ? `${reportData.labs.find((l: any) => l.crp_level !== null).crp_level}`
                          : "N/A"}
                      </td>
                    </tr>
                    {/* Fecal Calprotectin */}
                    <tr className="hover:bg-purple-50/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900">Fecal Calprotectin (µg/g)</td>
                      <td className="px-4 py-3 text-center">{reportData.labs.filter((l: any) => l.fecal_calprotectin !== null).length}</td>
                      <td className="px-4 py-3 text-center">
                        {reportData.labs.filter((l: any) => l.fecal_calprotectin !== null).length > 0
                          ? `${Math.round(reportData.labs.reduce((acc: number, l: any) => acc + (l.fecal_calprotectin || 0), 0) / reportData.labs.filter((l: any) => l.fecal_calprotectin !== null).length)}`
                          : "N/A"}
                      </td>
                      <td className="px-4 py-3 text-center font-semibold text-purple-700">
                        {reportData.labs.find((l: any) => l.fecal_calprotectin !== null)?.fecal_calprotectin !== undefined
                          ? `${reportData.labs.find((l: any) => l.fecal_calprotectin !== null).fecal_calprotectin}`
                          : "N/A"}
                      </td>
                    </tr>
                    {/* Hemoglobin */}
                    <tr className="hover:bg-purple-50/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900">Hemoglobin (g/dL)</td>
                      <td className="px-4 py-3 text-center">{reportData.labs.filter((l: any) => l.hemoglobin !== null).length}</td>
                      <td className="px-4 py-3 text-center">
                        {reportData.labs.filter((l: any) => l.hemoglobin !== null).length > 0
                          ? `${(reportData.labs.reduce((acc: number, l: any) => acc + (l.hemoglobin || 0), 0) / reportData.labs.filter((l: any) => l.hemoglobin !== null).length).toFixed(1)}`
                          : "N/A"}
                      </td>
                      <td className="px-4 py-3 text-center font-semibold text-purple-700">
                        {reportData.labs.find((l: any) => l.hemoglobin !== null)?.hemoglobin !== undefined
                          ? `${reportData.labs.find((l: any) => l.hemoglobin !== null).hemoglobin}`
                          : "N/A"}
                      </td>
                    </tr>
                    {/* ESR */}
                    <tr className="hover:bg-purple-50/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900">ESR (mm/hr)</td>
                      <td className="px-4 py-3 text-center">{reportData.labs.filter((l: any) => l.esr !== null).length}</td>
                      <td className="px-4 py-3 text-center">
                        {reportData.labs.filter((l: any) => l.esr !== null).length > 0
                          ? `${(reportData.labs.reduce((acc: number, l: any) => acc + (l.esr || 0), 0) / reportData.labs.filter((l: any) => l.esr !== null).length).toFixed(1)}`
                          : "N/A"}
                      </td>
                      <td className="px-4 py-3 text-center font-semibold text-purple-700">
                        {reportData.labs.find((l: any) => l.esr !== null)?.esr !== undefined
                          ? `${reportData.labs.find((l: any) => l.esr !== null).esr}`
                          : "N/A"}
                      </td>
                    </tr>
                    {/* Albumin */}
                    <tr className="hover:bg-purple-50/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900">Albumin (g/dL)</td>
                      <td className="px-4 py-3 text-center">{reportData.labs.filter((l: any) => l.albumin !== null).length}</td>
                      <td className="px-4 py-3 text-center">
                        {reportData.labs.filter((l: any) => l.albumin !== null).length > 0
                          ? `${(reportData.labs.reduce((acc: number, l: any) => acc + (l.albumin || 0), 0) / reportData.labs.filter((l: any) => l.albumin !== null).length).toFixed(1)}`
                          : "N/A"}
                      </td>
                      <td className="px-4 py-3 text-center font-semibold text-purple-700">
                        {reportData.labs.find((l: any) => l.albumin !== null)?.albumin !== undefined
                          ? `${reportData.labs.find((l: any) => l.albumin !== null).albumin}`
                          : "N/A"}
                      </td>
                    </tr>
                    {/* WBC Count */}
                    <tr className="hover:bg-purple-50/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900">WBC Count (×10³/µL)</td>
                      <td className="px-4 py-3 text-center">{reportData.labs.filter((l: any) => l.white_blood_cell_count !== null).length}</td>
                      <td className="px-4 py-3 text-center">
                        {reportData.labs.filter((l: any) => l.white_blood_cell_count !== null).length > 0
                          ? `${(reportData.labs.reduce((acc: number, l: any) => acc + (l.white_blood_cell_count || 0), 0) / reportData.labs.filter((l: any) => l.white_blood_cell_count !== null).length).toFixed(1)}`
                          : "N/A"}
                      </td>
                      <td className="px-4 py-3 text-center font-semibold text-purple-700">
                        {reportData.labs.find((l: any) => l.white_blood_cell_count !== null)?.white_blood_cell_count !== undefined
                          ? `${reportData.labs.find((l: any) => l.white_blood_cell_count !== null).white_blood_cell_count}`
                          : "N/A"}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Diet Summary */}
            {reportData.diet.length > 0 && (
              <div className="border-b pb-4">
                <h3 className="font-semibold text-lg mb-3">Diet Summary</h3>
                <div className="space-y-2 text-sm">
                  <p>Total meals logged: {reportData.diet.length}</p>
                  <div className="grid grid-cols-1 min-[440px]:grid-cols-3 gap-2.5 sm:gap-4 mt-2">
                    <div className="bg-green-50 p-2 rounded text-center">
                      <p className="font-semibold text-green-900">Green Diet</p>
                      <p className="text-lg">{reportData.diet.filter((d: any) => d.diet_color === "green").length}</p>
                    </div>
                    <div className="bg-yellow-50 p-2 rounded text-center">
                      <p className="font-semibold text-yellow-900">Yellow Diet</p>
                      <p className="text-lg">{reportData.diet.filter((d: any) => d.diet_color === "yellow").length}</p>
                    </div>
                    <div className="bg-gray-50 p-2 rounded text-center">
                      <p className="font-semibold text-gray-900">White Diet</p>
                      <p className="text-lg">{reportData.diet.filter((d: any) => d.diet_color === "white").length}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="text-xs text-gray-500 pt-4 border-t">
              <p>This report was generated by Flare to Care, an IBD management platform.</p>
              <p>Report generated: {new Date().toLocaleString()}</p>
              <p className="mt-2 italic">
                This report is for informational purposes only and should be discussed with your healthcare provider.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
