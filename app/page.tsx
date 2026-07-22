import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Activity, Calendar, FileText, Utensils, Heart, TrendingUp, Shield, BookOpen } from "lucide-react"

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section - Redesigned to be text-oriented */}
      <section className="relative bg-gradient-to-br from-purple-50 via-white to-purple-100 py-16 md:py-24">
        <div className="container px-4 md:px-8">
          <div className="mx-auto max-w-5xl">
            {/* Logo */}
            <div className="flex justify-center mb-8">
              <Image
                src="/logo.png"
                alt="Flare to Care - Your partner in remission"
                width={400}
                height={160}
                className="max-w-full h-auto"
                priority
              />
            </div>

            {/* Main Heading - Text-oriented */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 text-center mb-6 text-balance">
              Track Your IBD Journey
            </h1>

            <p className="text-lg md:text-xl text-gray-700 text-center mb-8 text-pretty max-w-3xl mx-auto leading-relaxed">
              Flare to Care is a comprehensive platform for managing Crohn's disease and Ulcerative Colitis. Track
              symptoms, manage your diet with our color-coded system, monitor lab results, schedule medications, and
              generate reports for your healthcare provider—all in one secure place.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Link href="/dashboard">
                <Button
                  size="lg"
                  className="bg-purple-600 hover:bg-purple-700 text-white text-lg px-8 w-full sm:w-auto"
                >
                  Go to Dashboard
                </Button>
              </Link>
              <Link href="/about">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-purple-600 text-purple-700 hover:bg-purple-50 text-lg px-8 w-full sm:w-auto bg-transparent"
                >
                  Learn More
                </Button>
              </Link>
            </div>

            {/* Supporting IBD Research & Camp Oasis */}
            <div className="grid md:grid-cols-2 gap-4 max-w-4xl mx-auto">
              <div className="bg-white border-2 border-purple-300 rounded-lg p-6 shadow-md">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <Heart className="h-6 w-6 text-purple-600" />
                  <p className="text-base font-bold text-gray-900">Supporting IBD Research</p>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed mb-4">
                  We donate <strong className="text-purple-600">15% of net revenue</strong> to the Crohn's & Colitis
                  Foundation to advance research and support the IBD community.
                </p>
                <Link
                  href="https://p2p.onecause.com/nationaldiy/tanmay-kirani"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-600 hover:text-purple-700 font-semibold text-sm underline block text-center"
                >
                  Donate Directly to Our Campaign
                </Link>
              </div>

              <div className="bg-white border-2 border-purple-300 rounded-lg p-6 shadow-md">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <Heart className="h-6 w-6 text-purple-600" />
                  <p className="text-base font-bold text-gray-900">Join Camp Oasis</p>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed mb-4">
                  Connect with other IBD patients through Camp Oasis, a supportive community for children, teens, and
                  families affected by Crohn's and Colitis.
                </p>
                <Link
                  href="https://www.crohnscolitisfoundation.org/get-involved/camp-oasis"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-600 hover:text-purple-700 font-semibold text-sm underline block text-center"
                >
                  Learn About Camp Oasis
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container px-4 md:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Comprehensive Tools for IBD Management
            </h2>
            <p className="text-lg text-gray-700 max-w-2xl mx-auto">
              Everything you need to understand your condition, track patterns, and communicate effectively with your
              healthcare team
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            <Card className="border-purple-200 hover:shadow-lg transition-shadow bg-white">
              <CardHeader>
                <Activity className="h-10 w-10 text-purple-600 mb-2" />
                <CardTitle className="text-gray-900">Symptom Tracking</CardTitle>
                <CardDescription className="text-gray-700">
                  Log pain levels, bowel movements, fatigue, and blood presence to identify patterns and triggers over
                  time
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-purple-200 hover:shadow-lg transition-shadow bg-white">
              <CardHeader>
                <Utensils className="h-10 w-10 text-purple-600 mb-2" />
                <CardTitle className="text-gray-900">Diet Management</CardTitle>
                <CardDescription className="text-gray-700">
                  Track meals with our Green/Yellow/White color system based on your remission status and build your
                  food tolerance list
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-purple-200 hover:shadow-lg transition-shadow bg-white">
              <CardHeader>
                <Calendar className="h-10 w-10 text-purple-600 mb-2" />
                <CardTitle className="text-gray-900">Medication Scheduling</CardTitle>
                <CardDescription className="text-gray-700">
                  Track infusion dates, medications, and dosages with automatic reminders for upcoming treatments
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-purple-200 hover:shadow-lg transition-shadow bg-white">
              <CardHeader>
                <TrendingUp className="h-10 w-10 text-purple-600 mb-2" />
                <CardTitle className="text-gray-900">Lab Results Tracking</CardTitle>
                <CardDescription className="text-gray-700">
                  Import and visualize inflammatory markers like CRP and fecal calprotectin to monitor disease activity
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-purple-200 hover:shadow-lg transition-shadow bg-white">
              <CardHeader>
                <FileText className="h-10 w-10 text-purple-600 mb-2" />
                <CardTitle className="text-gray-900">Medical Reports</CardTitle>
                <CardDescription className="text-gray-700">
                  Generate comprehensive reports combining symptoms, diet, medications, and lab results for doctor
                  visits
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-purple-200 hover:shadow-lg transition-shadow bg-white">
              <CardHeader>
                <BookOpen className="h-10 w-10 text-purple-600 mb-2" />
                <CardTitle className="text-gray-900">Educational Resources</CardTitle>
                <CardDescription className="text-gray-700">
                  Access information about IBD, treatments, diet strategies, coping mechanisms, and more
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Color Diet System */}
      <section className="py-20 bg-gradient-to-br from-purple-50 to-white">
        <div className="container px-4 md:px-8">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 text-center">
              Understanding the Color Diet System
            </h2>
            <p className="text-lg text-gray-700 mb-12 text-center">
              Our unique dietary management approach adapts to your remission status
            </p>

            <div className="grid md:grid-cols-3 gap-6">
              <Card className="border-green-400 bg-green-50">
                <CardHeader>
                  <div className="h-12 w-12 rounded-full bg-green-500 mb-3 mx-auto" />
                  <CardTitle className="text-green-900 text-center">Green Diet</CardTitle>
                  <CardDescription className="text-green-800 text-center">
                    In remission - enjoy more dietary freedom with balanced nutrition and basic greens
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="border-yellow-400 bg-yellow-50">
                <CardHeader>
                  <div className="h-12 w-12 rounded-full bg-yellow-500 mb-3 mx-auto" />
                  <CardTitle className="text-yellow-900 text-center">Yellow Diet</CardTitle>
                  <CardDescription className="text-yellow-800 text-center">
                    Recovery phase after flare-up - focus on rice, grains, and gentle foods near infusion dates
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="border-gray-400 bg-gray-50">
                <CardHeader>
                  <div className="h-12 w-12 rounded-full bg-gray-400 mb-3 mx-auto" />
                  <CardTitle className="text-gray-900 text-center">White Diet</CardTitle>
                  <CardDescription className="text-gray-800 text-center">
                    Active flare - bland, non-spiced foods like yogurt, rice, and fermented foods to calm inflammation
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* HIPAA Compliance & Security */}
      <section className="py-16 bg-white">
        <div className="container px-4 md:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <Shield className="h-12 w-12 text-purple-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Your Health Data is Secure</h3>
            <p className="text-gray-700 mb-4 leading-relaxed">
              We take your privacy seriously. All health data is encrypted with AES 256-bit encryption at rest and TLS
              1.2+ in transit. We follow HIPAA best practices to protect your personal health information.
            </p>
            <div className="bg-yellow-50 border-2 border-yellow-400 rounded-lg p-4 mb-6">
              <p className="text-sm text-gray-800 leading-relaxed">
                <strong className="text-gray-900">Platform Status:</strong> This platform is under active development
                and not yet fully HIPAA compliant due to database infrastructure tier limitations. Only platform owners
                have administrative access to the database.
              </p>
            </div>
            <Link href="/hipaa" className="text-purple-600 hover:text-purple-700 font-semibold underline">
              View Full HIPAA Compliance Statement
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-purple-600 to-purple-800 text-white">
        <div className="container px-4 md:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to Take Control of Your IBD?</h2>
            <p className="text-lg text-purple-100 mb-8 leading-relaxed">
              Start tracking your symptoms, diet, and medications today to better understand your condition and
              communicate more effectively with your healthcare providers
            </p>
            <Link href="/dashboard">
              <Button size="lg" className="bg-white text-purple-700 hover:bg-gray-100 text-lg px-8">
                Get Started Now
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
