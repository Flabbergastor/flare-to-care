"use client"

import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { LayoutDashboard, Activity, Utensils, FileText, BookOpen, Menu, X, MessageCircle, Info } from "lucide-react"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"

export function Header() {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()

  const isActive = (path: string) => pathname === path

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="container flex h-16 items-center justify-between px-4 md:px-8">
        <Link href="/" className="flex items-center gap-3">
          <Image src="/logo.png" alt="Flare to Care Logo" width={120} height={40} className="h-10 w-auto" />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-4">
          <Link
            href="/dashboard"
            className={`text-sm font-medium flex items-center gap-2 transition-colors ${
              isActive("/dashboard") ? "text-primary" : "text-foreground hover:text-primary"
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </Link>
          <Link
            href="/tracker"
            className={`text-sm font-medium flex items-center gap-2 transition-colors ${
              isActive("/tracker") ? "text-primary" : "text-foreground hover:text-primary"
            }`}
          >
            <Activity className="h-4 w-4" />
            Tracker
          </Link>
          <Link
            href="/diet"
            className={`text-sm font-medium flex items-center gap-2 transition-colors ${
              isActive("/diet") ? "text-primary" : "text-foreground hover:text-primary"
            }`}
          >
            <Utensils className="h-4 w-4" />
            Diet
          </Link>
          <Link
            href="/reports"
            className={`text-sm font-medium flex items-center gap-2 transition-colors ${
              isActive("/reports") ? "text-primary" : "text-foreground hover:text-primary"
            }`}
          >
            <FileText className="h-4 w-4" />
            Reports
          </Link>
          <Link
            href="/chat"
            className={`text-sm font-medium flex items-center gap-2 transition-colors ${
              isActive("/chat") ? "text-primary" : "text-foreground hover:text-primary"
            }`}
          >
            <MessageCircle className="h-4 w-4" />
            Chat
          </Link>
          <Link
            href="/resources"
            className={`text-sm font-medium flex items-center gap-2 transition-colors ${
              isActive("/resources") ? "text-primary" : "text-foreground hover:text-primary"
            }`}
          >
            <BookOpen className="h-4 w-4" />
            Resources
          </Link>
          <Link
            href="/about"
            className={`text-sm font-medium flex items-center gap-2 transition-colors ${
              isActive("/about") ? "text-primary" : "text-foreground hover:text-primary"
            }`}
          >
            <Info className="h-4 w-4" />
            About
          </Link>
        </nav>

        {/* Mobile Navigation */}
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild className="lg:hidden">
            <Button variant="ghost" size="icon">
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Menu</SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col gap-4 mt-8">
              <Link
                href="/dashboard"
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-2 transition-colors ${
                  isActive("/dashboard") ? "text-primary" : "text-foreground hover:text-primary"
                }`}
              >
                <LayoutDashboard className="h-5 w-5" />
                Dashboard
              </Link>
              <Link
                href="/tracker"
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-2 transition-colors ${
                  isActive("/tracker") ? "text-primary" : "text-foreground hover:text-primary"
                }`}
              >
                <Activity className="h-5 w-5" />
                Tracker
              </Link>
              <Link
                href="/diet"
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-2 transition-colors ${
                  isActive("/diet") ? "text-primary" : "text-foreground hover:text-primary"
                }`}
              >
                <Utensils className="h-5 w-5" />
                Diet
              </Link>
              <Link
                href="/reports"
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-2 transition-colors ${
                  isActive("/reports") ? "text-primary" : "text-foreground hover:text-primary"
                }`}
              >
                <FileText className="h-5 w-5" />
                Reports
              </Link>
              <Link
                href="/chat"
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-2 transition-colors ${
                  isActive("/chat") ? "text-primary" : "text-foreground hover:text-primary"
                }`}
              >
                <MessageCircle className="h-5 w-5" />
                Chat
              </Link>
              <Link
                href="/resources"
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-2 transition-colors ${
                  isActive("/resources") ? "text-primary" : "text-foreground hover:text-primary"
                }`}
              >
                <BookOpen className="h-5 w-5" />
                Resources
              </Link>
              <Link
                href="/about"
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-2 transition-colors ${
                  isActive("/about") ? "text-primary" : "text-foreground hover:text-primary"
                }`}
              >
                <Info className="h-5 w-5" />
                About
              </Link>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}
