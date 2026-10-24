"use client"

import type React from "react"
import { useState, useEffect, useMemo } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import {
  Search,
  ArrowUp,
  HelpCircle,
  Trash2,
  Check,
  Copy,
  ShieldCheck,
  X,
  Home,
  LayoutDashboard,
  Activity,
  Utensils,
  Camera,
  ChefHat,
  FileText,
  BookOpen,
  Info,
  AlertTriangle,
  ArrowRight,
  Lock,
  MapPin,
} from "lucide-react"
import { FODMAP_DICTIONARY, DEFAULT_TRIGGER_BLOCKLIST } from "@/lib/fodmapDictionary"
import { MouseEffect } from "@/components/ui/mouse-effect"

interface SearchItem {
  id: string
  title: string
  subtitle: string
  category: "Page" | "FODMAP Swap" | "IBD Trigger"
  href: string
  badge?: string
}

const SITE_PAGES: SearchItem[] = [
  {
    id: "page-home",
    title: "Home",
    subtitle: "Interactive preview, daily gut check-in, and Color Diet overview",
    category: "Page",
    href: "/",
  },
  {
    id: "page-dashboard",
    title: "Health Dashboard",
    subtitle: "Your daily summary of symptoms, meals, infusions, and labs",
    category: "Page",
    href: "/dashboard",
  },
  {
    id: "page-restrooms",
    title: "Restroom Finder",
    subtitle: "Find closest accessible, single-stall, and public restrooms by GPS or address",
    category: "Page",
    href: "/restrooms",
  },
  {
    id: "page-bookmarks",
    title: "Saved Restrooms",
    subtitle: "View your bookmarked restrooms for fast access on the go",
    category: "Page",
    href: "/bookmarks",
  },
  {
    id: "page-add-restroom",
    title: "Add a Restroom",
    subtitle: "Contribute a safe, accessible restroom to the community map",
    category: "Page",
    href: "/restrooms/new",
  },
  {
    id: "page-tracker",
    title: "Symptom & Infusion Tracker",
    subtitle: "Log daily pain, flare notes, and upcoming medication dates",
    category: "Page",
    href: "/tracker",
  },
  {
    id: "page-diet",
    title: "Color Diet Tracker",
    subtitle: "Log Green, Yellow, and White phase meals",
    category: "Page",
    href: "/diet",
  },
  {
    id: "page-scanner",
    title: "Food Label Scanner",
    subtitle: "Snap a photo of any food label or menu to spot hidden triggers",
    category: "Page",
    href: "/scanner",
  },
  {
    id: "page-compiler",
    title: "Gut-Friendly Recipe Swapper",
    subtitle: "Turn any recipe or ingredient list into a gut-safe meal",
    category: "Page",
    href: "/compiler",
  },
  {
    id: "page-reports",
    title: "Lab Results & Doctor Reports",
    subtitle: "Track lab trends and print a 1-page summary for your doctor",
    category: "Page",
    href: "/reports",
  },
  {
    id: "page-resources",
    title: "IBD Food & Trigger Guide",
    subtitle: "Simple guide to food additives, sweeteners, and flare triggers",
    category: "Page",
    href: "/resources",
  },
  {
    id: "page-about",
    title: "About Flare to Care",
    subtitle: "Our mission in Cumming, Georgia and 15% research pledge",
    category: "Page",
    href: "/about",
  },
  {
    id: "page-privacy",
    title: "Privacy & Data Policy",
    subtitle: "How your data stays on your device and 1-click data deletion",
    category: "Page",
    href: "/privacy",
  },
  {
    id: "page-terms",
    title: "Terms of Service",
    subtitle: "Medical disclaimer and free service terms",
    category: "Page",
    href: "/terms",
  },
  {
    id: "page-hipaa",
    title: "HIPAA & Privacy Safety",
    subtitle: "How keeping data on your device protects your health records",
    category: "Page",
    href: "/hipaa",
  },
]

