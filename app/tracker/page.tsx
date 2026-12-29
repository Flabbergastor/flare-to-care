import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { SymptomLogForm } from "@/components/tracker/symptom-log-form"
import { MedicationManager } from "@/components/tracker/medication-manager"
import { SymptomHistory } from "@/components/tracker/symptom-history"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Activity } from "lucide-react"

const DEMO_USER_ID = "demo-user-id"

export default function TrackerPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />

      <main className="flex-1 py-5 sm:py-8 md:py-12">
        <div className="container max-w-4xl mx-auto px-4 md:px-8 space-y-6 sm:space-y-8">
          <div className="lavender-hero-banner p-4 sm:p-8 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#120d1d] text-xs font-extrabold border-2 border-[#120d1d]/15">
              <Activity className="h-3.5 w-3.5 text-[#4c1d95]" />
              Daily Health Log
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl">
              Symptom &amp; Medication Tracker
            </h1>
            <p className="text-sm sm:text-base font-semibold max-w-xl">
              Log daily pain, energy, and flare notes alongside medication and infusion reminders.
            </p>
          </div>

          <Tabs defaultValue="symptoms" className="space-y-6 w-full">
            <div className="flex justify-center w-full">
              <TabsList className="grid w-full max-w-xl mx-auto grid-cols-1 min-[440px]:grid-cols-3 h-auto gap-1 bg-secondary p-1 rounded-xl border border-border">
                <TabsTrigger
                  value="symptoms"
                  className="min-h-[44px] py-2 data-[state=active]:bg-[#d9c8fa] data-[state=active]:text-[#120d1d] text-xs sm:text-sm font-extrabold rounded-lg"
                >
                  Log Symptoms
                </TabsTrigger>
                <TabsTrigger
                  value="history"
                  className="min-h-[44px] py-2 data-[state=active]:bg-[#d9c8fa] data-[state=active]:text-[#120d1d] text-xs sm:text-sm font-extrabold rounded-lg"
                >
                  History
                </TabsTrigger>
                <TabsTrigger
                  value="medications"
                  className="min-h-[44px] py-2 data-[state=active]:bg-[#d9c8fa] data-[state=active]:text-[#120d1d] text-xs sm:text-sm font-extrabold rounded-lg"
                >
                  Infusions &amp; Meds
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="symptoms" className="w-full">
              <SymptomLogForm userId={DEMO_USER_ID} />
            </TabsContent>

            <TabsContent value="history" className="w-full">
              <SymptomHistory userId={DEMO_USER_ID} />
            </TabsContent>

            <TabsContent value="medications" className="w-full">
              <MedicationManager userId={DEMO_USER_ID} />
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />
    </div>
  )
}
