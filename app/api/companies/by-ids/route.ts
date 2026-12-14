import { NextResponse } from "next/server"
import { FILTR_PUBLIKACJI } from "@/lib/publikacja"
import { slugify, resolveDisplayName } from "@/lib/slug-utils"
import { checkRateLimit, getClientIp } from "@/lib/rate-limit"

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export async function GET(request: Request) {
    // Limit: 60 odczytow na minute na IP (lista ulubionych, do 50 id na zapytanie).
    // UWAGA: `checkRateLimit` jest limiterem in-memory. Na Vercel kazda instancja
    // funkcji ma wlasna mape, wiec limit NIE jest wspoldzielony miedzy instancjami
    // i przy wiekszym ruchu da sie go obejsc. Docelowo wspolny magazyn
    // (Redis/Upstash), patrz `docs/BACKLOG_BEZPIECZENSTWO.md`.
    const ip = getClientIp(request)
    const { allowed } = checkRateLimit(ip, "by-ids", { maxRequests: 60, windowSeconds: 60 })
    if (!allowed) {
        return NextResponse.json([], { status: 429 })
    }

    const { searchParams } = new URL(request.url)
    const ids = searchParams.get("ids")

    if (!ids) {
        return NextResponse.json([])
    }

    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
        return NextResponse.json({ error: "Missing env vars" }, { status: 500 })
    }

    const idList = ids.split(",").filter(Boolean)
    if (idList.length === 0) {
        return NextResponse.json([])
    }

    // Cap at 50 to prevent abuse
    const cappedIds = idList.slice(0, 50)

    try {
        // Use PostgREST 'in' filter
        const filter = `id=in.(${cappedIds.map(id => encodeURIComponent(id)).join(",")})`
        const url = `${SUPABASE_URL}/rest/v1/companies?${FILTR_PUBLIKACJI}select=id,name,slug,display_name,website_url,country_code,country_code_2,siedziba_pl,vat_czynny,categories(name,slug)&${filter}`

        const res = await fetch(url, {
            headers: {
                apikey: SUPABASE_ANON_KEY,
                Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
                Accept: "application/json",
            },
            // Nie cache: "force-cache": Cloudflare Workers (produkcja) rzuca na nim błąd
            // i endpoint oddawał pustą listę. next.revalidate działa na Vercelu, Workers go ignoruje.
            next: { revalidate: 3600 },
        })

        if (!res.ok) {
            const text = await res.text()
            console.error("[by-ids] Supabase fetch failed:", text)
            return NextResponse.json([])
        }

        const data = await res.json()

        const results = data.map((company: any) => ({
            id: company.id,
            slug: company.slug ? slugify(company.slug) : company.id,
            brand: resolveDisplayName(company.display_name, company.slug, company.name),
            company: company.name,
            category: company.categories?.name || "Inne",
            categorySlug: company.categories?.slug || "inne",
            website_url: company.website_url,
            country_code: company.country_code,
            country_code_2: company.country_code_2,
            siedziba_pl: company.siedziba_pl,
            vat_czynny: company.vat_czynny,
        }))

        return NextResponse.json(results)
    } catch (err) {
        console.error("[by-ids] Exception:", err)
        return NextResponse.json([])
    }
}
