import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { LabResultsForm } from "@/components/reports/lab-results-form"
import { LabResultsHistory } from "@/components/reports/lab-results-history"
import { LabResultsChart } from "@/components/reports/lab-results-chart"
import { MedicalReportGenerator } from "@/components/reports/medical-report-generator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FileText } from "lucide-react"

const DEMO_USER_ID = "demo-user-id"

export default function ReportsPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />

      <main className="flex-1 py-8 md:py-12">
        <div className="container max-w-4xl mx-auto px-4 md:px-8 space-y-8">
          <div className="lavender-hero-banner p-6 sm:p-8 space-y-1.5 no-print">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#120d1d] text-xs font-extrabold border-2 border-[#120d1d]/15">
              <FileText className="h-3.5 w-3.5 text-[#4c1d95]" />
              Lab Trends &amp; Doctor Visits
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl">
              Lab Results &amp; Doctor Reports
            </h1>
            <p className="text-sm sm:text-base font-semibold max-w-xl">
              Track CRP, Calprotectin, and Hemoglobin and print a clean 1-page summary for your doctor.
            </p>
          </div>

          <Tabs defaultValue="add" className="space-y-6 w-full">
            <TabsList className="grid w-full max-w-2xl grid-cols-2 sm:grid-cols-4 h-auto gap-1 bg-secondary p-1 rounded-xl border border-border no-print">
              <TabsTrigger
                value="add"
                className="data-[state=active]:bg-[#d9c8fa] data-[state=active]:text-[#120d1d] text-xs sm:text-sm font-extrabold py-2 rounded-lg"
              >
                Add Results
              </TabsTrigger>
              <TabsTrigger
                value="history"
                className="data-[state=active]:bg-[#d9c8fa] data-[state=active]:text-[#120d1d] text-xs sm:text-sm font-extrabold py-2 rounded-lg"
              >
                Lab History
              </TabsTrigger>
              <TabsTrigger
                value="charts"
                className="data-[state=active]:bg-[#d9c8fa] data-[state=active]:text-[#120d1d] text-xs sm:text-sm font-extrabold py-2 rounded-lg"
              >
                Charts
              </TabsTrigger>
              <TabsTrigger
                value="generate"
                className="data-[state=active]:bg-[#d9c8fa] data-[state=active]:text-[#120d1d] text-xs sm:text-sm font-extrabold py-2 rounded-lg"
              >
                Doctor Report
              </TabsTrigger>
            </TabsList>

            <TabsContent value="add" className="w-full flex justify-center">
              <LabResultsForm userId={DEMO_USER_ID} />
            </TabsContent>

            <TabsContent value="history" className="w-full flex justify-center">
              <LabResultsHistory userId={DEMO_USER_ID} />
            </TabsContent>

            <TabsContent value="charts" className="w-full flex justify-center">
              <LabResultsChart userId={DEMO_USER_ID} />
            </TabsContent>

            <TabsContent value="generate" className="w-full flex justify-center">
              <MedicalReportGenerator userId={DEMO_USER_ID} />
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />
    </div>
  )
}
