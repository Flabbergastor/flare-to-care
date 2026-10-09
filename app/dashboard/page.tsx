import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Activity, Calendar, Utensils, TrendingUp, Plus, FileText } from "lucide-react"

export default function DashboardPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 bg-gradient-to-br from-purple-50 to-white">
        <div className="container max-w-5xl mx-auto px-4 md:px-8 py-8">
          {/* Welcome Section */}
          <div className="mb-8 text-center">
            <h1 className="text-3xl md:text-4xl font-bold text-purple-900 mb-2">
              Welcome to Flare to Care!
            </h1>
            <p className="text-gray-600">Your partner in managing your health journey</p>
          </div>

          {/* Quick Actions */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Card className="border-purple-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <Activity className="h-10 w-10 text-purple-600 mb-2" />
                <CardTitle>Log Symptoms</CardTitle>
                <CardDescription>Track how you&apos;re feeling today</CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/tracker">
                  <Button className="w-full bg-purple-600 hover:bg-purple-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Symptom Log
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="border-purple-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <Utensils className="h-10 w-10 text-purple-600 mb-2" />
                <CardTitle>Log Meal</CardTitle>
                <CardDescription>Record what you ate</CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/diet">
                  <Button className="w-full bg-purple-600 hover:bg-purple-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Diet Entry
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="border-purple-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <FileText className="h-10 w-10 text-purple-600 mb-2" />
                <CardTitle>View Reports</CardTitle>
                <CardDescription>Generate medical reports</CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/reports">
                  <Button className="w-full bg-purple-600 hover:bg-purple-700">
                    <TrendingUp className="h-4 w-4 mr-2" />
                    View Reports
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>

          {/* Info Cards */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <Card className="border-purple-200">
              <CardHeader>
                <CardTitle className="text-purple-900">Getting Started</CardTitle>
                <CardDescription>Start tracking your IBD symptoms</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-4 text-gray-600">
                  <Activity className="h-12 w-12 mx-auto mb-3 text-purple-400" />
                  <p className="mb-4">Begin tracking your symptoms, diet, and medications to better understand your condition.</p>
                  <Link href="/tracker">
                    <Button variant="link" className="text-purple-600">
                      Start Tracking
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card className="border-purple-200">
              <CardHeader>
                <CardTitle className="text-purple-900">Medication Management</CardTitle>
                <CardDescription>Schedule your infusions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-4 text-gray-600">
                  <Calendar className="h-12 w-12 mx-auto mb-3 text-purple-400" />
                  <p className="mb-4">Keep track of your medications and upcoming infusion dates.</p>
                  <Link href="/tracker">
                    <Button variant="link" className="text-purple-600">
                      Manage Medications
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
