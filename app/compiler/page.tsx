import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { RecipeCulinaryCompiler } from "@/components/compiler/recipe-culinary-compiler"

export default function CompilerPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />

      <main className="flex-1 py-5 sm:py-8 md:py-12">
        <div className="container max-w-4xl mx-auto px-4 md:px-8">
          <RecipeCulinaryCompiler />
        </div>
      </main>

      <Footer />
    </div>
  )
}
