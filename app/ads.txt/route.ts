// /ads.txt dla Google AdSense, generowany z data/reklamy.json.
// Gdy reklamy są wyłączone (brak identyfikatora wydawcy), zwraca 404.
import { trescAdsTxt } from "@/lib/reklamy"

export const dynamic = "force-static"

export function GET() {
  const tresc = trescAdsTxt()
  if (!tresc) return new Response("Not found", { status: 404 })
  return new Response(tresc, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
}
