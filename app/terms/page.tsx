"use client"

import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { Button } from "@/components/ui/button"
import { Printer, AlertTriangle } from "lucide-react"

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Header />

      <main className="flex-1 py-10 md:py-14">
        <div className="container mx-auto px-4 md:px-8 max-w-4xl space-y-10">
          {/* Editorial Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border pb-8">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary">
                <span>Terms of Service &amp; Clinical Disclaimers</span>
                <span className="text-muted-foreground">•</span>
                <span className="text-muted-foreground font-mono">Last Updated: October 2026</span>
              </div>
              <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl text-foreground">Terms of Service</h1>
              <p className="text-sm text-muted-foreground">
                Effective Date: October 7, 2025 • Last Updated: October 17, 2026 • Cumming, Georgia
              </p>
            </div>

            <div className="no-print">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => window.print()}
                className="bg-card text-xs font-semibold"
              >
                <Printer className="h-3.5 w-3.5 mr-1.5" />
                Print Terms
              </Button>
            </div>
          </div>

          <div className="editorial-card p-6 sm:p-8 space-y-8 text-sm leading-relaxed text-muted-foreground">
            <section className="space-y-3">
              <h2 className="font-editorial text-2xl text-foreground">
                1. Medical Disclaimer &amp; No Unsupported Clinical Claims
              </h2>
              <p>
                Flare to Care is an <strong className="text-foreground">educational and personal organization utility</strong>{" "}
                designed to help individuals record daily symptoms, categorize meals, scan ingredient labels, and
                explore low-FODMAP culinary substitutions. Flare to Care is{" "}
                <strong className="text-foreground">NOT a medical device</strong> and is{" "}
                <strong className="text-foreground">NOT a substitute</strong> for professional medical advice, clinical
                diagnosis, or gastroenterological treatment.
              </p>
              <p>
                Neither the On-Device OCR Trigger Scanner nor the Culinary Compiler guarantees that a food product or
                recipe is free of allergens, gluten, emulsifiers, or IBD triggers. Always inspect physical product
                packaging directly and consult your physician or registered dietitian before changing your diet or
                medication regimen.
              </p>
              <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-900 text-red-900 dark:text-red-200 flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm font-semibold">
                  EMERGENCY WARNING: If you are experiencing severe abdominal pain, high fever, significant rectal
                  bleeding, or a medical emergency, call 911 or proceed to the nearest emergency department immediately.
                </p>
              </div>
            </section>

            <section className="space-y-2">
              <h2 className="font-editorial text-2xl text-foreground">2. No Doctor-Patient Relationship</h2>
              <p>
                Use of Flare to Care does <strong className="text-foreground">NOT establish a doctor-patient or dietitian-patient relationship</strong>.
                Never disregard professional medical advice or delay seeking medical care because of information read or
                generated within this application.
              </p>
            </section>

            <section id="financial-policy" className="space-y-2 scroll-mt-24">
              <h2 className="font-editorial text-2xl text-foreground">
                3. Zero-Fee Service, Refund Policy &amp; Charitable Transparency
              </h2>
              <p>
                <strong className="text-foreground">100% Free Web Application (Zero Hidden Fees):</strong> Access to all
                Flare to Care web tools (Dashboard, Symptom Tracker, Color Diet, On-Device OCR Trigger Scanner, Culinary
                Compiler, Lab Reports, and Educational Resources) is completely free of charge. We do not charge
                subscription fees, in-app purchases, or paywall fees on this website; therefore, no billing disputes or
                software subscription refunds apply.
              </p>
              <p>
                <strong className="text-foreground">Social Enterprise &amp; 15% Donation Commitment:</strong> Established
                October 7, 2025 in Cumming, Georgia, Flare to Care pledges 15% of net proceeds from any community
                awareness or sponsorship initiatives directly to Crohn&apos;s and Colitis research charities.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-editorial text-2xl text-foreground">
                4. Intellectual Property, Open-Source &amp; Font Licensing
              </h2>
              <p>
                All interface typography (<code className="text-xs">Plus Jakarta Sans</code>,{" "}
                <code className="text-xs">Newsreader</code>, and <code className="text-xs">JetBrains Mono</code>) is
                licensed under the SIL Open Font License (OFL) via Google Fonts. Icons are provided under the ISC/MIT
                License via Lucide, and client-side optical character recognition is powered by Apache-2.0 licensed
                Tesseract.js.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-editorial text-2xl text-foreground">
                5. Age Eligibility &amp; Parental Supervision
              </h2>
              <p>
                By using this platform, you affirm that you are at least 13 years of age or are using the platform with
                the supervision and consent of a parent or legal guardian.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-editorial text-2xl text-foreground">6. Governing Law &amp; Jurisdiction</h2>
              <p>
                These Terms of Service are governed by and construed in accordance with the laws of the{" "}
                <strong className="text-foreground">State of Georgia</strong>, with venue located in{" "}
                <strong className="text-foreground">Forsyth County / Cumming, Georgia</strong>.
              </p>
            </section>

            <section className="space-y-2 border-t border-border pt-6">
              <h2 className="font-editorial text-2xl text-foreground">7. Contact Information</h2>
              <p>For questions regarding these Terms of Service, contact:</p>
              <div className="text-foreground font-medium space-y-1 pt-1">
                <p>
                  <a href="mailto:hitanmaykirani@gmail.com" className="hover:underline">
                    hitanmaykirani@gmail.com
                  </a>
                </p>
                <p>
                  <a href="mailto:atul.kuchi@gmail.com" className="hover:underline">
                    atul.kuchi@gmail.com
                  </a>
                </p>
                <p className="text-xs text-muted-foreground pt-1">Location: Cumming, Georgia</p>
              </div>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
