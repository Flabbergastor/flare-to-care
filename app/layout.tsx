import type React from "react"
import type { Metadata } from "next"
import { Plus_Jakarta_Sans, Newsreader, JetBrains_Mono } from "next/font/google"
import { GlobalUXShell } from "@/components/layout/global-ux-shell"
import "./globals.css"

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
})

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  style: ["normal", "italic"],
  display: "swap",
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
})

export const metadata: Metadata = {
  title: "Flare to Care | On-Device IBD & Crohn's Health Management",
  description:
    "100% on-device personal health tracker, private ingredient trigger scanner, and low-FODMAP culinary compiler for Crohn's disease and Ulcerative Colitis.",
  keywords: [
    "IBD tracker",
    "Crohn's disease",
    "Ulcerative Colitis",
    "FODMAP compiler",
    "ingredient trigger scanner",
    "personal health tracker",
  ],
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${jakarta.variable} ${newsreader.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans antialiased bg-background text-foreground">
        <GlobalUXShell>{children}</GlobalUXShell>
      </body>
    </html>
  )
}
