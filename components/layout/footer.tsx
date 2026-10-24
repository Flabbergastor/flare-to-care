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
    <footer className="border-t-2 border-[#b392f0] dark:border-border bg-[#d9c8fa] dark:bg-[#181326] text-[#120d1d] dark:text-white py-12 mt-auto no-print">
      <div className="container max-w-6xl mx-auto px-4 md:px-8 text-center">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8 text-center justify-items-center">
          {/* Column 1: Brand & Seamless Logo */}
          <div className="flex flex-col items-center text-center max-w-xs">
            <Link href="/" className="mb-2 flex justify-center rounded-xl p-1 bg-[#d9c8fa]">
              <Image
                src="/logo.png"
                alt="Flare to Care Logo"
                width={200}
                height={80}
                className="h-18 w-auto"
              />
            </Link>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-secondary text-[#120d1d] dark:text-[#d9c8fa] text-xs font-bold border border-[#9f7aea]">
              <Heart className="h-3 w-3 text-[#4c1d95] dark:text-[#d9c8fa] fill-current" />
              Your Partner in Remission
            </span>
          </div>

          {/* Column 2: Tools */}
          <div className="flex flex-col items-center text-center">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#120d1d] dark:text-white mb-3">
              Tools
            </h4>
            <ul className="space-y-2 text-sm text-[#120d1d] dark:text-white flex flex-col items-center text-center font-semibold">
              <li>
                <Link href="/dashboard" className="hover:underline">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link href="/restrooms" className="hover:underline">
                  Restroom Finder
                </Link>
              </li>
              <li>
                <Link href="/tracker" className="hover:underline">
                  Symptom Tracker
                </Link>
              </li>
              <li>
                <Link href="/diet" className="hover:underline">
                  Color Diet
                </Link>
              </li>
              <li>
                <Link href="/scanner" className="hover:underline">
                  Label Scanner
                </Link>
              </li>
              <li>
                <Link href="/compiler" className="hover:underline">
                  Recipe Swapper
                </Link>
              </li>
              <li>
                <Link href="/reports" className="hover:underline">
                  Lab Reports
                </Link>
              </li>
              <li>
                <Link href="/resources" className="hover:underline">
                  Resources
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Legal & Data */}
          <div className="flex flex-col items-center text-center">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#120d1d] dark:text-white mb-3">
              Legal &amp; Privacy
            </h4>
            <ul className="space-y-2 text-sm text-[#120d1d] dark:text-white flex flex-col items-center text-center font-semibold">
              <li>
                <Link href="/?home=true" className="hover:underline">
                  Public Overview
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:underline">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:underline">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/hipaa" className="hover:underline">
                  HIPAA &amp; Data Safety
                </Link>
              </li>
              <li className="pt-1">
                <button
                  type="button"
                  onClick={triggerDataErasure}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-red-950/60 border border-red-400 dark:border-red-800 text-xs font-bold text-red-800 dark:text-red-200 hover:bg-red-50 shadow-2xs"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Erase My Data
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Equal-Priority Contact Details */}
          <div className="flex flex-col items-center text-center">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#120d1d] dark:text-white mb-3">
              Contact Us
            </h4>
            <ul className="space-y-2 text-sm text-[#120d1d] dark:text-white flex flex-col items-center text-center font-semibold">
              {["hitanmaykirani@gmail.com", "atul.kuchi@gmail.com"].map((email) => (
                <li key={email} className="flex items-center justify-center gap-1.5">
                  <a href={`mailto:${email}`} className="hover:underline font-bold">
                    {email}
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy(email)}
                    aria-label={`Copy ${email}`}
                    title={`Copy ${email}`}
                    className="p-1 rounded-md bg-white dark:bg-secondary hover:bg-[#faf7ff] text-[#120d1d] dark:text-white border border-[#9f7aea]"
                  >
                    {copiedEmail === email ? (
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </li>
              ))}
              <li className="text-xs font-bold text-[#120d1d] dark:text-white pt-1">
                Cumming, Georgia
              </li>
              <li className="pt-1">
                <Link
                  href="/about"
                  className="inline-flex items-center px-3 py-1 rounded-full bg-[#120d1d] text-[#d9c8fa] dark:bg-[#d9c8fa] dark:text-[#120d1d] text-xs font-bold hover:opacity-90"
                >
                  About Us →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Concise Medical Disclaimer & Copyright (Strictly Center-Aligned) */}
        <div className="border-t border-[#b392f0] dark:border-border pt-6 flex flex-col items-center text-center space-y-3">
          <div className="p-3.5 bg-white dark:bg-secondary border-2 border-[#9f7aea] dark:border-border rounded-xl max-w-xl mx-auto shadow-2xs">
            <p className="text-xs text-[#120d1d] dark:text-white text-center font-bold">
              For personal tracking only. Stores no personal data on servers and does not provide medical advice.
            </p>
          </div>
          <p className="text-xs font-bold text-[#120d1d] dark:text-white text-center">
            © {new Date().getFullYear()} Flare to Care • Cumming, Georgia
          </p>
        </div>
      </div>
    </footer>
  )
}
