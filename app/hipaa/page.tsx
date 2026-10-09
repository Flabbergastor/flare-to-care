import Link from "next/link"
import { ArrowLeft, ShieldCheck, HardDrive, Lock, RefreshCw, Zap } from "lucide-react"

export default function HIPAAPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center text-sm font-medium text-purple-600 hover:text-purple-700 gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </div>
        <h1 className="text-4xl font-bold mb-4 text-gray-900 text-center">HIPAA Compliance & Privacy Statement</h1>
        <p className="text-center text-gray-600 mb-8">Effective Date: October 7, 2025</p>

        {/* 1. How It Works (Privacy & HIPAA Compliance) */}
        <div className="bg-purple-50 border-2 border-purple-300 rounded-lg p-6 mb-8 shadow-sm">
          <h2 className="text-2xl font-bold mb-4 text-purple-950 flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-purple-600" />
            1. How It Works (Privacy & HIPAA Compliance)
          </h2>
          <div className="space-y-4">
            <div className="bg-white border border-purple-200 rounded-lg p-4">
              <h3 className="font-semibold text-lg text-gray-900 mb-2 flex items-center gap-2">
                <HardDrive className="h-5 w-5 text-purple-600" />
                100% On-Device Storage (sessionStorage / localStorage)
              </h3>
              <p className="text-gray-700 leading-relaxed">
                Instead of sending your typed symptom logs, diet entries, medication schedules, or lab results to a central server or cloud database, all tracking history and cached entries are saved directly in your browser's private local storage engine.
              </p>
            </div>

            <div className="bg-white border border-purple-200 rounded-lg p-4">
              <h3 className="font-semibold text-lg text-gray-900 mb-2 flex items-center gap-2">
                <Lock className="h-5 w-5 text-purple-600" />
                Zero Health Data on Servers (HIPAA Compliant)
              </h3>
              <p className="text-gray-700 leading-relaxed">
                Because no sensitive symptom logs, lab results, or health-related user actions leave your device or touch a backend server, no Protected Health Information (PHI) is ever transmitted, logged, or exposed to third-party databases. This makes the system inherently private, cookie-free, and HIPAA-compliant by design.
              </p>
            </div>
          </div>
        </div>

        {/* 2. Why Data Doesn't Transfer Across Devices (The Trade-off) */}
        <div className="bg-amber-50 border-2 border-amber-300 rounded-lg p-6 mb-8 shadow-sm">
          <h2 className="text-2xl font-bold mb-4 text-amber-950 flex items-center gap-2">
            <RefreshCw className="h-6 w-6 text-amber-600" />
            2. Why Data Doesn't Transfer Across Devices (The Trade-off)
          </h2>
          <div className="space-y-4">
            <div className="bg-white border border-amber-200 rounded-lg p-4">
              <h3 className="font-semibold text-lg text-gray-900 mb-2">Browser Sandboxing</h3>
              <p className="text-gray-700 leading-relaxed">
                On-device storage is strictly isolated to the specific web browser and physical device where you performed the action (for example, Safari on your iPhone has a completely separate storage sandbox from Chrome on your computer).
              </p>
            </div>

            <div className="bg-white border border-amber-200 rounded-lg p-4">
              <h3 className="font-semibold text-lg text-gray-900 mb-2">No Central Sync Server</h3>
              <p className="text-gray-700 leading-relaxed">
                Since there is no cloud database tracking your account or storing your health logs across the network (which would require storing user data on a server and managing HIPAA compliance scopes), Device B (e.g., your phone) has no way to read or fetch the private local data stored on Device A (e.g., your laptop).
              </p>
            </div>
          </div>
        </div>

        {/* Summary Card */}
        <div className="bg-green-50 border-2 border-green-300 rounded-lg p-6 mb-8 shadow-sm">
          <h2 className="text-xl font-bold mb-2 text-green-950 flex items-center gap-2">
            <Zap className="h-5 w-5 text-green-600" />
            Summary
          </h2>
          <p className="text-gray-800 leading-relaxed font-medium">
            You get 0ms instant performance, offline accessibility, and complete privacy guarantees on your current device, but your tracking history remains private to that specific device and browser.
          </p>
        </div>

        {/* General Policy Sections */}
        <div className="bg-white rounded-lg shadow-lg p-8 space-y-6 text-gray-800 border border-purple-100">
          <section>
            <h2 className="text-2xl font-bold mb-3 text-gray-900">Protected Health Information (PHI) & Ownership</h2>
            <p className="leading-relaxed mb-3">You retain 100% ownership of your health logs. All entries remain strictly on your local device:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Symptom logs and health status</li>
              <li>Dietary intake and food tolerances</li>
              <li>Medication schedules and infusion dates</li>
              <li>Laboratory test results (CRP, fecal calprotectin, etc.)</li>
              <li>Medical reports generated for your healthcare providers</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3 text-gray-900">Contact Information</h2>
            <p className="leading-relaxed">
              <strong className="text-gray-900">Privacy Officer:</strong> hitanmaykirani@gmail.com
              <br />
              <strong className="text-gray-900">Support:</strong> atul.kuchi@gmail.com
              <br />
              <strong className="text-gray-900">Location:</strong> Cumming, Georgia
            </p>
          </section>
        </div>

        {/* Final Disclaimer */}
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-6 mt-8">
          <p className="text-gray-800 leading-relaxed text-center">
            <strong className="text-gray-900">
              By using Flare to Care, your health data remains 100% private to your browser and device.
            </strong>{" "}
            This tool is for personal tracking purposes only, stores no server data, and does not provide medical advice.
          </p>
        </div>
      </div>
    </div>
  )
}
