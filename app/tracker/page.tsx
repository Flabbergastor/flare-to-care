import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { SymptomLogForm } from "@/components/tracker/symptom-log-form"
import { MedicationManager } from "@/components/tracker/medication-manager"
import { SymptomHistory } from "@/components/tracker/symptom-history"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const DEMO_USER_ID = "demo-user-id"

export default function TrackerPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 bg-gradient-to-br from-purple-50 to-white">
        <div className="container max-w-4xl mx-auto px-4 md:px-8 py-8 flex flex-col items-center">
          <div className="mb-8 text-center">
            <h1 className="text-3xl md:text-4xl font-bold text-purple-900 mb-2">Symptom Tracker</h1>
            <p className="text-gray-600">Log your daily symptoms and manage your medications</p>
          </div>

          <Tabs defaultValue="symptoms" className="space-y-6 w-full max-w-2xl mx-auto flex flex-col items-center">
            <TabsList className="grid w-full max-w-2xl grid-cols-3 bg-purple-100 mx-auto">
              <TabsTrigger
                value="symptoms"
                className="data-[state=active]:bg-purple-600 data-[state=active]:text-white"
              >
                Log Symptoms
              </TabsTrigger>
              <TabsTrigger value="history" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white">
                History
              </TabsTrigger>
              <TabsTrigger
                value="medications"
                className="data-[state=active]:bg-purple-600 data-[state=active]:text-white"
              >
                Medications
              </TabsTrigger>
            </TabsList>

            <TabsContent value="symptoms" className="w-full flex justify-center">
              <SymptomLogForm userId={DEMO_USER_ID} />
            </TabsContent>

            <TabsContent value="history" className="w-full flex justify-center">
              <SymptomHistory userId={DEMO_USER_ID} />
            </TabsContent>

            <TabsContent value="medications" className="w-full flex justify-center">
              <MedicationManager userId={DEMO_USER_ID} />
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />
    </div>
  )
}
