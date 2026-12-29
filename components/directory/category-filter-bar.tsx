"use client"

import { useState } from "react"
import {
  Search,
  Stethoscope,
  Leaf,
  Apple,
  Brain,
  HeartHandshake,
  Activity,
  Bookmark,
  PlusCircle,
  Users,
  SlidersHorizontal,
  X,
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import {
  CARE_APPROACH_META,
  CATEGORY_META,
  type CareApproach,
  type ProviderCategory,
  type SortOption,
} from "@/types/directory"

interface CategoryFilterBarProps {
  activeTab: "all" | "care-team"
  onTabChange: (tab: "all" | "care-team") => void
  careTeamCount: number
  searchQuery: string
  onSearchChange: (q: string) => void
  selectedCategory: ProviderCategory | "all"
  onCategoryChange: (cat: ProviderCategory | "all") => void
  categoryCounts: Record<ProviderCategory | "all", number>
  selectedApproach: CareApproach | "all"
  onApproachChange: (approach: CareApproach | "all") => void
  sortBy: SortOption
  onSortChange: (sort: SortOption) => void
  acceptingOnly: boolean
  onAcceptingOnlyChange: (val: boolean) => void
  inPersonOnly: boolean
  onInPersonOnlyChange: (val: boolean) => void
  telehealthOnly: boolean
  onTelehealthOnlyChange: (val: boolean) => void
  slidingScaleOnly: boolean
  onSlidingScaleOnlyChange: (val: boolean) => void
  onOpenSuggestModal: () => void
  totalFiltered: number
}

const CATEGORY_ICONS: Record<ProviderCategory, React.ComponentType<{ className?: string }>> = {
  physicians: Stethoscope,
  ayurveda: Leaf,
  integrative: HeartHandshake,
  nutrition: Apple,
  "mental-health": Brain,
  rehab: Activity,
}

export function CategoryFilterBar({
  activeTab,
  onTabChange,
  careTeamCount,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  categoryCounts,
  selectedApproach,
  onApproachChange,
  sortBy,
  onSortChange,
  acceptingOnly,
  onAcceptingOnlyChange,
  inPersonOnly,
  onInPersonOnlyChange,
  telehealthOnly,
  onTelehealthOnlyChange,
  slidingScaleOnly,
  onSlidingScaleOnlyChange,
  onOpenSuggestModal,
  totalFiltered,
}: CategoryFilterBarProps) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const categories: ProviderCategory[] = [
    "physicians",
    "ayurveda",
    "integrative",
    "nutrition",
    "mental-health",
    "rehab",
  ]

  const approaches: CareApproach[] = [
    "conventional",
    "integrative-functional",
    "ayurvedic-traditional",
    "allied-health",
  ]

  const activeFilterCount =
    (selectedApproach !== "all" ? 1 : 0) +
    (acceptingOnly ? 1 : 0) +
    (inPersonOnly ? 1 : 0) +
    (telehealthOnly ? 1 : 0) +
    (slidingScaleOnly ? 1 : 0) +
    (sortBy !== "distance" ? 1 : 0)

  const resetSecondaryFilters = () => {
    onApproachChange("all")
    onAcceptingOnlyChange(false)
    onInPersonOnlyChange(false)
    onTelehealthOnlyChange(false)
    onSlidingScaleOnlyChange(false)
    onSortChange("distance")
  }

  const quickToggles = [
    {
      label: "Accepting New Patients",
      active: acceptingOnly,
      onClick: () => onAcceptingOnlyChange(!acceptingOnly),
    },
    {
      label: "In-Person Nearby",
      active: inPersonOnly,
      onClick: () => {
        const next = !inPersonOnly
        onInPersonOnlyChange(next)
        if (next) onTelehealthOnlyChange(false)
      },
    },
    {
      label: "Telehealth Available",
      active: telehealthOnly,
      onClick: () => {
        const next = !telehealthOnly
        onTelehealthOnlyChange(next)
        if (next) onInPersonOnlyChange(false)
      },
    },
    {
      label: "Sliding Scale / Cash Pay",
      active: slidingScaleOnly,
      onClick: () => onSlidingScaleOnlyChange(!slidingScaleOnly),
    },
  ]

  return (
    <div className="editorial-card p-3.5 sm:p-5 space-y-3.5 sm:space-y-4">
      {/* Top Row: View Mode Switcher + Suggest Provider */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 pb-3 border-b border-border">
        <div className="grid grid-cols-2 sm:inline-flex items-center gap-1.5 p-1 rounded-xl bg-secondary border border-border w-full sm:w-auto">
          <button
            type="button"
            onClick={() => onTabChange("all")}
            className={`inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 sm:py-1.5 rounded-lg text-xs font-extrabold transition-all ${
              activeTab === "all"
                ? "bg-[#120d1d] text-[#d9c8fa] dark:bg-[#d9c8fa] dark:text-[#120d1d] shadow-2xs"
                : "text-foreground hover:bg-card/80"
            }`}
          >
            <Users className="h-3.5 w-3.5 shrink-0" />
            <span>All Providers</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange("care-team")}
            className={`inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 sm:py-1.5 rounded-lg text-xs font-extrabold transition-all ${
              activeTab === "care-team"
                ? "bg-[#120d1d] text-[#d9c8fa] dark:bg-[#d9c8fa] dark:text-[#120d1d] shadow-2xs"
                : "text-foreground hover:bg-card/80"
            }`}
          >
            <Bookmark className="h-3.5 w-3.5 shrink-0" />
            <span>My Care Team</span>
            <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-card text-foreground border border-border text-[10px]">
              {careTeamCount}
            </span>
          </button>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3">
          <span className="text-xs font-bold text-muted-foreground">
            {totalFiltered} {totalFiltered === 1 ? "provider" : "providers"} matching
          </span>
          <Button
            type="button"
            size="sm"
            onClick={onOpenSuggestModal}
            className="rounded-xl font-extrabold text-xs h-9"
          >
            <PlusCircle className="h-3.5 w-3.5 mr-1.5 shrink-0" />
            <span className="sm:hidden">Add Provider</span>
            <span className="hidden sm:inline">Add / Suggest Practitioner</span>
          </Button>
        </div>
      </div>

      {/* Search + Mobile Filter Trigger / Desktop Sort */}
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="relative flex-1 min-w-0">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search name, modality, condition, or credentials..."
            aria-label="Search care providers"
            className="pl-9 pr-9 h-10 text-sm bg-background"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Mobile Bottom-Sheet Filter Trigger */}
        <Button
          type="button"
          variant="outline"
          onClick={() => setMobileFiltersOpen(true)}
          className="sm:hidden h-10 px-3 rounded-xl font-extrabold text-xs border-2 shrink-0 gap-1.5"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#4c1d95] dark:text-[#d9c8fa]" />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-[#d9c8fa] text-[#120d1d] text-[10px] font-extrabold leading-none">
              {activeFilterCount}
            </span>
          )}
        </Button>

        {/* Desktop Sort Dropdown */}
        <div className="hidden sm:flex items-center gap-2 shrink-0">
          <span className="text-xs font-bold text-muted-foreground whitespace-nowrap">
            Sort by:
          </span>
          <Select value={sortBy} onValueChange={(v) => onSortChange(v as SortOption)}>
            <SelectTrigger className="w-[195px] h-10 bg-background font-bold text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="distance">Distance (Nearest)</SelectItem>
              <SelectItem value="availability">Earliest Availability</SelectItem>
              <SelectItem value="specialty">Specialty (A–Z)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1 sm:flex-wrap sm:overflow-visible sm:mx-0 sm:px-0">
        <button
          type="button"
          onClick={() => onCategoryChange("all")}
          className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold border transition-all ${
            selectedCategory === "all"
              ? "bg-[#d9c8fa] text-[#120d1d] border-[#9366e8] shadow-2xs"
              : "bg-secondary/60 text-foreground border-border hover:bg-secondary"
          }`}
        >
          <span>All Care Types</span>
          <span className="text-[10px] opacity-80">({categoryCounts.all})</span>
        </button>

        {categories.map((cat) => {
          const Icon = CATEGORY_ICONS[cat]
          const meta = CATEGORY_META[cat]
          const active = selectedCategory === cat
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onCategoryChange(cat)}
              title={meta.description}
              className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold border transition-all ${
                active
                  ? "bg-[#d9c8fa] text-[#120d1d] border-[#9366e8] shadow-2xs"
                  : "bg-secondary/60 text-foreground border-border hover:bg-secondary"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{meta.shortLabel}</span>
              <span className="text-[10px] opacity-80">({categoryCounts[cat]})</span>
            </button>
          )
        })}
      </div>

      {/* Mobile Active Filter Summary Chips (when any secondary filter is active) */}
      {activeFilterCount > 0 && (
        <div className="sm:hidden flex flex-wrap items-center gap-1.5 pt-0.5">
          {selectedApproach !== "all" && (
            <button
              type="button"
              onClick={() => onApproachChange("all")}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#120d1d] text-[#d9c8fa] dark:bg-[#d9c8fa] dark:text-[#120d1d] text-[11px] font-bold"
            >
              {CARE_APPROACH_META[selectedApproach].shortLabel}
              <X className="h-3 w-3" />
            </button>
          )}
          {quickToggles
            .filter((t) => t.active)
            .map((t) => (
              <button
                key={t.label}
                type="button"
                onClick={t.onClick}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#120d1d] text-[#d9c8fa] dark:bg-[#d9c8fa] dark:text-[#120d1d] text-[11px] font-bold"
              >
                {t.label}
                <X className="h-3 w-3" />
              </button>
            ))}
          {sortBy !== "distance" && (
            <button
              type="button"
              onClick={() => onSortChange("distance")}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary text-foreground border border-border text-[11px] font-bold"
            >
              Sort: {sortBy === "availability" ? "Earliest" : "Specialty"}
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      )}

      {/* Desktop Care Approach Filter Row */}
      <div className="hidden sm:flex flex-wrap items-center gap-2 pt-1">
        <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mr-1">
          Care Approach:
        </span>
        <button
          type="button"
          onClick={() => onApproachChange("all")}
          className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors ${
            selectedApproach === "all"
              ? "bg-[#120d1d] text-[#d9c8fa] border-[#120d1d] dark:bg-[#d9c8fa] dark:text-[#120d1d]"
              : "bg-card text-muted-foreground border-border hover:bg-secondary hover:text-foreground"
          }`}
        >
          All Approaches
        </button>
        {approaches.map((approach) => {
          const meta = CARE_APPROACH_META[approach]
          const active = selectedApproach === approach
          return (
            <button
              key={approach}
              type="button"
              onClick={() => onApproachChange(approach)}
              title={meta.description}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors ${
                active
                  ? "bg-[#120d1d] text-[#d9c8fa] border-[#120d1d] dark:bg-[#d9c8fa] dark:text-[#120d1d]"
                  : "bg-card text-muted-foreground border-border hover:bg-secondary hover:text-foreground"
              }`}
            >
              {meta.label}
            </button>
          )
        })}
      </div>

      {/* Desktop Quick Filter Toggles */}
      <div className="hidden sm:flex flex-wrap items-center gap-2 pt-0.5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mr-1">
          Quick Filters:
        </span>
        {quickToggles.map((toggle) => (
          <button
            key={toggle.label}
            type="button"
            onClick={toggle.onClick}
            aria-pressed={toggle.active}
            className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors ${
              toggle.active
                ? "bg-[#120d1d] text-[#d9c8fa] border-[#120d1d] dark:bg-[#d9c8fa] dark:text-[#120d1d]"
                : "bg-card text-muted-foreground border-border hover:bg-secondary hover:text-foreground"
            }`}
          >
            {toggle.active ? "✓ " : ""}
            {toggle.label}
          </button>
        ))}
      </div>

      {/* Mobile Bottom Sheet for Sort, Care Approach & Quick Filters */}
      <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
        <SheetContent
          side="bottom"
          className="rounded-t-3xl max-h-[85vh] overflow-y-auto p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-5"
        >
          <SheetHeader className="p-0 text-left">
            <SheetTitle className="font-editorial text-2xl">
              Sort &amp; Filter Care
            </SheetTitle>
            <SheetDescription>
              Narrow results by approach, visit format, availability, and sliding scale.
            </SheetDescription>
          </SheetHeader>

          <div className="space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
              Sort Results
            </p>
            <Select value={sortBy} onValueChange={(v) => onSortChange(v as SortOption)}>
              <SelectTrigger className="w-full h-11 bg-background font-bold text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="distance">Distance (Nearest)</SelectItem>
                <SelectItem value="availability">Earliest Availability</SelectItem>
                <SelectItem value="specialty">Specialty (A–Z)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
              Care Approach
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onApproachChange("all")}
                className={`px-3 py-2.5 rounded-xl text-xs font-bold border text-left transition-colors ${
                  selectedApproach === "all"
                    ? "bg-[#120d1d] text-[#d9c8fa] border-[#120d1d] dark:bg-[#d9c8fa] dark:text-[#120d1d]"
                    : "bg-card text-foreground border-border"
                }`}
              >
                All Approaches
              </button>
              {approaches.map((approach) => {
                const meta = CARE_APPROACH_META[approach]
                const active = selectedApproach === approach
                return (
                  <button
                    key={approach}
                    type="button"
                    onClick={() => onApproachChange(approach)}
                    className={`px-3 py-2.5 rounded-xl text-xs font-bold border text-left transition-colors ${
                      active
                        ? "bg-[#120d1d] text-[#d9c8fa] border-[#120d1d] dark:bg-[#d9c8fa] dark:text-[#120d1d]"
                        : "bg-card text-foreground border-border"
                    }`}
                  >
                    {meta.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
              Quick Filters
            </p>
            <div className="grid grid-cols-1 gap-2">
              {quickToggles.map((toggle) => (
                <button
                  key={toggle.label}
                  type="button"
                  onClick={toggle.onClick}
                  aria-pressed={toggle.active}
                  className={`px-3.5 py-2.5 rounded-xl text-xs font-bold border text-left flex items-center justify-between transition-colors ${
                    toggle.active
                      ? "bg-[#d9c8fa] text-[#120d1d] border-[#9366e8]"
                      : "bg-card text-foreground border-border"
                  }`}
                >
                  <span>{toggle.label}</span>
                  <span>{toggle.active ? "✓ Active" : "Off"}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2.5 pt-2 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={resetSecondaryFilters}
              className="rounded-xl font-bold text-xs h-11 flex-1"
            >
              Reset
            </Button>
            <Button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="rounded-xl font-extrabold text-xs h-11 flex-[2]"
            >
              Show {totalFiltered} {totalFiltered === 1 ? "Provider" : "Providers"}
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
