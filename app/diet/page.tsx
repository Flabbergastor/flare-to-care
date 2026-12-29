import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { DietLogForm } from "@/components/diet/diet-log-form"
import { DietHistory } from "@/components/diet/diet-history"
import { FoodToleranceManager } from "@/components/diet/food-tolerance-manager"
import { ColorDietGuide } from "@/components/diet/color-diet-guide"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Utensils } from "lucide-react"

const DEMO_USER_ID = "demo-user-id"

export default function DietPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />

      <main className="flex-1 py-5 sm:py-8 md:py-12">
        <div className="container max-w-4xl mx-auto px-4 md:px-8 space-y-6 sm:space-y-8">
          <div className="lavender-hero-banner p-4 sm:p-8 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#120d1d] text-xs font-extrabold border-2 border-[#120d1d]/15">
              <Utensils className="h-3.5 w-3.5 text-[#4c1d95]" />
              3-Phase Nutrition
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl">Color Diet Tracker</h1>
            <p className="text-sm sm:text-base font-semibold max-w-xl">
              Log meals using Green (Remission), Yellow (Recovery), and White (Active Flare) food lists.
            </p>
          </div>

          <Tabs defaultValue="log" className="space-y-6 w-full">
            <div className="flex justify-center w-full">
              <TabsList className="grid w-full max-w-2xl mx-auto grid-cols-2 min-[640px]:grid-cols-4 h-auto gap-1 bg-secondary p-1 rounded-xl border border-border">
                <TabsTrigger
                  value="log"
                  className="min-h-[44px] py-2.5 data-[state=active]:bg-[#d9c8fa] data-[state=active]:text-[#120d1d] text-xs sm:text-sm font-extrabold rounded-lg"
                >
                  Log Meal
                </TabsTrigger>
                <TabsTrigger
                  value="history"
                  className="min-h-[44px] py-2.5 data-[state=active]:bg-[#d9c8fa] data-[state=active]:text-[#120d1d] text-xs sm:text-sm font-extrabold rounded-lg"
                >
                  Meal History
                </TabsTrigger>
                <TabsTrigger
                  value="tolerance"
                  className="min-h-[44px] py-2.5 data-[state=active]:bg-[#d9c8fa] data-[state=active]:text-[#120d1d] text-xs sm:text-sm font-extrabold rounded-lg"
                >
                  Food Tolerance
                </TabsTrigger>
                <TabsTrigger
                  value="guide"
                  className="min-h-[44px] py-2.5 data-[state=active]:bg-[#d9c8fa] data-[state=active]:text-[#120d1d] text-xs sm:text-sm font-extrabold rounded-lg"
                >
                  Phase Guide
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="log" className="w-full">
              <DietLogForm userId={DEMO_USER_ID} />
            </TabsContent>

            <TabsContent value="history" className="w-full">
              <DietHistory userId={DEMO_USER_ID} />
            </TabsContent>

            <TabsContent value="tolerance" className="w-full">
              <FoodToleranceManager userId={DEMO_USER_ID} />
            </TabsContent>

            <TabsContent value="guide" className="w-full">
              <ColorDietGuide />
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />
    </div>
  )
}
