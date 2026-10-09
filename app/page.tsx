import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Activity, Calendar, FileText, Utensils, Heart, TrendingUp, BookOpen, Sparkles, ArrowRight, Lock, Zap } from "lucide-react"

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-50 w-full border-b border-purple-100 bg-white/90 backdrop-blur-md">
        <div className="container max-w-6xl mx-auto flex h-16 items-center justify-between px-4 md:px-8">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/logo.png" alt="Flare to Care Logo" width={140} height={45} className="h-10 w-auto" priority />
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/dashboard">
              <Button size="sm" className="bg-purple-600 hover:bg-purple-700 text-white rounded-full px-5 shadow-sm">
                Open App <ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section - Centered & Modern */}
      <section className="relative overflow-hidden py-16 md:py-24 bg-gradient-to-b from-purple-100/60 via-purple-50/30 to-white">
        {/* Subtle background glow circle */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-300/20 rounded-full blur-3xl pointer-events-none" />

        <div className="container max-w-5xl mx-auto px-4 md:px-8 relative z-10 text-center flex flex-col items-center">
          
          {/* Badge Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-100 text-purple-700 font-semibold text-xs md:text-sm mb-6 border border-purple-200/80 shadow-sm">
            <Sparkles className="h-4 w-4 text-purple-600" />
            100% Private & On-Device Health Tracker
          </div>

          {/* Logo Showcase */}
          <div className="flex justify-center mb-6 p-4 bg-white/80 backdrop-blur rounded-2xl border border-purple-100 shadow-md">
            <Image
              src="/logo.png"
              alt="Flare to Care - Personal Health Tracker"
              width={340}
              height={140}
              className="h-20 w-auto object-contain"
              priority
            />
          </div>

          {/* Headline */}
          <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 tracking-tight mb-6 max-w-3xl leading-tight">
            Take Control of Your <span className="bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">Health Journey</span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto mb-10 leading-relaxed">
            Track daily symptoms, manage your diet with our color-coded guide, record lab results, schedule medications, and generate doctor-ready medical reports—all stored 100% privately in your browser.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center w-full max-w-md mb-12">
            <Link href="/dashboard" className="w-full sm:w-auto">
              <Button
                size="lg"
                className="w-full sm:w-auto bg-purple-600 hover:bg-purple-700 text-white font-semibold text-base px-8 py-6 rounded-full shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transition-all duration-200"
              >
                Go to Dashboard <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/about" className="w-full sm:w-auto">
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto border-purple-300 text-purple-700 hover:bg-purple-50 font-semibold text-base px-8 py-6 rounded-full bg-white/80 backdrop-blur shadow-sm"
              >
                Learn More
              </Button>
            </Link>
          </div>

          {/* Quick Highlight Cards */}
          <div className="grid md:grid-cols-2 gap-4 max-w-3xl w-full text-left">
            <div className="bg-white/90 backdrop-blur border border-purple-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2.5 rounded-xl bg-purple-100 text-purple-600">
                  <Heart className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-gray-900 text-base">Supporting Health Research</h3>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed mb-3">
                We donate <strong className="text-purple-700">15% of net revenue</strong> to health foundations to advance medical research and patient support.
              </p>
              <Link
                href="https://p2p.onecause.com/nationaldiy/tanmay-kirani"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-purple-600 hover:text-purple-700 font-semibold underline inline-flex items-center gap-1"
              >
                Donate Directly to Campaign <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="bg-white/90 backdrop-blur border border-purple-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2.5 rounded-xl bg-purple-100 text-purple-600">
                  <Lock className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-gray-900 text-base">100% On-Device Privacy</h3>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed mb-3">
                Your entries remain strictly inside your browser. No central servers, no cloud databases, and zero tracking cookies.
              </p>
              <Link
                href="/hipaa"
                className="text-xs text-purple-600 hover:text-purple-700 font-semibold underline inline-flex items-center gap-1"
              >
                Read Privacy & HIPAA Policy <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container max-w-6xl mx-auto px-4 md:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4">
              Comprehensive Health Tools
            </h2>
            <p className="text-lg text-gray-600">
              Everything you need to track symptoms, spot trends, and communicate effectively with your healthcare providers.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <Card className="border-purple-100 hover:border-purple-300 hover:shadow-lg transition-all rounded-2xl bg-gradient-to-b from-white to-purple-50/20">
              <CardHeader className="p-6">
                <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center mb-4">
                  <Activity className="h-6 w-6" />
                </div>
                <CardTitle className="text-xl font-bold text-gray-900 mb-2">Symptom Tracking</CardTitle>
                <CardDescription className="text-gray-600 text-sm leading-relaxed">
                  Log pain levels, fatigue, bowel movements, and custom notes to identify triggers over time.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-purple-100 hover:border-purple-300 hover:shadow-lg transition-all rounded-2xl bg-gradient-to-b from-white to-purple-50/20">
              <CardHeader className="p-6">
                <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center mb-4">
                  <Utensils className="h-6 w-6" />
                </div>
                <CardTitle className="text-xl font-bold text-gray-900 mb-2">Diet Management</CardTitle>
                <CardDescription className="text-gray-600 text-sm leading-relaxed">
                  Track meals with our Green/Yellow/White color guide and build a personalized food tolerance list.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-purple-100 hover:border-purple-300 hover:shadow-lg transition-all rounded-2xl bg-gradient-to-b from-white to-purple-50/20">
              <CardHeader className="p-6">
                <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center mb-4">
                  <Calendar className="h-6 w-6" />
                </div>
                <CardTitle className="text-xl font-bold text-gray-900 mb-2">Medication Schedule</CardTitle>
                <CardDescription className="text-gray-600 text-sm leading-relaxed">
                  Schedule dosages and infusion dates with automatic timeline updates for upcoming treatments.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-purple-100 hover:border-purple-300 hover:shadow-lg transition-all rounded-2xl bg-gradient-to-b from-white to-purple-50/20">
              <CardHeader className="p-6">
                <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center mb-4">
                  <TrendingUp className="h-6 w-6" />
                </div>
                <CardTitle className="text-xl font-bold text-gray-900 mb-2">Lab Results & Charts</CardTitle>
                <CardDescription className="text-gray-600 text-sm leading-relaxed">
                  Monitor inflammatory markers like CRP, fecal calprotectin, and WBC counts with animated visual graphs.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-purple-100 hover:border-purple-300 hover:shadow-lg transition-all rounded-2xl bg-gradient-to-b from-white to-purple-50/20">
              <CardHeader className="p-6">
                <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center mb-4">
                  <FileText className="h-6 w-6" />
                </div>
                <CardTitle className="text-xl font-bold text-gray-900 mb-2">Medical Reports</CardTitle>
                <CardDescription className="text-gray-600 text-sm leading-relaxed">
                  Generate compiled summaries of all tracked health markers to share with your doctor.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-purple-100 hover:border-purple-300 hover:shadow-lg transition-all rounded-2xl bg-gradient-to-b from-white to-purple-50/20">
              <CardHeader className="p-6">
                <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center mb-4">
                  <BookOpen className="h-6 w-6" />
                </div>
                <CardTitle className="text-xl font-bold text-gray-900 mb-2">Educational Resources</CardTitle>
                <CardDescription className="text-gray-600 text-sm leading-relaxed">
                  Access helpful health guides, dietary strategies, and management resources anytime.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Color Diet System Section */}
      <section className="py-20 bg-gradient-to-br from-purple-50/80 via-white to-purple-50/50">
        <div className="container max-w-5xl mx-auto px-4 md:px-8 text-center">
          <div className="max-w-3xl mx-auto mb-14">
            <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4">
              Understanding the Color Diet System
            </h2>
            <p className="text-lg text-gray-600">
              An intuitive three-phase dietary approach designed to help you organize meals based on how you feel.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <Card className="border-green-300 bg-gradient-to-b from-green-50/80 to-white rounded-2xl shadow-sm hover:shadow-md transition-all">
              <CardHeader className="p-6 text-center">
                <div className="h-10 w-10 rounded-full bg-green-500 mb-4 mx-auto ring-4 ring-green-100 flex items-center justify-center text-white font-bold">✓</div>
                <CardTitle className="text-xl font-bold text-green-900 mb-2">Green Phase</CardTitle>
                <CardDescription className="text-green-800 text-sm leading-relaxed">
                  Higher dietary freedom with balanced nutrition and broad food variety.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-yellow-300 bg-gradient-to-b from-yellow-50/80 to-white rounded-2xl shadow-sm hover:shadow-md transition-all">
              <CardHeader className="p-6 text-center">
                <div className="h-10 w-10 rounded-full bg-amber-500 mb-4 mx-auto ring-4 ring-amber-100 flex items-center justify-center text-white font-bold">!</div>
                <CardTitle className="text-xl font-bold text-amber-900 mb-2">Yellow Phase</CardTitle>
                <CardDescription className="text-amber-800 text-sm leading-relaxed">
                  Recovery phase focus on gentle grains, rice, and easily digestible foods.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-gray-300 bg-gradient-to-b from-gray-50/80 to-white rounded-2xl shadow-sm hover:shadow-md transition-all">
              <CardHeader className="p-6 text-center">
                <div className="h-10 w-10 rounded-full bg-gray-400 mb-4 mx-auto ring-4 ring-gray-100 flex items-center justify-center text-white font-bold">i</div>
                <CardTitle className="text-xl font-bold text-gray-900 mb-2">White Phase</CardTitle>
                <CardDescription className="text-gray-700 text-sm leading-relaxed">
                  Gentle, bland foods like white rice and light broths during sensitive flare periods.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-purple-700 via-purple-800 to-indigo-900 text-white relative overflow-hidden">
        <div className="container max-w-4xl mx-auto px-4 md:px-8 text-center relative z-10">
          <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur flex items-center justify-center mx-auto mb-6 border border-white/20">
            <Zap className="h-8 w-8 text-purple-200" />
          </div>
          <h2 className="text-3xl md:text-5xl font-extrabold mb-6 tracking-tight">
            Ready to Track Your Health Privately?
          </h2>
          <p className="text-lg md:text-xl text-purple-100 max-w-2xl mx-auto mb-10 leading-relaxed">
            Start organizing symptoms, diet logs, and lab results today with zero server storage and instant 0ms performance.
          </p>
          <Link href="/dashboard">
            <Button size="lg" className="bg-white text-purple-900 hover:bg-purple-50 font-bold text-lg px-10 py-7 rounded-full shadow-2xl hover:scale-105 transition-transform duration-200">
              Get Started Free <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-12 bg-purple-900 text-white">
        <div className="container max-w-6xl mx-auto px-4 md:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8 text-center justify-items-center">
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex justify-center">
                <Image src="/logo.png" alt="Flare to Care Logo" width={180} height={60} className="h-12 w-auto" />
              </div>
              <p className="text-sm text-purple-200">Personal Health Tracker</p>
            </div>
            <div className="flex flex-col items-center text-center">
              <h4 className="font-semibold mb-4 text-white">Navigation</h4>
              <ul className="space-y-2 text-sm text-purple-200 flex flex-col items-center text-center">
                <li><Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link></li>
                <li><Link href="/tracker" className="hover:text-white transition-colors">Symptom Tracker</Link></li>
                <li><Link href="/diet" className="hover:text-white transition-colors">Diet Management</Link></li>
                <li><Link href="/reports" className="hover:text-white transition-colors">Lab Results & Reports</Link></li>
              </ul>
            </div>
            <div className="flex flex-col items-center text-center">
              <h4 className="font-semibold mb-4 text-white">Privacy & Legal</h4>
              <ul className="space-y-2 text-sm text-purple-200 flex flex-col items-center text-center">
                <li><Link href="/hipaa" className="hover:text-white transition-colors">HIPAA Compliance</Link></li>
                <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
              </ul>
            </div>
            <div className="flex flex-col items-center text-center">
              <h4 className="font-semibold mb-4 text-white">Contact Information</h4>
              <div className="text-sm text-purple-200 space-y-1 flex flex-col items-center text-center">
                <p>hitanmaykirani@gmail.com</p>
                <p>atul.kuchi@gmail.com</p>
                <p className="text-xs text-purple-300 pt-1">Cumming, Georgia</p>
              </div>
            </div>
          </div>
          <div className="border-t border-purple-800 pt-8 text-center">
            <p className="text-xs text-purple-300">
              © {new Date().getFullYear()} Flare to Care. 100% On-Device Personal Health Tracker.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