export function GlobalUXShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()

  // Scroll Progress & Back-to-Top state
  const [scrollProgress, setScrollProgress] = useState(0)
  const [showBackToTop, setShowBackToTop] = useState(false)

  // Search Modal state
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  // Cookie / Local Storage Banner state
  const [cookieConsentGiven, setCookieConsentGiven] = useState(true)

  // Data Erasure Confirmation Modal state
  const [erasureModalOpen, setErasureModalOpen] = useState(false)
  const [erasureSuccess, setErasureSuccess] = useState(false)
  const [storedKeyCount, setStoredKeyCount] = useState(0)

  // Quick Help / Contact Drawer state
  const [helpOpen, setHelpOpen] = useState(false)
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null)

  // Initialize Theme, Cookie Consent, and UTM Tracking on mount
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("ftc_theme")
      if (savedTheme === "dark") {
        document.documentElement.classList.add("dark")
      } else if (savedTheme === "light") {
        document.documentElement.classList.remove("dark")
      }

      const consent = localStorage.getItem("ftc_local_storage_consent")
      if (!consent) {
        setCookieConsentGiven(false)
      }

      // Privacy-safe client-side UTM capture (Video 3 #14)
      if (typeof window !== "undefined" && window.location.search) {
        const params = new URLSearchParams(window.location.search)
        const utmData: Record<string, string> = {}
        ;["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"].forEach((key) => {
          const val = params.get(key)
          if (val) utmData[key] = val
        })
        if (Object.keys(utmData).length > 0) {
          sessionStorage.setItem("ftc_utm_params", JSON.stringify({ ...utmData, capturedAt: new Date().toISOString() }))
        }
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [])

  // Listen for scroll events for progress bar and back-to-top button
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0
      setScrollProgress(progress)
      setShowBackToTop(scrollTop > 300)
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener("scroll", handleScroll)
  }, [pathname])

  // Listen for global keyboard shortcuts (Ctrl+K or /) and custom events
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setSearchOpen((prev) => !prev)
      } else if (
        e.key === "/" &&
        !["INPUT", "TEXTAREA", "SELECT"].includes((e.target as HTMLElement)?.tagName || "") &&
        !(e.target as HTMLElement)?.isContentEditable
      ) {
        e.preventDefault()
        setSearchOpen(true)
      } else if (e.key === "Escape") {
        setSearchOpen(false)
        setErasureModalOpen(false)
        setHelpOpen(false)
      }
    }

    const handleOpenSearch = () => setSearchOpen(true)
    const handleOpenErasure = () => {
      countLocalKeys()
      setErasureSuccess(false)
      setErasureModalOpen(true)
    }

    window.addEventListener("keydown", handleKeyDown)
    window.addEventListener("open-site-search", handleOpenSearch)
    window.addEventListener("open-data-erasure-modal", handleOpenErasure)
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener("open-site-search", handleOpenSearch)
      window.removeEventListener("open-data-erasure-modal", handleOpenErasure)
    }
  }, [])

  const countLocalKeys = () => {
    try {
      const appKeys = [
        "symptomLogs",
        "meals",
        "infusions",
        "labResults",
        "trigger_blocklist",
        "ftc_local_storage_consent",
      ]
      const count = appKeys.filter((k) => localStorage.getItem(k) !== null).length
      setStoredKeyCount(count)
    } catch {
      setStoredKeyCount(0)
    }
  }

  // Build unified search index (Pages + FODMAP Dictionary + IBD Triggers)
  const allSearchItems = useMemo<SearchItem[]>(() => {
    const fodmapItems: SearchItem[] = FODMAP_DICTIONARY.map((entry) => ({
      id: `fodmap-${entry.id}`,
      title: `${entry.name} → ${entry.substitute}`,
      subtitle: `${entry.category}: ${entry.culinaryNote}`,
      category: "FODMAP Swap",
      href: "/compiler",
      badge: entry.category,
    }))

    const triggerItems: SearchItem[] = DEFAULT_TRIGGER_BLOCKLIST.map((trigger) => ({
      id: `trigger-${trigger}`,
      title: `Trigger Compound: ${trigger.charAt(0).toUpperCase() + trigger.slice(1)}`,
      subtitle: "Flagged by On-Device OCR Trigger Scanner & Clinical Guide",
      category: "IBD Trigger",
      href: "/scanner",
      badge: "Blocklist",
    }))

    return [...SITE_PAGES, ...fodmapItems, ...triggerItems]
  }, [])

  const filteredSearchItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return SITE_PAGES.slice(0, 7)
    return allSearchItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          (item.badge && item.badge.toLowerCase().includes(q))
      )
      .slice(0, 12)
  }, [searchQuery, allSearchItems])

  const handleAcceptCookieBanner = () => {
    try {
      localStorage.setItem("ftc_local_storage_consent", "accepted")
    } catch {
      // ignore
    }
    setCookieConsentGiven(true)
  }

  const handleEraseAllLocalData = () => {
    try {
      const currentTheme = localStorage.getItem("ftc_theme")
      localStorage.clear()
      sessionStorage.clear()
      if (currentTheme) {
        localStorage.setItem("ftc_theme", currentTheme)
      }
      setErasureSuccess(true)
      setStoredKeyCount(0)
      setTimeout(() => {
        window.location.reload()
      }, 1100)
    } catch {
      setErasureSuccess(true)
    }
  }

  const handleCopyEmail = (email: string) => {
    navigator.clipboard.writeText(email)
    setCopiedEmail(email)
    setTimeout(() => setCopiedEmail(null), 2000)
  }

  const mobileNavItems = [
    { href: "/", label: "Home", icon: Home },
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/restrooms", label: "Restrooms", icon: MapPin },
    { href: "/scanner", label: "Scan", icon: Camera },
    { href: "/compiler", label: "Recipes", icon: ChefHat },
    { href: "/tracker", label: "Tracker", icon: Activity },
  ]

  return (
    <>
      {/* Interactive Lavender Mouse Follower & Ambient Glow Effect */}
      <MouseEffect />

      {/* 1. Skip to Main Content Accessibility Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2.5 focus:rounded-md focus:bg-[#d9c8fa] focus:text-[#120d1d] focus:font-bold focus:shadow-lg no-print"
      >
        Skip to main content ↓
      </a>

      {/* 2. Top Scroll Progress Bar */}
      <div
        className="fixed top-0 left-0 right-0 h-[3px] z-[70] bg-transparent pointer-events-none no-print"
        role="progressbar"
        aria-label="Page scroll progress"
        aria-valuenow={Math.round(scrollProgress)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full bg-[#5b21b6] dark:bg-[#d9c8fa] transition-[width] duration-100 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* 3. Main Page Content with Seamless Route Transition */}
      <div
        id="main-content"
        key={pathname}
        className="page-transition-wrapper min-h-screen flex flex-col pb-28 lg:pb-0"
      >
        {children}
      </div>

      {/* 4. Mobile Bottom Navigation Bar - Floating & Lifted for Easy Tapping */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-4 inset-x-3 sm:inset-x-6 z-50 max-w-md mx-auto bg-card/95 dark:bg-[#1a1426]/95 backdrop-blur-md border-2 border-[#b392f0]/80 dark:border-border rounded-2xl shadow-xl px-1.5 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] no-print"
      >
        <div className="grid grid-cols-6 gap-1 items-center">
          {mobileNavItems.map((item) => {
            const Icon = item.icon
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl min-h-[48px] text-[10px] font-bold transition-all ${
                  active
                    ? "bg-[#d9c8fa] text-[#120d1d] shadow-2xs font-extrabold"
                    : "text-foreground hover:bg-secondary active:scale-95"
                }`}
              >
                <Icon className={`h-4 w-4 mb-1 transition-transform ${active ? "scale-110" : ""}`} />
                <span className="truncate max-w-full leading-none">{item.label}</span>
              </Link>
            )
          })}
        </div>
      </nav>

      {/* 5. Floating Quick Help / Contact & Back-to-Top Controls */}
      <div className="fixed bottom-24 lg:bottom-6 right-4 z-40 flex flex-col items-end gap-2.5 no-print">
        {showBackToTop && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Back to top"
            title="Back to top"
            className="h-10 w-10 rounded-full bg-card text-foreground border-2 border-border shadow-md hover:bg-secondary flex items-center justify-center"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        )}

        <button
          type="button"
          onClick={() => setHelpOpen((prev) => !prev)}
          aria-label="Open help, contact, and data controls"
          title="Help & Data Controls"
          className="h-10 px-4 rounded-full bg-[#d9c8fa] text-[#120d1d] border-2 border-[#9f7aea] shadow-md hover:bg-[#cbb5f8] flex items-center gap-2 text-xs font-bold"
        >
          <HelpCircle className="h-4 w-4" />
          <span className="hidden sm:inline">Help &amp; Data</span>
        </button>
      </div>

      {/* Quick Help & Contact Popover */}
      {helpOpen && (
        <div
          role="dialog"
          aria-label="Quick Help and Contact Information"
          className="fixed bottom-36 lg:bottom-20 right-4 z-50 w-[calc(100vw-2rem)] max-w-sm bg-card text-card-foreground border border-border rounded-xl shadow-xl p-5 no-print"
        >
          <div className="flex items-start justify-between gap-3 mb-3 pb-3 border-b border-border">
            <div>
              <h3 className="font-semibold text-sm text-foreground">Support & Privacy Controls</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Cumming, Georgia • 100% On-Device Storage</p>
            </div>
            <button
              type="button"
              onClick={() => setHelpOpen(false)}
              aria-label="Close support menu"
              className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-lg bg-secondary/70 border border-border space-y-2">
              <p className="font-semibold text-foreground">Direct Contact (Equal Priority):</p>
              {["hitanmaykirani@gmail.com", "atul.kuchi@gmail.com"].map((email) => (
                <div key={email} className="flex items-center justify-between gap-2 bg-card px-2.5 py-1.5 rounded border border-border">
                  <a href={`mailto:${email}`} className="font-medium text-foreground hover:underline truncate">
                    {email}
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopyEmail(email)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-secondary hover:bg-accent text-foreground shrink-0"
                    aria-label={`Copy ${email}`}
                  >
                    {copiedEmail === email ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              ))}
              <p className="text-[11px] text-muted-foreground pt-0.5">
                We never send automated marketing emails. If you email us directly, you can request thread deletion at any time.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setHelpOpen(false)
                  setSearchOpen(true)
                }}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-border bg-card hover:bg-secondary font-medium text-foreground"
              >
                <Search className="h-3.5 w-3.5" />
                Search Site
              </button>
              <button
                type="button"
                onClick={() => {
                  setHelpOpen(false)
                  countLocalKeys()
                  setErasureSuccess(false)
                  setErasureModalOpen(true)
                }}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-red-300 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 hover:bg-red-100/80 dark:hover:bg-red-950/50 font-medium text-red-700 dark:text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Erase My Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. Cookie & Local Storage Consent Banner (Video 3 #2 & Video 4 #4, #5) */}
      {!cookieConsentGiven && (
        <div
          role="region"
          aria-label="Local Storage and Cookie Notice"
          className="fixed bottom-16 lg:bottom-4 left-4 right-4 lg:left-auto lg:right-6 lg:max-w-md z-50 bg-card text-card-foreground border border-border rounded-xl shadow-xl p-4 no-print"
        >
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-secondary text-primary shrink-0 mt-0.5">
              <Lock className="h-4 w-4" />
            </div>
            <div className="space-y-2 flex-1">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
                  Zero Tracking Cookies • Local Storage Only
                </h4>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Flare to Care uses zero advertising or third-party tracking cookies. Your logs, meals, and trigger
                blocklists are stored strictly in your browser&apos;s on-device <code className="px-1 py-0.5 bg-secondary rounded">localStorage</code>.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleAcceptCookieBanner}
                  className="px-3.5 py-1.5 rounded-md bg-primary text-primary-foreground text-xs font-semibold hover:opacity-95"
                >
                  Acknowledge & Continue
                </button>
                <Link
                  href="/privacy#cookies"
                  onClick={handleAcceptCookieBanner}
                  className="px-2.5 py-1.5 rounded-md border border-border bg-secondary/60 hover:bg-secondary text-xs font-medium text-foreground"
                >
                  Storage Policy
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    countLocalKeys()
                    setErasureSuccess(false)
                    setErasureModalOpen(true)
                  }}
                  className="text-xs text-muted-foreground hover:text-foreground underline ml-auto"
                >
                  Erase Data
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7. Global Site Search Modal (Ctrl+K / /) (Video 3 #3) */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/50 backdrop-blur-xs flex items-start justify-center pt-16 sm:pt-24 px-4 no-print"
          onClick={() => setSearchOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Global site search"
            className="w-full max-w-xl bg-card text-card-foreground border border-border rounded-xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border">
              <Search className="h-4 w-4 text-muted-foreground shrink-0" />
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tools, FODMAP swaps (e.g., garlic, onion, milk), or IBD triggers..."
                className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="text-xs px-2 py-1 rounded bg-secondary text-muted-foreground hover:text-foreground shrink-0"
              >
                ESC
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-2 divide-y divide-border/50">
              {filteredSearchItems.length === 0 ? (
                <div className="py-10 text-center text-sm text-muted-foreground">
                  No matching pages, FODMAP ingredients, or IBD triggers found for &ldquo;{searchQuery}&rdquo;.
                </div>
              ) : (
                filteredSearchItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false)
                      setSearchQuery("")
                      router.push(item.href)
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-secondary/80 flex items-start justify-between gap-3 group"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-foreground group-hover:text-primary truncate">
                          {item.title}
                        </span>
                        {item.badge && (
                          <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-secondary text-muted-foreground border border-border">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{item.subtitle}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 mt-1">
                      <span className="text-[11px] font-medium text-muted-foreground">{item.category}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </button>
                ))
              )}
            </div>

            <div className="px-4 py-2.5 bg-secondary/50 border-t border-border flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Press <kbd className="px-1.5 py-0.5 rounded bg-card border border-border font-mono">/</kbd> or <kbd className="px-1.5 py-0.5 rounded bg-card border border-border font-mono">Ctrl+K</kbd> anytime to search</span>
              <span>100% On-Device Index</span>
            </div>
          </div>
        </div>
      )}

      {/* 8. 1-Click Local Data Erasure Confirmation Modal (Video 3 #17 & Video 4 #20) */}
      {erasureModalOpen && (
        <div
          className="fixed inset-0 z-[90] bg-black/55 backdrop-blur-xs flex items-center justify-center p-4 no-print"
          onClick={() => setErasureModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="erasure-modal-title"
            className="w-full max-w-md bg-card text-card-foreground border border-border rounded-xl shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            {erasureSuccess ? (
              <div className="py-4 text-center space-y-3" role="status">
                <div className="mx-auto h-11 w-11 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
                  <Check className="h-6 w-6" />
                </div>
                <h3 className="text-base font-bold text-foreground">All On-Device Data Erased</h3>
                <p className="text-xs text-muted-foreground">
                  Your browser&apos;s <code className="px-1 py-0.5 bg-secondary rounded">localStorage</code> and{" "}
                  <code className="px-1 py-0.5 bg-secondary rounded">sessionStorage</code> have been completely wiped. Reloading clean state...
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-lg bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300 shrink-0">
                    <AlertTriangle className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 id="erasure-modal-title" className="text-base font-bold text-foreground">
                      Erase All Local Health & Recipe Data?
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      Because Flare to Care stores zero data on external servers, all of your records live strictly in
                      this browser. Confirming below will permanently delete all{" "}
                      <strong>{storedKeyCount} active local storage datasets</strong> (symptom logs, meal entries, lab
                      markers, infusion schedules, and custom OCR trigger blocklists).
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-secondary/70 border border-border text-xs text-muted-foreground space-y-1">
                  <p className="font-semibold text-foreground">Included in immediate erasure:</p>
                  <ul className="list-disc list-inside space-y-0.5">
                    <li>Symptom logs & pain history (<code className="text-[11px]">symptomLogs</code>)</li>
                    <li>Color Diet meal logs & schedules (<code className="text-[11px]">meals</code>, <code className="text-[11px]">infusions</code>)</li>
                    <li>Lab test tracking (<code className="text-[11px]">labResults</code>)</li>
                    <li>Custom OCR Trigger Blocklist (<code className="text-[11px]">trigger_blocklist</code>)</li>
                  </ul>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setErasureModalOpen(false)}
                    className="px-4 py-2 rounded-lg border border-border bg-card hover:bg-secondary text-xs font-semibold text-foreground"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleEraseAllLocalData}
                    className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Yes, Erase Everything Now
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
