"use client"

import { useEffect, useId, useRef, useState } from "react"

interface ViewTransitionLike {
  ready: Promise<void>
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => ViewTransitionLike
}

export function AnimatedThemeToggle({ className = "" }: { className?: string }) {
  const [isDark, setIsDark] = useState(false)
  const buttonRef = useRef<HTMLButtonElement | null>(null)
  const rawId = useId()
  const maskId = `ftc-theme-mask-${rawId.replace(/:/g, "")}`

  useEffect(() => {
    const syncThemeState = () => {
      setIsDark(document.documentElement.classList.contains("dark"))
    }
    syncThemeState()

    const observer = new MutationObserver(syncThemeState)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    })
    return () => observer.disconnect()
  }, [])

  const applyTheme = (nextDark: boolean) => {
    if (nextDark) {
      document.documentElement.classList.add("dark")
      try {
        localStorage.setItem("ftc_theme", "dark")
      } catch {
        // ignore storage errors
      }
    } else {
      document.documentElement.classList.remove("dark")
      try {
        localStorage.setItem("ftc_theme", "light")
      } catch {
        // ignore storage errors
      }
    }
    setIsDark(nextDark)
  }

  const handleToggle = () => {
    const nextDark = !isDark
    const doc = document as DocumentWithViewTransition
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches

    if (!doc.startViewTransition || prefersReducedMotion || !buttonRef.current) {
      applyTheme(nextDark)
      return
    }

    const rect = buttonRef.current.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    )

    const transition = doc.startViewTransition(() => {
      applyTheme(nextDark)
    })

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${maxRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 450,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        )
      })
      .catch(() => {
        // Ignore aborted transitions
      })
  }

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={handleToggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={isDark}
      title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      className={`group relative h-11 w-11 min-[1120px]:h-9 min-[1120px]:w-9 rounded-full border border-[#9f7aea] dark:border-border bg-white dark:bg-[#231b38] hover:bg-[#faf7ff] dark:hover:bg-[#2c2246] flex items-center justify-center text-[#4c1d95] dark:text-[#d9c8fa] shadow-2xs shrink-0 transition-colors overflow-hidden ${className}`}
    >
      {/* Subtle hover aura */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 rounded-full transition-opacity duration-300 opacity-0 group-hover:opacity-100 ${
          isDark
            ? "bg-radial from-[#d9c8fa]/25 to-transparent"
            : "bg-radial from-amber-300/30 to-transparent"
        }`}
      />

      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        aria-hidden="true"
        className="relative z-10 overflow-visible transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
        style={{
          transform: isDark ? "rotate(0deg)" : "rotate(-30deg)",
        }}
      >
        <defs>
          <mask id={maskId}>
            <rect x="0" y="0" width="24" height="24" fill="white" />
            <circle
              cx="16"
              cy="8"
              r="7.5"
              fill="black"
              className="transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
              style={{
                transform: isDark ? "translate(0px, 0px)" : "translate(10px, -10px)",
              }}
            />
          </mask>
        </defs>

        {/* Sun / Crescent Moon Core */}
        <circle
          cx="12"
          cy="12"
          r={isDark ? 8.5 : 5}
          fill="currentColor"
          mask={`url(#${maskId})`}
          className="transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
        />

        {/* Sun Rays (collapse inward when switching to Moon) */}
        <g
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="origin-center transition-all duration-300 ease-out"
          style={{
            opacity: isDark ? 0 : 1,
            transform: isDark ? "scale(0.35) rotate(45deg)" : "scale(1) rotate(0deg)",
          }}
        >
          <line x1="12" y1="1.8" x2="12" y2="3.8" />
          <line x1="12" y1="20.2" x2="12" y2="22.2" />
          <line x1="4.78" y1="4.78" x2="6.2" y2="6.2" />
          <line x1="17.8" y1="17.8" x2="19.22" y2="19.22" />
          <line x1="1.8" y1="12" x2="3.8" y2="12" />
          <line x1="20.2" y1="12" x2="22.2" y2="12" />
          <line x1="4.78" y1="19.22" x2="6.2" y2="17.8" />
          <line x1="17.8" y1="6.2" x2="19.22" y2="4.78" />
        </g>

        {/* Twinkling Stars (appear beside Crescent Moon in Dark Mode) */}
        <g
          fill="#fbbf24"
          className="origin-center transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
          style={{
            opacity: isDark ? 1 : 0,
            transform: isDark ? "scale(1)" : "scale(0)",
          }}
        >
          <circle cx="19" cy="5.5" r="1.15" />
          <circle cx="21" cy="10" r="0.85" />
        </g>
      </svg>
    </button>
  )
}
