import type { Metadata } from "next"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { DirectoryContent } from "@/components/directory/directory-content"

export const metadata: Metadata = {
  title: "Care & Wellness Directory | Flare to Care",
  description:
    "Find nearby IBD-friendly doctors, registered dietitians, therapists, acupuncturists, and physical therapists ranked by distance with zero external tracking.",
}

export default function DirectoryPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <DirectoryContent />
      <Footer />
    </div>
  )
}
