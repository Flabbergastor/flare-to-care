import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle, CheckCircle, Info } from "lucide-react"

export function ColorDietGuide() {
  return (
    <div className="space-y-6 w-full max-w-2xl mx-auto">
      <Card className="border-purple-200">
        <CardHeader>
          <CardTitle className="text-purple-900">Understanding the Color Diet System</CardTitle>
          <CardDescription>A structured approach to eating based on your remission status</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Alert className="border-blue-300 bg-blue-50">
            <Info className="h-4 w-4 text-blue-600" />
            <AlertTitle className="text-blue-900">General Guidance</AlertTitle>
            <AlertDescription className="text-blue-800">
              In general, avoid eating highly processed foods. Most people tend to also avoid overly excessive fried,
              sweet, sour, acidic, and salty foods to prevent flares. This guidance should be used when in remission.
            </AlertDescription>
          </Alert>

          {/* Green Diet */}
          <Card className="border-green-300 bg-green-50">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="h-12 w-12 rounded-full bg-green-500" />
                <div>
                  <CardTitle className="text-green-900">Green Diet</CardTitle>
                  <CardDescription className="text-green-700">In Remission</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-green-900">
              <p>
                This is the "go" stage where you can basically eat whatever you want with more dietary freedom. You're
                in remission and can include:
              </p>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Basic greens and vegetables</li>
                <li>Balanced nutrition with variety</li>
                <li>Foods you tolerate well</li>
                <li>More flexibility in food choices</li>
              </ul>
              <p className="text-sm font-semibold">
                Remember to still avoid excessive processed, fried, or highly acidic foods.
              </p>
            </CardContent>
          </Card>

          {/* Yellow Diet */}
          <Card className="border-yellow-300 bg-yellow-50">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="h-12 w-12 rounded-full bg-yellow-500" />
                <div>
                  <CardTitle className="text-yellow-900">Yellow Diet</CardTitle>
                  <CardDescription className="text-yellow-700">Recovery Phase</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-yellow-900">
              <p>This phase is for when you're getting better from a flare-up or near an infusion date. Focus on:</p>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Rice and grains</li>
                <li>Cooked vegetables (well-cooked, soft)</li>
                <li>Simple proteins like chicken or fish</li>
                <li>Bland, easy-to-digest foods</li>
                <li>Avoid raw vegetables and tough meats</li>
              </ul>
            </CardContent>
          </Card>

          {/* White Diet */}
          <Card className="border-2 border-neutral-300 bg-white shadow-xs dark:bg-zinc-900 dark:border-zinc-700">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="h-12 w-12 rounded-full bg-white border-2 border-neutral-400 shadow-xs flex items-center justify-center font-bold text-neutral-600 dark:text-zinc-300 text-xs tracking-wider">
                  WHITE
                </div>
                <div>
                  <CardTitle className="text-neutral-900 dark:text-zinc-100">White Diet</CardTitle>
                  <CardDescription className="text-neutral-600 dark:text-zinc-400">Active Flare</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-neutral-900 dark:text-zinc-100">
              <Alert className="border-red-300 bg-red-50 mb-3">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <AlertTitle className="text-red-900">Important</AlertTitle>
                <AlertDescription className="text-red-800">
                  Use this diet when you have an active flare and need to calm down your intestines.
                </AlertDescription>
              </Alert>
              <p>
                Stick to bland, non-spiced foods. The maximum spice you should include is maybe salt and pepper. Focus
                on:
              </p>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Plain white rice</li>
                <li>Yogurt (if lactose tolerant)</li>
                <li>Fermented foods (really effective)</li>
                <li>White bread or toast</li>
                <li>Bananas</li>
                <li>Boiled potatoes</li>
                <li>Plain chicken or fish</li>
              </ul>
              <p className="text-sm font-semibold text-red-900">
                NO SPICES AT ALL. Monitor your diet carefully and log all meals in the tracker!
              </p>
            </CardContent>
          </Card>

          {/* Mediterranean Diet */}
          <Card className="border-purple-200">
            <CardHeader>
              <CardTitle className="text-purple-900">Mediterranean Diet Approach</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Alert className="border-amber-300 bg-amber-50">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                <AlertTitle className="text-amber-900">Warning</AlertTitle>
                <AlertDescription className="text-amber-800">
                  This method is not suitable for everyone. Advise your doctor for more information before starting.
                </AlertDescription>
              </Alert>
              <p className="text-gray-700">
                Most people start their IBD journey with a Mediterranean diet. This consists of plain, non-processed
                foods such as:
              </p>
              <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                <li>Plant-based foods</li>
                <li>Olive oils</li>
                <li>Seafood</li>
                <li>Poultry</li>
                <li>Basic herbs (no spices)</li>
              </ul>
            </CardContent>
          </Card>

          {/* Tips */}
          <Card className="border-purple-200 bg-purple-50">
            <CardHeader>
              <CardTitle className="text-purple-900 flex items-center gap-2">
                <CheckCircle className="h-5 w-5" />
                General Tips
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                  <span>Keep a detailed food diary to identify your personal triggers</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                  <span>Stay hydrated, especially during flares</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                  <span>Eat smaller, more frequent meals rather than large portions</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                  <span>Many IBD patients develop lactose intolerance - monitor dairy carefully</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                  <span>Always consult with your healthcare provider before making major dietary changes</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  )
}
