import Link from "next/link"
import Image from "next/image"
import { Heart, Users, Award, ArrowLeft } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center text-sm font-medium text-purple-600 hover:text-purple-700 gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </div>
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <Image src="/logo.png" alt="Flare to Care Logo" width={400} height={300} className="max-w-full h-auto" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">About Flare to Care</h1>
          <p className="text-xl text-purple-600 font-semibold">Personal Health Tracker</p>
        </div>

        <div className="space-y-8">
          <Card className="border-purple-100">
            <CardContent className="pt-6">
              <h2 className="text-2xl font-bold mb-4 text-gray-900 text-center">Our Mission</h2>
              <p className="text-lg text-gray-700 leading-relaxed text-center max-w-3xl mx-auto">
                Flare to Care was created to support individuals living with chronic health conditions. 
                This platform provides comprehensive tools to track symptoms, manage diet, schedule medications, 
                and monitor lab results in one secure place.
              </p>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-purple-100 hover:shadow-lg transition-shadow">
              <CardContent className="pt-6 text-center">
                <Heart className="h-12 w-12 text-purple-600 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-3 text-gray-900">Social Enterprise</h3>
                <p className="text-gray-700 leading-relaxed">
                  We operate on an ad-based revenue model where{" "}
                  <strong className="text-purple-600">15% of net revenue</strong> is donated to health research 
                  organizations for critical patient support.
                </p>
              </CardContent>
            </Card>

            <Card className="border-purple-100 hover:shadow-lg transition-shadow">
              <CardContent className="pt-6 text-center">
                <Users className="h-12 w-12 text-purple-600 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-3 text-gray-900">Community Driven</h3>
                <p className="text-gray-700 leading-relaxed">
                  Built with feedback from the community, patient advocacy groups, and continuous collaboration with 
                  healthcare providers.
                </p>
              </CardContent>
            </Card>

            <Card className="border-purple-100 hover:shadow-lg transition-shadow">
              <CardContent className="pt-6 text-center">
                <Award className="h-12 w-12 text-purple-600 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-3 text-gray-900">Research Support</h3>
                <p className="text-gray-700 leading-relaxed">
                  Supporting health foundations through our donation program established October 7, 2025. 
                  Together, we're working toward better treatments.
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="border-purple-100 bg-purple-50">
            <CardContent className="pt-6">
              <h2 className="text-2xl font-bold mb-4 text-gray-900 text-center">Our Story</h2>
              <p className="text-gray-700 leading-relaxed mb-4 text-center max-w-3xl mx-auto">
                Flare to Care was born from the need for better, more accessible tools to manage complex health conditions. 
                After seeing the difficulties of manual tracking and the struggle to identify patterns, we created a platform 
                to make health organization easy and intuitive.
              </p>
              <p className="text-gray-700 leading-relaxed text-center max-w-3xl mx-auto">
                With a focus on user privacy and data security, we are committed to building simple, effective tracking utilities
                that empower users to manage their daily health journey.
              </p>
            </CardContent>
          </Card>

          <div className="text-center space-y-4">
            <h2 className="text-2xl font-bold text-gray-900">Contact Us</h2>
            <p className="text-gray-700">
              <strong className="text-gray-900">Email:</strong> hitanmaykirani@gmail.com
              <br />
              <strong className="text-gray-900">Support:</strong> atul.kuchi@gmail.com
            </p>
            <p className="text-gray-700">
              <strong className="text-gray-900">Location:</strong> Cumming, Georgia
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
