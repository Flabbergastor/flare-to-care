import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { DietLogForm } from "@/components/diet/diet-log-form"
import { DietHistory } from "@/components/diet/diet-history"
import { FoodToleranceManager } from "@/components/diet/food-tolerance-manager"
import { ColorDietGuide } from "@/components/diet/color-diet-guide"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const DEMO_USER_ID = "demo-user-id"

export default function DietPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 bg-gradient-to-br from-purple-50 to-white">
        <div className="container max-w-4xl mx-auto px-4 md:px-8 py-8 flex flex-col items-center">
          <div className="mb-8 text-center">
            <h1 className="text-3xl md:text-4xl font-bold text-purple-900 mb-2">Diet Tracker</h1>
            <p className="text-gray-600">Track your meals with the Green/Yellow/White color system</p>
          </div>

          <Tabs defaultValue="log" className="space-y-6 w-full flex flex-col items-center">
            <TabsList className="grid w-full max-w-2xl grid-cols-4 bg-purple-100 mx-auto">
              <TabsTrigger value="log" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white">
                Log Meal
              </TabsTrigger>
              <TabsTrigger value="history" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white">
                History
              </TabsTrigger>
              <TabsTrigger
                value="tolerance"
                className="data-[state=active]:bg-purple-600 data-[state=active]:text-white"
              >
                Food Tolerance
              </TabsTrigger>
              <TabsTrigger value="guide" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white">
                Diet Guide
              </TabsTrigger>
            </TabsList>

            <TabsContent value="log" className="w-full flex justify-center">
              <DietLogForm userId={DEMO_USER_ID} />
            </TabsContent>

            <TabsContent value="history" className="w-full flex justify-center">
              <DietHistory userId={DEMO_USER_ID} />
            </TabsContent>

            <TabsContent value="tolerance" className="w-full flex justify-center">
              <FoodToleranceManager userId={DEMO_USER_ID} />
            </TabsContent>

            <TabsContent value="guide" className="w-full flex justify-center">
              <ColorDietGuide />
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />
    </div>
  )
}
