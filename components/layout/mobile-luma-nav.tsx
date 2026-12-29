"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import {
  LayoutDashboard,
  Stethoscope,
  Camera,
  ChefHat,
  Activity,
  Utensils,
  FileText,
  BookOpen,
  ChevronUp,
  X,
} from "lucide-react"

type GroupKey = "track" | "food"

interface SubNavItem {
  href: string
  label: string
  description: string
  icon: React.ComponentType<{ className?: string }>
}

const GROUP_MENUS: Record<
  GroupKey,
  { title: string; items: SubNavItem[] }
> = {
  track: {
    title: "Track & Doctor Prep",
    items: [
      {
        href: "/tracker",
        label: "Symptoms & Infusions",
        description: "Daily pain, flares & meds",
        icon: Activity,
      },
      {
        href: "/reports",
        label: "Lab Results & Reports",
        description: "Lab trends & doctor prep",
        icon: FileText,
      },
    ],
  },
  food: {
    title: "Food & Gut Safety",
    items: [
      {
        href: "/diet",
        label: "Color Diet",
        description: "Green, Yellow & White meals",
        icon: Utensils,
      },
      {
        href: "/scanner",
        label: "Label Scanner",
        description: "Spot hidden triggers",
        icon: Camera,
      },
      {
        href: "/compiler",
        label: "Recipe Swapper",
        description: "Make any recipe gut-safe",
        icon: ChefHat,
      },
      {
        href: "/resources",
        label: "Trigger Guide",
        description: "Additives & flare foods",
        icon: BookOpen,
      },
    ],
  },
}

const TABS: Array<
  | { type: "link"; id: string; href: string; label: string; icon: React.ComponentType<{ className?: string }> }
  | { type: "group"; id: GroupKey; label: string; icon: React.ComponentType<{ className?: string }>; routes: string[] }
