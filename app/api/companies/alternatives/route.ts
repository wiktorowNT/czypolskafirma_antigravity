import { NextResponse } from "next/server"
import { FILTR_PUBLIKACJI } from "@/lib/publikacja"
import { slugify, resolveDisplayName } from "@/lib/slug-utils"
import { checkRateLimit, getClientIp } from "@/lib/rate-limit"

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export async function GET(request: Request) {
    // Limit: 60 odczytow na minute na IP.
    // UWAGA: `checkRateLimit` jest limiterem in-memory. Na Vercel kazda instancja
    // funkcji ma wlasna mape, wiec limit NIE jest wspoldzielony miedzy instancjami
    // i przy wiekszym ruchu da sie go obejsc. Docelowo wspolny magazyn
    // (Redis/Upstash), patrz `docs/BACKLOG_BEZPIECZENSTWO.md`.
    const ip = getClientIp(request)
    const { allowed } = checkRateLimit(ip, "alternatives", { maxRequests: 60, windowSeconds: 60 })
    if (!allowed) {
        return NextResponse.json([], { status: 429 })
    }

    const { searchParams } = new URL(request.url)
    const categorySlug = searchParams.get("category")
    const excludeId = searchParams.get("exclude")
    const limit = searchParams.get("limit") || "6"

    if (!categorySlug) {
        return NextResponse.json([])
    }

    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
        return NextResponse.json({ error: "Missing env vars" }, { status: 500 })
    }

    try {
        // First get category ID from slug
        const catUrl = `${SUPABASE_URL}/rest/v1/categories?select=id&slug=eq.${encodeURIComponent(categorySlug)}&limit=1`
        const catRes = await fetch(catUrl, {
            headers: {
                apikey: SUPABASE_ANON_KEY,
                Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
                Accept: "application/json",
            },
            // Nie cache: "force-cache": Cloudflare Workers (produkcja) rzuca na nim błąd
            // i endpoint oddawał pustą listę. next.revalidate działa na Vercelu, Workers go ignoruje.
            next: { revalidate: 3600 },
        })

        if (!catRes.ok) return NextResponse.json([])
        const catData = await catRes.json()
        if (catData.length === 0) return NextResponse.json([])
        const categoryId = catData[0].id

        // Get Polish companies from the same category (country_code = PL), excluding the current one
        let companiesUrl = `${SUPABASE_URL}/rest/v1/companies?${FILTR_PUBLIKACJI}select=id,name,slug,display_name,website_url,country_code&category_id=eq.${categoryId}&country_code=eq.PL&limit=${limit}&order=name`

        if (excludeId) {
            companiesUrl += `&id=neq.${excludeId}`
        }

        const res = await fetch(companiesUrl, {
            headers: {
                apikey: SUPABASE_ANON_KEY,
                Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
                Accept: "application/json",
            },
            next: { revalidate: 3600 },
        })

        if (!res.ok) return NextResponse.json([])
        const data = await res.json()

        const results = data.map((company: any) => ({
            id: company.id,
            // Kanoniczny slug URL + nazwa marki do wyświetlania
            slug: company.slug ? slugify(company.slug) : company.slug,
            brand: resolveDisplayName(company.display_name, company.slug, company.name),
            website_url: company.website_url,
            country_code: company.country_code,
        }))

        return NextResponse.json(results)
    } catch (err) {
        console.error("[v0] Exception in alternatives fetch:", err)
        return NextResponse.json([])
    }
}
