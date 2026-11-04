import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { RestroomList } from "@/components/restrooms/RestroomList"

export default function RestroomsPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />

      <main className="flex-1 py-8 md:py-12">
        <div className="container max-w-6xl mx-auto px-4 md:px-8">
          <RestroomList />
        </div>
      </main>

      <Footer />
    </div>
  )
}
