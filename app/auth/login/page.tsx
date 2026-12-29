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
import { Eye, EyeOff, Lock, CheckCircle2, AlertCircle, ArrowRight } from "lucide-react"

export default function LoginPage() {
  const router = useRouter()
  const [passcode, setPasscode] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    try {
      const savedPasscode = localStorage.getItem("ftc_local_passcode")
      if (savedPasscode && savedPasscode !== passcode) {
        setError("Incorrect local device passcode. Please try again or reset your local data.")
        return
      }
      setSuccess("Local workspace unlocked. Redirecting to your Health Dashboard...")
      setTimeout(() => {
        router.push("/dashboard")
      }, 700)
    } catch {
      router.push("/dashboard")
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Header />

      <main className="flex-1 flex items-center justify-center py-12 px-4">
        <div className="editorial-card w-full max-w-md p-6 sm:p-8 space-y-6">
          <div className="space-y-2 border-b border-border pb-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4c1d95] dark:text-[#d9c8fa]">
              <Lock className="h-3.5 w-3.5" />
              100% On-Device Access
            </div>
            <h1 className="font-editorial text-2xl sm:text-3xl text-foreground">Unlock Local Workspace</h1>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Flare to Care requires zero cloud accounts. If you configured an optional local passcode on this browser,
              enter it below, or continue directly to your dashboard.
            </p>
          </div>

          <form onSubmit={handleUnlock} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="local-passcode" className="text-xs font-semibold text-foreground">
                Local Browser Passcode
              </Label>
              <div className="relative">
                <Input
                  id="local-passcode"
                  type={showPassword ? "text" : "password"}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter optional local passcode..."
                  className="pr-10 bg-background text-sm"
                  required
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
              Unlock Local Profile
            </Button>
          </form>

          <div className="pt-4 border-t border-border space-y-3 text-center">
            <Button asChild variant="outline" className="w-full bg-background text-xs font-semibold">
              <Link href="/dashboard">
                Continue Directly to Dashboard (No Passcode Needed)
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Link>
            </Button>
            <p className="text-xs text-muted-foreground">
              Want to set up a local passcode &amp; consent profile?{" "}
              <Link href="/auth/sign-up" className="text-[#4c1d95] dark:text-[#d9c8fa] font-semibold hover:underline">
                Configure Local Profile
              </Link>
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
