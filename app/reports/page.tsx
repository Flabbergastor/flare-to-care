import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { LabResultsForm } from "@/components/reports/lab-results-form"
import { LabResultsHistory } from "@/components/reports/lab-results-history"
import { LabResultsChart } from "@/components/reports/lab-results-chart"
import { MedicalReportGenerator } from "@/components/reports/medical-report-generator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const DEMO_USER_ID = "demo-user-id"

export default function ReportsPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 bg-gradient-to-br from-purple-50 to-white">
        <div className="container px-4 md:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-purple-900 mb-2">Medical Reports & Lab Results</h1>
            <p className="text-gray-600">
              Track inflammatory markers and generate reports for your healthcare provider
            </p>
          </div>

          <Tabs defaultValue="add" className="space-y-6">
            <TabsList className="grid w-full max-w-2xl grid-cols-4 bg-purple-100">
              <TabsTrigger value="add" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white">
                Add Results
              </TabsTrigger>
              <TabsTrigger value="history" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white">
                History
              </TabsTrigger>
              <TabsTrigger value="charts" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white">
                Charts
              </TabsTrigger>
              <TabsTrigger
                value="generate"
                className="data-[state=active]:bg-purple-600 data-[state=active]:text-white"
              >
                Generate Report
              </TabsTrigger>
            </TabsList>

            <TabsContent value="add">
              <LabResultsForm userId={DEMO_USER_ID} />
            </TabsContent>

            <TabsContent value="history">
              <LabResultsHistory userId={DEMO_USER_ID} />
            </TabsContent>

            <TabsContent value="charts">
              <LabResultsChart userId={DEMO_USER_ID} />
            </TabsContent>

            <TabsContent value="generate">
              <MedicalReportGenerator userId={DEMO_USER_ID} />
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />
    </div>
  )
}
