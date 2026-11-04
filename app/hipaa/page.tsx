"use client"

import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { Button } from "@/components/ui/button"
import { Printer, Trash2 } from "lucide-react"

export default function HIPAAPage() {
  const triggerDataErasure = () => {
    window.dispatchEvent(new CustomEvent("open-data-erasure-modal"))
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Header />

      <main className="flex-1 py-10 md:py-14">
        <div className="container mx-auto px-4 md:px-8 max-w-4xl space-y-10">
          {/* Editorial Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border pb-8">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary">
                <span>Zero-Server PHI Architecture</span>
                <span className="text-muted-foreground">•</span>
                <span className="text-muted-foreground font-mono">Last Updated: October 2026</span>
              </div>
              <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl text-foreground">
                HIPAA &amp; On-Device Security Statement
              </h1>
              <p className="text-sm text-muted-foreground">
                Effective Date: October 7, 2025 • Last Updated: October 17, 2026 • Cumming, Georgia
              </p>
            </div>

            <div className="flex items-center gap-2 no-print">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => window.print()}
                className="bg-card text-xs font-semibold"
              >
                <Printer className="h-3.5 w-3.5 mr-1.5" />
                Print Statement
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={triggerDataErasure}
                className="text-xs font-semibold"
              >
                <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                Erase Local Data
              </Button>
            </div>
          </div>

          {/* Architectural Cards */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="editorial-card p-6 space-y-3">
              <span className="font-mono text-xs font-semibold text-primary">ARCHITECTURE 01</span>
              <h2 className="font-editorial text-xl text-foreground">
                100% On-Device Storage (localStorage / sessionStorage)
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Instead of transmitting your symptom logs, diet entries, medication schedules, or lab results to a
                central cloud database, all tracking history and custom OCR trigger blocklists are saved directly inside
                your browser&apos;s local storage sandbox.
              </p>
            </div>

            <div className="editorial-card p-6 space-y-3">
              <span className="font-mono text-xs font-semibold text-primary">ARCHITECTURE 02</span>
              <h2 className="font-editorial text-xl text-foreground">
                Zero Server Transmission of Health Records
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Because no sensitive symptom logs, lab markers, or camera frames leave your device or touch a backend
                database, no Protected Health Information (PHI) is ever stored on third-party servers.
              </p>
            </div>
          </div>

          <div className="editorial-card p-6 sm:p-8 space-y-6 text-sm leading-relaxed text-muted-foreground">
            <section className="space-y-2">
              <h2 className="font-editorial text-2xl text-foreground">
                Why Data Does Not Transfer Automatically Across Devices
              </h2>
              <p>
                <strong className="text-foreground">Browser Sandboxing:</strong> On-device storage is strictly isolated
                to the specific web browser and physical device where you recorded your logs (for example, Safari on
                your iPhone maintains a completely separate storage sandbox from Chrome on your laptop).
              </p>
              <p>
                <strong className="text-foreground">Zero Cloud Sync Trade-Off:</strong> You gain 0ms local read/write
                speed, offline reliability, and total protection against server data breaches, while keeping full
                custody of your health history on your personal device.
              </p>
            </section>

            <section className="space-y-2 border-t border-border pt-6">
              <h2 className="font-editorial text-2xl text-foreground">
                Data Ownership &amp; Immediate Erasure
              </h2>
              <p>
                You retain 100% ownership of all entries stored in your browser:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Symptom logs, pain ratings, and flare notes</li>
                <li>Color Diet meal logs and personal food tolerance lists</li>
                <li>Biologic infusion schedules and medication reminders</li>
                <li>Laboratory biomarkers (CRP, Fecal Calprotectin, ESR, Hemoglobin, Albumin)</li>
                <li>Custom OCR Trigger Blocklist ingredients</li>
              </ul>
            </section>

            <section className="space-y-2 border-t border-border pt-6">
              <h2 className="font-editorial text-2xl text-foreground">
                Informational Tool &amp; HIPAA Status
              </h2>
              <p>
                <strong className="text-foreground">Not a Covered Healthcare Entity:</strong> Flare to Care is an independent, self-guided educational and symptom-tracking utility designed for personal wellness and lifestyle support. Flare to Care is not a healthcare provider, covered entity, or business associate as defined under the Health Insurance Portability and Accountability Act (HIPAA, 45 CFR § 160.103).
              </p>
              <p>
                <strong className="text-foreground">Zero Protected Health Information (PHI) Transmission:</strong> Because Flare to Care does not transmit, ingest, or store personal symptom logs, lab results, or medical histories on external servers, no PHI is created, maintained, or transferred across our backend systems. Non-health auxiliary features (such as geographic restroom directory lookups) operate statelessly without any connection to your personal health entries.
              </p>
            </section>

            <section className="space-y-2 border-t border-border pt-6">
              <h2 className="font-editorial text-2xl text-foreground">Contact Information</h2>
              <div className="text-foreground font-medium space-y-1">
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
