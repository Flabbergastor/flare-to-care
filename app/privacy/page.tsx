"use client"

import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { Button } from "@/components/ui/button"
import { Trash2, Printer, ShieldCheck } from "lucide-react"

export default function PrivacyPage() {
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
                <span>Privacy, Cookie &amp; Data Protection Policy</span>
                <span className="text-muted-foreground">•</span>
                <span className="text-muted-foreground font-mono">Last Updated: October 2026</span>
              </div>
              <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl text-foreground">Privacy Policy</h1>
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
                Print Policy
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={triggerDataErasure}
                className="text-xs font-semibold"
              >
                <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                Erase My Local Data
              </Button>
            </div>
          </div>

          {/* Policy Sections */}
          <div className="editorial-card p-6 sm:p-8 space-y-8 text-sm leading-relaxed text-muted-foreground">
            <section className="space-y-2">
              <h2 className="font-editorial text-2xl text-foreground">1. Zero-Cloud Data Collection Architecture</h2>
              <p>
                Flare to Care is engineered as a <strong className="text-foreground">100% client-side application</strong>.
                We do not operate cloud user databases, analytics telemetry servers, or remote health record storage.
                Any information you enter into the platform — including symptom logs, pain scores, Color Diet meals,
                biologic infusion dates, laboratory test values, and custom OCR trigger blocklists — remains strictly on
                your physical device inside your web browser&apos;s <code className="px-1 py-0.5 bg-secondary rounded text-foreground">localStorage</code>.
              </p>
            </section>

            <section id="cookies" className="space-y-2 scroll-mt-24">
              <h2 className="font-editorial text-2xl text-foreground">
                2. Cookie &amp; Browser Local Storage Policy
              </h2>
              <p>
                <strong className="text-foreground">Zero Advertising or Third-Party Tracking Cookies:</strong> Flare to
                Care does not set third-party advertising, behavioral profiling, or cross-site tracking cookies.
              </p>
              <ul className="list-disc pl-5 space-y-1.5 pt-1">
                <li>
                  <strong className="text-foreground">Functional Browser Storage (<code className="text-xs">localStorage</code>):</strong>{" "}
                  Used exclusively on your device to save your health logs (<code className="text-xs">symptomLogs</code>,{" "}
                  <code className="text-xs">meals</code>, <code className="text-xs">infusions</code>,{" "}
                  <code className="text-xs">labResults</code>), your custom OCR trigger list (
                  <code className="text-xs">trigger_blocklist</code>), theme preference (<code className="text-xs">ftc_theme</code>),
                  and storage notice acknowledgment (<code className="text-xs">ftc_local_storage_consent</code>).
                </li>
                <li>
                  <strong className="text-foreground">Ephemeral Session Storage (<code className="text-xs">sessionStorage</code>):</strong>{" "}
                  Used solely during your active tab session to hold temporary navigation or campaign attribution
                  parameters (<code className="text-xs">ftc_utm_params</code>), which are never transmitted to external
                  analytics providers and are cleared when your browser session closes.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="font-editorial text-2xl text-foreground">
                3. Third-Party APIs, Location Services &amp; Dependency Audit
              </h2>
              <p>
                We audit all external connections and dependencies to guarantee full transparency about when network requests occur and to ensure zero sensitive health data is ever transmitted:
              </p>
              <ul className="list-disc pl-5 space-y-2 pt-1">
                <li>
                  <strong className="text-foreground">Refuge Restrooms Public API (<code className="text-xs">refugerestrooms.org</code>):</strong>{" "}
                  When you search for nearby restrooms using GPS or a specified address, your device queries the public Refuge Restrooms directory using geographic coordinates (latitude and longitude). No personal identifiers, medical logs, or user accounts are attached to these location queries.
                </li>
                <li>
                  <strong className="text-foreground">Geocoding Providers (OpenStreetMap / Google Geocoding):</strong>{" "}
                  When you search near an address in the Restroom Finder, our stateless geocoding routes (<code className="text-xs">/api/geocode</code> and <code className="text-xs">/api/reverse-geocode</code>) convert the street address string to geographic coordinates. These queries do not contain user health logs and are not linked to individual profiles.
                </li>
                <li>
                  <strong className="text-foreground">External Directions (Google Maps):</strong>{" "}
                  Clicking &ldquo;Directions&rdquo; or &ldquo;Google Maps&rdquo; opens an outbound link directly to Google Maps in a new browser tab under Google&apos;s respective Terms of Service and Privacy Policy.
                </li>
                <li>
                  <strong className="text-foreground">Community Database &amp; Cloud Sync (Supabase):</strong>{" "}
                  If you choose to submit a restroom or use cloud bookmarks, the restroom&apos;s location and metadata are saved to our Supabase database. Your personal symptom logs, flare entries, and food diaries are never transmitted to Supabase.
                </li>
                <li>
                  <strong className="text-foreground">On-Device OCR &amp; Document Scanning (Tesseract.js):</strong>{" "}
                  Runs strictly via local WebAssembly inside your browser. Photos of food labels, restaurant menus, and blood work / clinical laboratory reports are processed entirely on your physical device and are never uploaded to Google Cloud Vision, OpenAI, or any remote server.
                </li>
                <li>
                  <strong className="text-foreground">Recipe URL Proxy (<code className="text-xs">/api/parse-recipe</code>):</strong>{" "}
                  When you paste a public food blog URL in the Culinary Compiler, our stateless serverless route fetches only the public HTML of that recipe URL to extract <code className="text-xs">application/ld+json</code> recipe schema. No user identifiers or health records are attached or logged.
                </li>
              </ul>
            </section>

            <section id="data-deletion" className="space-y-3 scroll-mt-24">
              <h2 className="font-editorial text-2xl text-foreground">
                4. Your Right to Access, Export &amp; Instant Data Deletion
              </h2>
              <p>
                Because your data lives in your browser, you have immediate, unconditional control over it at all times:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong className="text-foreground">Instant 1-Click Erasure:</strong> Click the button below (or in
                  the site footer) to permanently wipe all Flare to Care <code className="text-xs">localStorage</code>{" "}
                  and <code className="text-xs">sessionStorage</code> data from your browser.
                </li>
                <li>
                  <strong className="text-foreground">Email &amp; Support Correspondence Deletion:</strong> If you email
                  our team directly, you may include the subject line <strong className="text-foreground">&ldquo;DELETE MY EMAIL THREAD&rdquo;</strong>{" "}
                  or <strong className="text-foreground">&ldquo;UNSUBSCRIBE&rdquo;</strong> at any time to have your correspondence permanently purged.
                </li>
              </ul>
              <div className="pt-2 no-print">
                <Button type="button" variant="destructive" onClick={triggerDataErasure} className="font-semibold">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Erase All My Local Data Now
                </Button>
              </div>
            </section>

            <section id="coppa" className="space-y-2 scroll-mt-24">
              <h2 className="font-editorial text-2xl text-foreground">
                5. Children&apos;s Privacy &amp; Age Consent (COPPA Compliance)
              </h2>
              <p>
                Flare to Care is intended for general audiences aged <strong className="text-foreground">13 and older</strong>{" "}
                (or minors using the platform under the direct supervision and verifiable consent of a parent or legal
                guardian). Because Flare to Care collects zero personal information on external servers, we never
                knowingly collect, store, or transmit personal data from children under 13. Parents or guardians can
                clear local browser data at any time using the 1-Click Erasure button above.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-editorial text-2xl text-foreground">
                6. Unsubscribe &amp; Zero-Spam Communication Policy
              </h2>
              <p>
                Flare to Care does not operate automated marketing mailing lists or newsletters, and we never send
                unsolicited commercial emails. If you initiate direct email contact with us, we only reply to address
                your inquiry and will immediately cease and delete thread records upon request.
              </p>
            </section>

            <section className="space-y-2 border-t border-border pt-6">
              <h2 className="font-editorial text-2xl text-foreground">7. Contact Information</h2>
              <p>
                For privacy inquiries, data deletion assistance, or compliance questions, contact us at:
              </p>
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
