"use client"

import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { usePathname } from "next/navigation"
import { useState, useEffect } from "react"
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
  Sun,
  Moon,
  Trash2,
  MapPin,
} from "lucide-react"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/restrooms", label: "Restrooms", icon: MapPin },
  { href: "/scanner", label: "Label Scanner", icon: Camera },
  { href: "/compiler", label: "Recipe Swapper", icon: ChefHat },
  { href: "/tracker", label: "Tracker", icon: Activity },
  { href: "/diet", label: "Diet", icon: Utensils },
  { href: "/reports", label: "Reports", icon: FileText },
  { href: "/resources", label: "Resources", icon: BookOpen },
  { href: "/about", label: "About", icon: Info },
]

export function Header() {
  const [isOpen, setIsOpen] = useState(false)
  const [isDark, setIsDark] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"))
  }, [])

  const toggleDarkMode = () => {
    const nextDark = !document.documentElement.classList.contains("dark")
    if (nextDark) {
      document.documentElement.classList.add("dark")
      localStorage.setItem("ftc_theme", "dark")
    } else {
      document.documentElement.classList.remove("dark")
      localStorage.setItem("ftc_theme", "light")
    }
    setIsDark(nextDark)
  }

  const openSearchModal = () => {
    window.dispatchEvent(new CustomEvent("open-site-search"))
  }

  const openDataErasureModal = () => {
    setIsOpen(false)
    window.dispatchEvent(new CustomEvent("open-data-erasure-modal"))
  }

  const isActive = (path: string) => pathname === path

  return (
    <header className="sticky top-0 z-50 w-full border-b-2 border-[#b392f0] dark:border-border bg-[#d9c8fa] dark:bg-[#181326] text-[#120d1d] dark:text-white shadow-xs no-print">
      <div className="container max-w-7xl mx-auto flex h-17 items-center justify-between px-4 md:px-6 gap-3">
        <Link
          href="/"
          className="flex items-center gap-2.5 shrink-0 focus:outline-none rounded-lg px-1.5 py-0.5 bg-[#d9c8fa]"
        >
          <Image
            src="/logo.png"
            alt="Flare to Care — Your Partner in Remission"
            width={140}
            height={48}
            className="h-11 sm:h-12 w-auto"
            priority
          />
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Main navigation" className="hidden xl:flex items-center gap-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                  active
                    ? "bg-[#120d1d] text-[#d9c8fa] dark:bg-[#d9c8fa] dark:text-[#120d1d] shadow-xs"
                    : "text-[#120d1d] dark:text-white hover:bg-white/80 dark:hover:bg-secondary"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Right Controls: Site Search + Dark Mode + Mobile Menu */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openSearchModal}
            aria-label="Search site, recipes, and food triggers (Ctrl+K)"
            className="inline-flex items-center gap-2 h-9 px-3 rounded-full border border-[#9f7aea] dark:border-border bg-white dark:bg-background hover:bg-[#faf7ff] text-xs font-bold text-[#120d1d] dark:text-white shadow-2xs"
          >
            <Search className="h-3.5 w-3.5 text-[#4c1d95] dark:text-[#d9c8fa]" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-[#efe7fd] dark:bg-secondary rounded text-[#120d1d] dark:text-white font-bold">
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            className="h-9 w-9 rounded-full border border-[#9f7aea] dark:border-border bg-white dark:bg-background hover:bg-[#faf7ff] flex items-center justify-center text-[#120d1d] dark:text-white shadow-2xs"
          >
            {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-[#4c1d95]" />}
          </button>

          {/* Mobile & Tablet Navigation Drawer */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild className="xl:hidden">
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9 rounded-full bg-white border-[#9f7aea] text-[#120d1d]"
                aria-label="Open navigation menu"
              >
                {isOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </Button>
            </SheetTrigger>
            <SheetContent className="w-[300px] sm:w-[340px] flex flex-col justify-between">
              <div>
                <SheetHeader className="border-b border-border pb-4 text-left">
                  <SheetTitle className="font-editorial text-lg text-foreground">Menu</SheetTitle>
                </SheetHeader>
                <nav aria-label="Mobile drawer navigation" className="flex flex-col gap-1.5 mt-5">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon
                    const active = isActive(item.href)
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsOpen(false)}
                        className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                          active
                            ? "bg-[#d9c8fa] text-[#120d1d] border border-[#9f7aea]"
                            : "text-foreground hover:bg-secondary"
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {item.label}
                      </Link>
                    )
                  })}
                </nav>
              </div>

              <div className="pt-4 border-t border-border space-y-2.5">
                <button
                  type="button"
                  onClick={openDataErasureModal}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 text-xs font-bold text-red-800 dark:text-red-200 hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Erase My Saved Data
                </button>
                <p className="text-[11px] text-center font-medium text-muted-foreground">
                  Cumming, Georgia
                </p>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
