"use client"

import Link from "next/link"
import Image from "next/image"
import { useState } from "react"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { Button } from "@/components/ui/button"
import { Copy, Check, ArrowRight } from "lucide-react"

export default function AboutPage() {
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null)

  const handleCopy = (email: string) => {
    navigator.clipboard.writeText(email)
    setCopiedEmail(email)
    setTimeout(() => setCopiedEmail(null), 2000)
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Header />

      <main className="flex-1 py-10 md:py-14">
        <div className="container mx-auto px-4 md:px-8 max-w-4xl space-y-8">
          {/* High-Contrast #d9c8fa Header with Seamless Logo */}
          <div className="lavender-hero-banner p-8 text-center space-y-3">
            <div className="flex justify-center mb-1">
              <Image
                src="/logo.png"
                alt="Flare to Care Logo"
                width={240}
                height={100}
                className="h-22 w-auto rounded-xl bg-[#d9c8fa] p-1"
              />
            </div>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-white text-[#120d1d] text-xs font-extrabold border-2 border-[#120d1d]/15">
              Cumming, Georgia • Founded October 2025
            </span>
            <h1 className="font-editorial text-4xl sm:text-5xl">About Flare to Care</h1>
            <p className="text-sm sm:text-base font-semibold max-w-xl mx-auto">
              A free, private toolkit helping people with Crohn&apos;s and Colitis scan labels, swap recipes, find restrooms, and track daily gut health.
            </p>
          </div>

          {/* 3 Concise Cards */}
          <div className="grid md:grid-cols-3 gap-5">
            <div className="editorial-card p-5 space-y-2">
              <h2 className="font-editorial text-xl text-foreground">Private by Default</h2>
              <p className="text-xs sm:text-sm text-foreground font-medium leading-snug">
                Your symptom logs, meal records, and lab results stay on your own device — no accounts required.
              </p>
            </div>

            <div className="editorial-card p-5 space-y-2">
              <h2 className="font-editorial text-xl text-foreground">15% Research Pledge</h2>
              <p className="text-xs sm:text-sm text-foreground font-medium leading-snug">
                Every tool is 100% free. From our community fundraising campaigns, 15% of proceeds are donated to IBD research charities.
              </p>
            </div>

            <div className="editorial-card p-5 space-y-2">
              <h2 className="font-editorial text-xl text-foreground">Built for Daily Life</h2>
              <p className="text-xs sm:text-sm text-foreground font-medium leading-snug">
                Designed in Cumming, Georgia to make grocery shopping, cooking, doctor visits, and restroom access simpler.
              </p>
            </div>
          </div>

          {/* Equal-Priority Contact Information */}
          <div className="editorial-card p-6 sm:p-8 text-center space-y-5">
            <div className="space-y-1">
              <h2 className="font-editorial text-2xl sm:text-3xl text-foreground">Contact Us</h2>
              <p className="text-xs sm:text-sm text-foreground font-semibold">
                Cumming, Georgia
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-xl mx-auto">
              {["hitanmaykirani@gmail.com", "atul.kuchi@gmail.com"].map((email) => (
                <div
                  key={email}
                  className="flex items-center justify-between gap-2.5 px-4 py-2.5 rounded-xl border-2 border-border bg-secondary w-full sm:w-auto"
                >
                  <a href={`mailto:${email}`} className="text-sm font-extrabold text-foreground hover:underline">
                    {email}
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy(email)}
                    className="inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-1 rounded-lg bg-card border border-border hover:bg-[#d9c8fa] hover:text-[#120d1d] text-foreground"
                    aria-label={`Copy ${email}`}
                  >
                    {copiedEmail === email ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>

            <div className="pt-1">
              <Button asChild className="font-extrabold rounded-xl">
                <Link href="/dashboard">
                  Open Dashboard
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
