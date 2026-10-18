"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Eye, EyeOff, ShieldCheck, CheckCircle2, AlertCircle, ArrowRight } from "lucide-react"

export default function SignUpPage() {
  const router = useRouter()
  const [displayName, setDisplayName] = useState("")
  const [passcode, setPasscode] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [ageConsent, setAgeConsent] = useState(false)
  const [privacyConsent, setPrivacyConsent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const handleSaveLocalProfile = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    if (!ageConsent) {
      setError("Please confirm that you meet the 13+ age requirement (or have parental supervision) to continue.")
      return
    }

    if (!privacyConsent) {
      setError("Please acknowledge the On-Device Privacy Policy and Terms of Service to continue.")
      return
    }

    try {
      if (displayName.trim()) {
        localStorage.setItem("ftc_local_display_name", displayName.trim())
      }
      if (passcode.trim()) {
        localStorage.setItem("ftc_local_passcode", passcode.trim())
      }
      localStorage.setItem("ftc_local_storage_consent", "accepted")
      localStorage.setItem("ftc_age_consent_verified", "true")

      setSuccess("On-device preferences saved strictly in your browser. Redirecting to Dashboard...")
      setTimeout(() => {
        router.push("/dashboard")
      }, 800)
    } catch {
      router.push("/dashboard")
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Header />

      <main className="flex-1 flex items-center justify-center py-12 px-4">
        <div className="editorial-card w-full max-w-lg p-6 sm:p-8 space-y-6">
          <div className="space-y-2 border-b border-border pb-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-primary">
              <ShieldCheck className="h-3.5 w-3.5" />
              Zero Cloud Storage • Local Profile Setup
            </div>
            <h1 className="font-editorial text-2xl sm:text-3xl text-foreground">
              Configure On-Device Profile &amp; Consents
            </h1>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Your nickname and optional passcode are stored exclusively in this browser&apos;s{" "}
              <code className="px-1 py-0.5 bg-secondary rounded">localStorage</code> and are never sent to any external
              server.
            </p>
          </div>

          <form onSubmit={handleSaveLocalProfile} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="local-name" className="text-xs font-semibold text-foreground">
                Local Display Name (Optional, For Printed Reports)
              </Label>
              <Input
                id="local-name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g., Alex M."
                className="bg-background text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="signup-passcode" className="text-xs font-semibold text-foreground">
                Optional Local Passcode
              </Label>
              <div className="relative">
                <Input
                  id="signup-passcode"
                  type={showPassword ? "text" : "password"}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Create an optional local passcode..."
                  className="pr-10 bg-background text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Mandatory Consent Checkboxes (Video 4 #6 & #17) */}
            <div className="space-y-3 pt-2">
              <label className="flex items-start gap-2.5 cursor-pointer text-xs text-muted-foreground leading-relaxed">
                <input
                  type="checkbox"
                  checked={ageConsent}
                  onChange={(e) => setAgeConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-border accent-primary shrink-0"
                />
                <span>
                  <strong className="text-foreground">Age Confirmation (COPPA 13+):</strong> I confirm that I am at
                  least 13 years of age, or I am using Flare to Care under the direct supervision and consent of a
                  parent or legal guardian.
                </span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer text-xs text-muted-foreground leading-relaxed">
                <input
                  type="checkbox"
                  checked={privacyConsent}
                  onChange={(e) => setPrivacyConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-border accent-primary shrink-0"
                />
                <span>
                  <strong className="text-foreground">Privacy &amp; Medical Disclaimer Consent:</strong> I have read and
                  agree to the{" "}
                  <Link href="/privacy" className="text-primary underline">
                    Privacy &amp; Local Storage Policy
                  </Link>{" "}
                  and{" "}
                  <Link href="/terms" className="text-primary underline">
                    Terms of Service
                  </Link>
                  , and understand that this tool does not provide medical advice.
                </span>
              </label>
            </div>

            {error && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-900 text-red-700 dark:text-red-300 text-xs flex items-center gap-2"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div
                role="status"
                className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <Button type="submit" className="w-full font-semibold">
              Save On-Device Preferences
            </Button>
          </form>

          <div className="pt-4 border-t border-border space-y-3 text-center">
            <Button asChild variant="outline" className="w-full bg-background text-xs font-semibold">
              <Link href="/dashboard">
                Skip Setup &amp; Go Directly to Dashboard
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Link>
            </Button>
            <p className="text-xs text-muted-foreground">
              Already configured a local passcode?{" "}
              <Link href="/auth/login" className="text-primary font-semibold hover:underline">
                Unlock Local Profile
              </Link>
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
