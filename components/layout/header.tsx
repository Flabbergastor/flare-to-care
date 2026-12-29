"use client"

import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import {
  LayoutDashboard,
  Activity,
  Utensils,
  FileText,
  BookOpen,
  Menu,
  X,
  Info,
  Camera,
  ChefHat,
  Search,
  Trash2,
  Stethoscope,
  HelpCircle,
} from "lucide-react"
import { AnimatedThemeToggle } from "@/components/ui/animated-theme-toggle"

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/directory", label: "Directory", icon: Stethoscope },
  { href: "/scanner", label: "Scanner", icon: Camera },
  { href: "/compiler", label: "Recipes", icon: ChefHat },
  { href: "/tracker", label: "Tracker", icon: Activity },
  { href: "/diet", label: "Diet", icon: Utensils },
  { href: "/reports", label: "Reports", icon: FileText },
  { href: "/resources", label: "Resources", icon: BookOpen },
  { href: "/about", label: "About", icon: Info },
]

export function Header() {
  const [isOpen, setIsOpen] = useState(false)
  const drawerRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  useEffect(() => {
    if (isOpen && drawerRef.current) {
      drawerRef.current.scrollTop = 0
    }
  }, [isOpen])

  const handleMenuToggle = () => {
    const nextOpen = !isOpen
    setIsOpen(nextOpen)
    if (nextOpen && typeof window !== "undefined") {
      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" })
    }
  }

  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1120) {
        setIsOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false)
      }
    }
    window.addEventListener("resize", handleResize)
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      window.removeEventListener("resize", handleResize)
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [])

  const openSearchModal = () => {
    window.dispatchEvent(new CustomEvent("open-site-search"))
  }

  const openDataErasureModal = () => {
    setIsOpen(false)
    window.dispatchEvent(new CustomEvent("open-data-erasure-modal"))
  }

  const openHelpPopover = () => {
    setIsOpen(false)
    window.dispatchEvent(new CustomEvent("open-help-popover"))
  }

  const isActive = (path: string) =>
    pathname === path || (path !== "/" && pathname.startsWith(`${path}/`))

  const careTrackingItems = [
    NAV_ITEMS.find((i) => i.href === "/dashboard"),
    NAV_ITEMS.find((i) => i.href === "/directory"),
    NAV_ITEMS.find((i) => i.href === "/tracker"),
    NAV_ITEMS.find((i) => i.href === "/reports"),
  ].filter((item): item is (typeof NAV_ITEMS)[number] => Boolean(item))

  const foodSafetyItems = [
    NAV_ITEMS.find((i) => i.href === "/scanner"),
    NAV_ITEMS.find((i) => i.href === "/compiler"),
    NAV_ITEMS.find((i) => i.href === "/diet"),
    NAV_ITEMS.find((i) => i.href === "/resources"),
  ].filter((item): item is (typeof NAV_ITEMS)[number] => Boolean(item))

  return (
    <header className="sticky top-0 z-50 w-full border-b-2 border-[#b392f0] dark:border-border bg-[#d9c8fa] dark:bg-[#181326] text-[#120d1d] dark:text-white shadow-xs no-print">
      <div className="container max-w-7xl mx-auto flex h-14 sm:h-16 items-center justify-between px-3 sm:px-6 lg:px-8 gap-2 sm:gap-4">
        <Link
          href="/"
          className="flex items-center gap-2 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4c1d95] dark:focus-visible:ring-[#d9c8fa] focus-visible:ring-offset-2 rounded-lg p-0.5 hover:opacity-90 transition-opacity"
        >
          <Image
            src="/logo.png"
            alt="Flare to Care: Your Partner in Remission"
            width={130}
            height={44}
            className="h-9 sm:h-11 w-auto object-contain"
            priority
          />
        </Link>

        <nav aria-label="Main navigation" className="hidden min-[1120px]:flex items-center gap-1 xl:gap-1.5 flex-1 justify-center max-w-4xl mx-2 overflow-x-auto no-scrollbar">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 px-2 xl:px-2.5 py-1.5 rounded-full text-xs font-bold tracking-tight whitespace-nowrap shrink-0 transition-all ${
                  active
                    ? "bg-[#120d1d] text-[#d9c8fa] dark:bg-[#d9c8fa] dark:text-[#120d1d] shadow-xs"
                    : "text-[#120d1d] dark:text-white hover:bg-white/70 dark:hover:bg-white/10"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={openSearchModal}
            aria-label="Search site (Ctrl+K)"
            className="inline-flex items-center justify-center gap-2 h-11 w-11 sm:w-auto min-[1120px]:h-9 px-0 sm:px-3.5 rounded-full border border-[#9f7aea] dark:border-border bg-white dark:bg-[#231b38] hover:bg-white/90 dark:hover:bg-[#2c2246] text-xs font-bold text-[#120d1d] dark:text-white shadow-2xs whitespace-nowrap transition-all"
          >
            <Search className="h-3.5 w-3.5 text-[#4c1d95] dark:text-[#d9c8fa] shrink-0" />
            <span className="hidden sm:inline font-bold">Search</span>
            <kbd className="hidden md:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono font-bold bg-[#efe7fd] dark:bg-white/10 text-[#4c1d95] dark:text-[#d9c8fa] rounded border border-[#b392f0]/60 dark:border-white/15 leading-none whitespace-nowrap">
              Ctrl+K
            </kbd>
          </button>

          <AnimatedThemeToggle />

          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={handleMenuToggle}
            className="min-[1120px]:hidden h-11 w-11 rounded-full bg-white dark:bg-[#231b38] border-[#9f7aea] dark:border-border text-[#120d1d] dark:text-white shrink-0 hover:bg-white/90"
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isOpen}
            aria-controls="mobile-floating-drawer"
          >
            {isOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {isOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-40 bg-black/30 min-[1120px]:hidden no-print"
          />
          <div
            ref={drawerRef}
            id="mobile-floating-drawer"
            role="dialog"
            aria-label="Flare to Care Menu"
            className="fixed top-[calc(var(--header-h)+12px)] left-3 right-3 z-50 max-h-[calc(100dvh-var(--header-h)-var(--mobile-bar-h)-16px)] overflow-y-auto rounded-2xl bg-card border-2 border-border shadow-xl p-4 min-[1120px]:hidden no-print"
          >
            <div className="flex items-center justify-between border-b border-border pb-3 mb-3">
              <span className="font-editorial text-xl text-foreground">
                Flare to Care Menu
              </span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close menu"
                className="h-11 w-11 rounded-full border border-border bg-secondary text-foreground hover:bg-accent flex items-center justify-center"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav aria-label="Mobile drawer navigation" className="space-y-4">
              <div className="space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#4c1d95] dark:text-[#d9c8fa] px-1">
                  Daily Care &amp; Tracking
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {careTrackingItems.map((item) => {
                    const Icon = item.icon
                    const active = isActive(item.href)
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsOpen(false)}
                        className={`min-h-[44px] flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                          active
                            ? "bg-[#d9c8fa] text-[#120d1d] border border-[#9f7aea]"
                            : "text-foreground bg-secondary/40 hover:bg-secondary border border-border/50"
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    )
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#4c1d95] dark:text-[#d9c8fa] px-1">
                  Food &amp; Gut Safety
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {foodSafetyItems.map((item) => {
                    const Icon = item.icon
                    const active = isActive(item.href)
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsOpen(false)}
                        className={`min-h-[44px] flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                          active
                            ? "bg-[#d9c8fa] text-[#120d1d] border border-[#9f7aea]"
                            : "text-foreground bg-secondary/40 hover:bg-secondary border border-border/50"
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    )
                  })}
                </div>
              </div>
            </nav>

            <div className="pt-4 mt-4 border-t border-border grid grid-cols-1 min-[520px]:grid-cols-3 gap-2.5">
              <Link
                href="/about"
                onClick={() => setIsOpen(false)}
                className={`min-h-[44px] w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-bold transition-colors ${
                  isActive("/about")
                    ? "bg-[#d9c8fa] text-[#120d1d] border-[#9f7aea]"
                    : "border-border bg-secondary/60 text-foreground hover:bg-accent"
                }`}
              >
                <Info className="h-3.5 w-3.5 shrink-0" />
                About
              </Link>
              <button
                type="button"
                onClick={openHelpPopover}
                className="min-h-[44px] w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-border bg-secondary text-xs font-bold text-foreground hover:bg-accent"
              >
                <HelpCircle className="h-3.5 w-3.5 text-[#4c1d95] dark:text-[#d9c8fa]" />
                Support &amp; Contact
              </button>
              <button
                type="button"
                onClick={openDataErasureModal}
                className="min-h-[44px] w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 text-xs font-bold text-red-800 dark:text-red-200 hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Erase My Saved Data
              </button>
            </div>
            <p className="text-[11px] text-center font-medium text-muted-foreground mt-3">
              Cumming, Georgia
            </p>
          </div>
        </>
      )}
    </header>
  )
}