> = [
  { type: "link", id: "dashboard", href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { type: "group", id: "track", label: "Track", icon: Activity, routes: ["/tracker", "/reports"] },
  { type: "group", id: "food", label: "Food", icon: Utensils, routes: ["/diet", "/compiler", "/resources"] },
  { type: "link", id: "care", href: "/directory", label: "Care", icon: Stethoscope },
  { type: "link", id: "scan", href: "/scanner", label: "Scan", icon: Camera },
]

function matchesRoute(pathname: string, route: string): boolean {
  return pathname === route || pathname.startsWith(`${route}/`)
}

export function MobileLumaNav() {
  const pathname = usePathname()
  const [openGroup, setOpenGroup] = useState<GroupKey | null>(null)

  useEffect(() => {
    setOpenGroup(null)
  }, [pathname])

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1120) {
        setOpenGroup(null)
      }
    }
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  useEffect(() => {
    if (!openGroup) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenGroup(null)
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [openGroup])

  const activeIndex = TABS.findIndex((tab) => {
    if (tab.type === "link") return matchesRoute(pathname, tab.href)
    return tab.routes.some((r) => matchesRoute(pathname, r))
  })

  const highlightedIndex =
    openGroup === "track" ? 1 : openGroup === "food" ? 2 : activeIndex

  const activeGroupData = openGroup ? GROUP_MENUS[openGroup] : null

  return (
    <>
      {openGroup && (
        <div
          aria-hidden="true"
          onClick={() => setOpenGroup(null)}
          className="fixed inset-0 z-40 bg-black/30 min-[1120px]:hidden no-print"
        />
      )}

      <nav
        aria-label="Mobile quick navigation"
        className="fixed bottom-3 left-1/2 -translate-x-1/2 z-50 min-[1120px]:hidden w-[calc(100vw-1rem)] max-w-md pb-[env(safe-area-inset-bottom)] no-print"
      >
        {activeGroupData && openGroup && (
          <div
            role="dialog"
            aria-label={activeGroupData.title}
            className="mb-2.5 rounded-3xl bg-card border-2 border-border p-3 shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-150"
          >
            <div className="flex items-center justify-between gap-2 px-1.5 pb-2.5 mb-2.5 border-b border-border">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#4c1d95] dark:text-[#d9c8fa]">
                {activeGroupData.title}
              </span>
              <button
                type="button"
                onClick={() => setOpenGroup(null)}
                aria-label={`Close ${activeGroupData.title}`}
                className="h-11 w-11 rounded-full bg-[#efe7fd] hover:bg-[#e4d4fc] text-[#120d1d] dark:bg-white/10 dark:hover:bg-white/20 dark:text-white flex items-center justify-center transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div
              className={`grid gap-2 ${
                activeGroupData.items.length === 2 ? "grid-cols-1" : "grid-cols-2"
              }`}
            >
              {activeGroupData.items.map((item) => {
                const Icon = item.icon
                const isSubActive = matchesRoute(pathname, item.href)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpenGroup(null)}
                    className={`p-3 rounded-2xl flex items-start gap-2.5 transition-all ${
                      isSubActive
                        ? "bg-[#120d1d] text-white dark:bg-[#d9c8fa] dark:text-[#120d1d] shadow-xs"
                        : "bg-[#f3edfe] hover:bg-[#e4d4fc] text-[#120d1d] border border-[#d5c3f7] dark:bg-white/10 dark:hover:bg-white/15 dark:text-white dark:border-white/10"
                    }`}
                  >
                    <div
                      className={`p-1.5 rounded-xl shrink-0 mt-0.5 ${
                        isSubActive
                          ? "bg-white/15 text-[#d9c8fa] dark:bg-[#120d1d]/10 dark:text-[#120d1d]"
                          : "bg-white text-[#4c1d95] dark:bg-white/10 dark:text-[#d9c8fa]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold leading-tight">
                        {item.label}
                      </p>
                      <p
                        className={`text-[10.5px] leading-snug mt-0.5 ${
                          isSubActive
                            ? "text-[#d9c8fa] dark:text-[#120d1d]/80 font-semibold"
                            : "text-[#2e2640] dark:text-[#d9c8fa]/85"
                        }`}
                      >
                        {item.description}
                      </p>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        )}

        <div className="relative rounded-full bg-white/95 dark:bg-[#140f24]/95 backdrop-blur-md border-2 border-border shadow-md p-1.5 transition-colors duration-200">
          <div className="relative grid grid-cols-5 items-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 bottom-0 left-0 rounded-full transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none"
              style={{
                width: "20%",
                transform: `translateX(${Math.max(0, highlightedIndex) * 100}%)`,
                opacity: highlightedIndex >= 0 ? 1 : 0,
              }}
            >
              <div className="h-full w-full rounded-full bg-[#120d1d] dark:bg-[#d9c8fa] shadow-xs" />
            </div>

            {TABS.map((tab, idx) => {
              const Icon = tab.icon
              const isSelected = idx === highlightedIndex

              if (tab.type === "link") {
                return (
                  <Link
                    key={tab.id}
                    href={tab.href}
                    aria-current={idx === activeIndex ? "page" : undefined}
                    className="relative z-10 h-[52px] rounded-full flex flex-col items-center justify-center gap-1 px-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6d28d9] dark:focus-visible:ring-[#d9c8fa]"
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                        isSelected
                          ? "scale-110 text-[#d9c8fa] dark:text-[#120d1d]"
                          : "text-[#4c1d95] dark:text-[#d9c8fa]"
                      }`}
                    />
                    <span
                      className={`text-[10.5px] leading-none tracking-tight whitespace-nowrap transition-colors ${
                        isSelected
                          ? "font-extrabold text-white dark:text-[#120d1d]"
                          : "font-bold text-[#120d1d] dark:text-white"
                      }`}
                    >
                      {tab.label}
                    </span>
                  </Link>
                )
              }

              const isOpen = openGroup === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-expanded={isOpen}
                  aria-haspopup="dialog"
                  onClick={() => setOpenGroup((prev) => (prev === tab.id ? null : tab.id))}
                  className="relative z-10 h-[52px] rounded-full flex flex-col items-center justify-center gap-1 px-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6d28d9] dark:focus-visible:ring-[#d9c8fa]"
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                      isSelected
                        ? "scale-110 text-[#d9c8fa] dark:text-[#120d1d]"
                        : "text-[#4c1d95] dark:text-[#d9c8fa]"
                    }`}
                  />
                  <span
                    className={`inline-flex items-center gap-0.5 text-[10.5px] leading-none tracking-tight whitespace-nowrap transition-colors ${
                      isSelected
                        ? "font-extrabold text-white dark:text-[#120d1d]"
                        : "font-bold text-[#120d1d] dark:text-white"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <ChevronUp
                      className={`h-2.5 w-2.5 shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      } ${
                        isSelected
                          ? "text-[#d9c8fa] dark:text-[#120d1d]"
                          : "text-[#4c1d95] dark:text-[#d9c8fa]"
                      }`}
                    />
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </nav>
    </>
  )
}
