"use client"

import Link from "next/link"
import Image from "next/image"
import { useState } from "react"
import { Copy, Check, Trash2, Heart } from "lucide-react"

export function Footer() {
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null)

  const handleCopy = (email: string) => {
    navigator.clipboard.writeText(email)
    setCopiedEmail(email)
    setTimeout(() => setCopiedEmail(null), 2000)
  }

  const triggerDataErasure = () => {
    window.dispatchEvent(new CustomEvent("open-data-erasure-modal"))
  }

  return (
    <footer className="border-t-2 border-[#b392f0] dark:border-border bg-[#d9c8fa] dark:bg-[#181326] text-[#120d1d] dark:text-white py-10 mt-auto no-print">
      <div className="container max-w-6xl mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 min-[861px]:grid-cols-12 gap-8 mb-8 items-start">
          <div className="min-[861px]:col-span-4 flex flex-col items-start space-y-3">
            <Link href="/" className="inline-flex rounded-xl p-1 bg-[#d9c8fa]">
              <Image
                src="/logo.png"
                alt="Flare to Care Logo"
                width={200}
                height={80}
                className="h-16 w-auto"
              />
            </Link>
            <p className="text-sm font-semibold text-[#120d1d] dark:text-white max-w-xs leading-snug">
              Free, private tools for managing Crohn&apos;s disease and Ulcerative Colitis. Built in Cumming, Georgia.
            </p>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-secondary text-[#120d1d] dark:text-[#d9c8fa] text-xs font-bold border border-[#9f7aea]">
              <Heart className="h-3 w-3 text-[#4c1d95] dark:text-[#d9c8fa] fill-current" />
              Your Partner in Remission
            </span>
          </div>

          <div className="min-[861px]:col-span-4 space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#120d1d] dark:text-white">
              Tools
            </h4>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-[#120d1d] dark:text-white font-semibold">
              <li>
                <Link href="/dashboard" className="hover:underline inline-flex items-center max-[560px]:min-h-[44px]">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link href="/directory" className="hover:underline inline-flex items-center max-[560px]:min-h-[44px]">
                  Care Directory
                </Link>
              </li>
              <li>
                <Link href="/scanner" className="hover:underline inline-flex items-center max-[560px]:min-h-[44px]">
                  Label Scanner
                </Link>
              </li>
              <li>
                <Link href="/compiler" className="hover:underline inline-flex items-center max-[560px]:min-h-[44px]">
                  Recipe Swapper
                </Link>
              </li>
              <li>
                <Link href="/tracker" className="hover:underline inline-flex items-center max-[560px]:min-h-[44px]">
                  Symptom Tracker
                </Link>
              </li>
              <li>
                <Link href="/diet" className="hover:underline inline-flex items-center max-[560px]:min-h-[44px]">
                  Color Diet
                </Link>
              </li>
              <li>
                <Link href="/reports" className="hover:underline inline-flex items-center max-[560px]:min-h-[44px]">
                  Lab Reports
                </Link>
              </li>
              <li>
                <Link href="/resources" className="hover:underline inline-flex items-center max-[560px]:min-h-[44px]">
                  Trigger Guide
                </Link>
              </li>
            </ul>
          </div>

          <div className="min-[861px]:col-span-4 space-y-5">
            <div className="space-y-2">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#120d1d] dark:text-white">
                Contact
              </h4>
              <ul className="space-y-1.5 text-sm text-[#120d1d] dark:text-white font-semibold">
                {["hitanmaykirani@gmail.com", "atul.kuchi@gmail.com"].map((email) => (
                  <li key={email} className="flex items-center gap-2">
                    <a href={`mailto:${email}`} className="hover:underline font-bold break-all">
                      {email}
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(email)}
                      aria-label={`Copy ${email}`}
                      title={`Copy ${email}`}
                      className="h-11 w-11 sm:h-8 sm:w-8 inline-flex items-center justify-center rounded-md bg-white dark:bg-secondary hover:bg-[#faf7ff] text-[#120d1d] dark:text-white border border-[#9f7aea] shrink-0"
                    >
                      {copiedEmail === email ? (
                        <Check className="h-3.5 w-3.5 text-emerald-700" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-bold text-[#120d1d] dark:text-white">
              <Link href="/about" className="hover:underline inline-flex items-center max-[560px]:min-h-[44px]">
                About Us
              </Link>
              <Link href="/privacy" className="hover:underline inline-flex items-center max-[560px]:min-h-[44px]">
                Privacy Policy
              </Link>
              <Link href="/terms" className="hover:underline inline-flex items-center max-[560px]:min-h-[44px]">
                Terms
              </Link>
              <Link href="/hipaa" className="hover:underline inline-flex items-center max-[560px]:min-h-[44px]">
                HIPAA &amp; Safety
              </Link>
              <button
                type="button"
                onClick={triggerDataErasure}
                className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-1 max-[560px]:min-h-[44px] rounded-full bg-white dark:bg-red-950/60 border border-red-400 dark:border-red-800 text-xs font-bold text-red-800 dark:text-red-200 hover:bg-red-50 shadow-2xs"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Erase My Data
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-[#b392f0] dark:border-border pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-[#120d1d] dark:text-white font-semibold leading-relaxed">
            For personal tracking only. Stores no personal health data on servers and does not provide medical advice.
          </p>
          <p className="text-xs font-bold text-[#120d1d] dark:text-white whitespace-nowrap">
            © {new Date().getFullYear()} Flare to Care
          </p>
        </div>
      </div>
    </footer>
  )
}
