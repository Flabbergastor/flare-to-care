import Link from "next/link"
import Image from "next/image"

export function Footer() {
  return (
    <footer className="border-t border-gray-200 py-12 mt-auto" style={{ backgroundColor: "#9210f0" }}>
      <div className="container max-w-6xl mx-auto px-4 md:px-8">
        <div className="grid md:grid-cols-4 gap-8 mb-8 text-center justify-items-center">
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 flex justify-center">
              <Image src="/logo.png" alt="Flare to Care Logo" width={200} height={80} className="h-16 w-auto" />
            </div>
            <p className="text-sm text-white font-medium">Personal Health Tracker</p>
          </div>

          <div className="flex flex-col items-center text-center">
            <h4 className="font-semibold mb-4 text-white">Product</h4>
            <ul className="space-y-2 text-sm text-gray-200 flex flex-col items-center text-center">
              <li>
                <Link href="/dashboard" className="hover:text-purple-200 transition-colors">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link href="/tracker" className="hover:text-purple-200 transition-colors">
                  Symptom Tracker
                </Link>
              </li>
              <li>
                <Link href="/diet" className="hover:text-purple-200 transition-colors">
                  Diet Management
                </Link>
              </li>
              <li>
                <Link href="/reports" className="hover:text-purple-200 transition-colors">
                  Lab Results
                </Link>
              </li>
              <li>
                <Link href="/resources" className="hover:text-purple-200 transition-colors">
                  Resources
                </Link>
              </li>
            </ul>
          </div>

          <div className="flex flex-col items-center text-center">
            <h4 className="font-semibold mb-4 text-white">Legal</h4>
            <ul className="space-y-2 text-sm text-gray-200 flex flex-col items-center text-center">
              <li>
                <Link href="/terms" className="hover:text-purple-200 transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/hipaa" className="hover:text-purple-200 transition-colors">
                  HIPAA Compliance
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-purple-200 transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          <div className="flex flex-col items-center text-center">
            <h4 className="font-semibold mb-4 text-white">Contact Information</h4>
            <ul className="space-y-2 text-sm text-gray-200 flex flex-col items-center text-center">
              <li>hitanmaykirani@gmail.com</li>
              <li>atul.kuchi@gmail.com</li>
              <li className="pt-2">
                <Link href="/about" className="hover:text-purple-200 transition-colors underline">
                  About Us
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-purple-400 pt-8 text-center">
          <div className="mb-6 p-4 bg-yellow-50 border-2 border-yellow-400 rounded-lg max-w-2xl mx-auto">
            <p className="text-sm text-gray-800 text-center leading-relaxed font-semibold">
              This tool is for personal tracking purposes only, stores no user data, and does not provide medical advice.
            </p>
          </div>
          <p className="text-xs text-gray-200 text-center">
            © {new Date().getFullYear()} Flare to Care. All rights reserved. | Cumming, Georgia
          </p>
        </div>
      </div>
    </footer>
  )
}
