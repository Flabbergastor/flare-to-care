import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { RestroomDetailClient } from "@/components/restrooms/RestroomDetailClient"

type PageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ lat?: string; lng?: string }>
}

function parseCoord(value: string | undefined): number | null {
  if (value === undefined) return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

export default async function RestroomDetailPage(props: PageProps) {
  const params = await props.params
  const searchParams = await props.searchParams
  const id = Number.parseInt(params.id, 10)

  const lat = parseCoord(searchParams.lat)
  const lng = parseCoord(searchParams.lng)

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-1 py-8 md:py-12">
        <div className="container max-w-4xl mx-auto px-4 md:px-8">
          {Number.isFinite(id) ? (
            <RestroomDetailClient restroomId={id} queryLat={lat} queryLng={lng} />
          ) : (
            <div className="editorial-card p-6 text-sm font-bold text-red-700">
              Invalid restroom link.
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
