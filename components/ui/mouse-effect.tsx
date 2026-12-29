"use client"

import { useEffect, useRef, useState } from "react"

interface ClickRipple {
  id: number
  x: number
  y: number
}

interface ClickSparkle {
  id: number
  x: number
  y: number
  dx: number
  dy: number
}

export function MouseEffect() {
  const [mounted, setMounted] = useState(false)
  const [isPointerFine, setIsPointerFine] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [isVisible, setIsVisible] = useState(false)
  const [isHovering, setIsHovering] = useState(false)
  const [isPressed, setIsPressed] = useState(false)
  const [ripples, setRipples] = useState<ClickRipple[]>([])
  const [sparkles, setSparkles] = useState<ClickSparkle[]>([])

  const mousePos = useRef({ x: -100, y: -100 })
  const followerPos = useRef({ x: -100, y: -100 })
  const dotPos = useRef({ x: -100, y: -100 })

  const followerRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMounted(true)
    const mediaQuery = window.matchMedia("(pointer: fine)")
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    setIsPointerFine(mediaQuery.matches)
    setReducedMotion(motionQuery.matches)

    const handleMediaChange = (e: MediaQueryListEvent) => {
      setIsPointerFine(e.matches)
    }
    const handleMotionChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches)
    }

    mediaQuery.addEventListener("change", handleMediaChange)
    motionQuery.addEventListener("change", handleMotionChange)
    return () => {
      mediaQuery.removeEventListener("change", handleMediaChange)
      motionQuery.removeEventListener("change", handleMotionChange)
    }
  }, [])

  useEffect(() => {
    if (!isPointerFine || reducedMotion) return

    let animFrameId: number

    const handleMouseMove = (e: MouseEvent) => {
      mousePos.current = { x: e.clientX, y: e.clientY }
      if (!isVisible) setIsVisible(true)

      const target = e.target as HTMLElement | null
      if (target) {
        const isInteractive = Boolean(
          target.closest("a, button, input, textarea, select, [role='button'], label, .cursor-pointer")
        )
        setIsHovering(isInteractive)
      }
    }

    const handleMouseDown = (e: MouseEvent) => {
      setIsPressed(true)
      const now = Date.now()

      const newRipple: ClickRipple = {
        id: now,
        x: e.clientX,
        y: e.clientY,
      }
      setRipples((prev) => [...prev.slice(-3), newRipple])

      const newSparkles: ClickSparkle[] = []
      const sparkCount = 6
      const baseDist = 22
      for (let i = 0; i < sparkCount; i++) {
        const angle = (i * 2 * Math.PI) / sparkCount + (Math.random() - 0.5) * 0.4
        const dist = baseDist + Math.random() * 8
        newSparkles.push({
          id: now + i,
          x: e.clientX,
          y: e.clientY,
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist,
        })
      }
      setSparkles((prev) => [...prev.slice(-12), ...newSparkles])

      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== newRipple.id))
      }, 500)

      setTimeout(() => {
        const ids = new Set(newSparkles.map((s) => s.id))
        setSparkles((prev) => prev.filter((s) => !ids.has(s.id)))
      }, 450)
    }

    const handleMouseUp = () => {
      setIsPressed(false)
    }

    const handleMouseLeave = () => setIsVisible(false)
    const handleMouseEnter = () => setIsVisible(true)

    // Smooth cursor lerp: inner dot tracks faster than outer ring
    const render = () => {
      dotPos.current.x += (mousePos.current.x - dotPos.current.x) * 0.45
      dotPos.current.y += (mousePos.current.y - dotPos.current.y) * 0.45

      followerPos.current.x += (mousePos.current.x - followerPos.current.x) * 0.18
      followerPos.current.y += (mousePos.current.y - followerPos.current.y) * 0.18

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dotPos.current.x}px, ${dotPos.current.y}px, 0)`
      }

      if (followerRef.current) {
        followerRef.current.style.transform = `translate3d(${followerPos.current.x}px, ${followerPos.current.y}px, 0)`
      }

      animFrameId = requestAnimationFrame(render)
    }

    window.addEventListener("mousemove", handleMouseMove, { passive: true })
    window.addEventListener("mousedown", handleMouseDown)
    window.addEventListener("mouseup", handleMouseUp)
    document.addEventListener("mouseleave", handleMouseLeave)
    document.addEventListener("mouseenter", handleMouseEnter)

    animFrameId = requestAnimationFrame(render)

    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
      window.removeEventListener("mousedown", handleMouseDown)
      window.removeEventListener("mouseup", handleMouseUp)
      document.removeEventListener("mouseleave", handleMouseLeave)
      document.removeEventListener("mouseenter", handleMouseEnter)
      cancelAnimationFrame(animFrameId)
    }
  }, [isPointerFine, isVisible, reducedMotion])

  if (!mounted || !isPointerFine || reducedMotion) return null

  return (
    <>
      <style jsx global>{`
        @keyframes ftc-click-ripple {
          0% {
            transform: translate(-50%, -50%) scale(0.4);
            opacity: 0.95;
            border-width: 2px;
          }
          100% {
            transform: translate(-50%, -50%) scale(2.4);
            opacity: 0;
            border-width: 1px;
          }
        }
        @keyframes ftc-spark-burst {
          0% {
            transform: translate(-50%, -50%) scale(1.2);
            opacity: 1;
          }
          100% {
            transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(0);
            opacity: 0;
          }
        }
      `}</style>

      <div
        className={`pointer-events-none fixed inset-0 z-[9999] overflow-hidden transition-opacity duration-200 select-none no-print ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}
        aria-hidden="true"
      >
        <div
          ref={followerRef}
          className="absolute top-0 left-0 pointer-events-none will-change-transform"
        >
          <div
            className={`-translate-x-1/2 -translate-y-1/2 rounded-full border pointer-events-none transition-[width,height,transform,background-color,border-color] duration-200 ease-out flex items-center justify-center ${
              isPressed
                ? "w-6 h-6 scale-75 border-[#7c3aed] dark:border-white bg-[#9f7aea]/30 dark:bg-[#d9c8fa]/30"
                : isHovering
                ? "w-9 h-9 scale-110 border-[#7c3aed]/70 dark:border-[#d9c8fa]/80 bg-[#d9c8fa]/25 dark:bg-[#d9c8fa]/15 shadow-xs"
                : "w-7 h-7 scale-100 border-[#9f7aea]/50 dark:border-[#d9c8fa]/50 bg-transparent"
            }`}
          />
        </div>

        <div
          ref={dotRef}
          className="absolute top-0 left-0 pointer-events-none will-change-transform"
        >
          <div
            className={`-translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none transition-transform duration-150 ${
              isPressed
                ? "w-1.5 h-1.5 bg-[#4c1d95] dark:bg-white scale-125"
                : isHovering
                ? "w-2 h-2 bg-[#7c3aed] dark:bg-[#d9c8fa] scale-75"
                : "w-2 h-2 bg-[#7c3aed] dark:bg-[#d9c8fa]"
            }`}
          />
        </div>

        {ripples.map((ripple) => (
          <div
            key={ripple.id}
            className="absolute rounded-full border border-[#7c3aed] dark:border-[#d9c8fa] pointer-events-none"
            style={{
              top: ripple.y,
              left: ripple.x,
              width: 32,
              height: 32,
              animation: "ftc-click-ripple 480ms cubic-bezier(0.12, 0.8, 0.32, 1) forwards",
            }}
          />
        ))}

        {sparkles.map((spark) => (
          <div
            key={spark.id}
            className="absolute w-1.5 h-1.5 rounded-full bg-[#9f7aea] dark:bg-[#d9c8fa] shadow-2xs pointer-events-none"
            style={
              {
                top: spark.y,
                left: spark.x,
                "--dx": `${spark.dx}px`,
                "--dy": `${spark.dy}px`,
                animation: "ftc-spark-burst 420ms cubic-bezier(0.16, 1, 0.3, 1) forwards",
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </>
  )
}
