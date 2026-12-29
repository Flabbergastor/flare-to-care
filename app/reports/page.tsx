"use client"

import { useState } from "react"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { LabResultsForm } from "@/components/reports/lab-results-form"
import { LabResultsHistory } from "@/components/reports/lab-results-history"
import { LabResultsChart } from "@/components/reports/lab-results-chart"
import { MedicalReportGenerator } from "@/components/reports/medical-report-generator"
import { BloodWorkOCRImporter } from "@/components/reports/blood-work-ocr-importer"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FileText, ScanLine, PlusCircle, History, LineChart } from "lucide-react"

const DEMO_USER_ID = "demo-user-id"

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState("ocr")

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />

      <main className="flex-1 py-5 sm:py-8 md:py-12">
        <div className="container max-w-4xl mx-auto px-4 md:px-8 space-y-6 sm:space-y-8">
          <div className="lavender-hero-banner p-4 sm:p-8 space-y-1.5 no-print">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#120d1d] text-xs font-extrabold border-2 border-[#120d1d]/15">
              <FileText className="h-3.5 w-3.5 text-[#4c1d95]" />
              Lab Trends &amp; Doctor Visits
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl">
              Lab Results &amp; Doctor Reports
            </h1>
            <p className="text-sm sm:text-base font-semibold max-w-xl">
              Import or track CRP, Calprotectin, and Hemoglobin with 100% on-device privacy and generate a clean 1-page summary for your gastroenterologist.
            </p>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6 w-full">
            <div className="flex justify-center w-full">
              <TabsList className="grid w-full max-w-3xl mx-auto grid-cols-2 min-[740px]:grid-cols-5 h-auto gap-1 bg-secondary p-1 rounded-xl border border-border no-print">
                <TabsTrigger
                  value="ocr"
                  className="col-span-2 min-[740px]:col-span-1 min-h-[44px] py-2.5 data-[state=active]:bg-[#d9c8fa] data-[state=active]:text-[#120d1d] text-xs sm:text-sm font-extrabold rounded-lg gap-1.5"
                >
                  <ScanLine className="h-3.5 w-3.5 text-purple-700 shrink-0" />
                  <span>Scan Blood Work</span>
                </TabsTrigger>
                <TabsTrigger
                  value="add"
                  className="min-h-[44px] py-2.5 data-[state=active]:bg-[#d9c8fa] data-[state=active]:text-[#120d1d] text-xs sm:text-sm font-extrabold rounded-lg gap-1.5"
                >
                  <PlusCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>Manual Entry</span>
                </TabsTrigger>
                <TabsTrigger
                  value="history"
                  className="min-h-[44px] py-2.5 data-[state=active]:bg-[#d9c8fa] data-[state=active]:text-[#120d1d] text-xs sm:text-sm font-extrabold rounded-lg gap-1.5"
                >
                  <History className="h-3.5 w-3.5 shrink-0" />
                  <span>History</span>
                </TabsTrigger>
                <TabsTrigger
                  value="charts"
                  className="min-h-[44px] py-2.5 data-[state=active]:bg-[#d9c8fa] data-[state=active]:text-[#120d1d] text-xs sm:text-sm font-extrabold rounded-lg gap-1.5"
                >
                  <LineChart className="h-3.5 w-3.5 shrink-0" />
                  <span>Charts</span>
                </TabsTrigger>
                <TabsTrigger
                  value="generate"
                  className="min-h-[44px] py-2.5 data-[state=active]:bg-[#d9c8fa] data-[state=active]:text-[#120d1d] text-xs sm:text-sm font-extrabold rounded-lg gap-1.5"
                >
                  <FileText className="h-3.5 w-3.5 shrink-0" />
                  <span>Doctor Report</span>
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="ocr" className="w-full">
              <BloodWorkOCRImporter
                userId={DEMO_USER_ID}
                onImportSuccess={(targetTab) => {
                  setActiveTab(targetTab || "generate")
                }}
              />
            </TabsContent>

            <TabsContent value="add" className="w-full">
              <LabResultsForm
                userId={DEMO_USER_ID}
                onSwitchToOCR={() => setActiveTab("ocr")}
              />
            </TabsContent>

            <TabsContent value="history" className="w-full">
              <LabResultsHistory userId={DEMO_USER_ID} />
            </TabsContent>

            <TabsContent value="charts" className="w-full">
              <LabResultsChart userId={DEMO_USER_ID} />
            </TabsContent>

            <TabsContent value="generate" className="w-full">
              <MedicalReportGenerator key={activeTab} userId={DEMO_USER_ID} />
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />
    </div>
  )
}
