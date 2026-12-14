import { ExternalLink, ShoppingBag } from "lucide-react"
import { linkPartnerski, REL_PARTNERSKI } from "@/lib/afiliacja"

interface AffiliateOfferProps {
    slug: string
    brandName: string
    countryCode?: string
}

/** Przycisk do sklepu polskiej firmy przez link partnerski (oznaczony jako partnerski). */
export default function AffiliateOffer({ slug, brandName, countryCode }: AffiliateOfferProps) {
    const link = linkPartnerski(slug, countryCode)
    if (!link) return null

    return (
        <div className="bg-brand-soft rounded-3xl px-5 py-5 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
                <p className="text-[15.5px] font-bold text-ink">Kupuj polskie: {brandName}</p>
                <p className="text-sm text-ink-2 mt-0.5">
                    Link partnerski: jeśli coś kupisz, serwis może dostać prowizję. Cena się nie zmienia.
                </p>
            </div>
            <a
                href={link.url}
                target="_blank"
                rel={REL_PARTNERSKI}
                className="inline-flex items-center gap-2 min-h-11 py-2 px-5 rounded-full max-w-full bg-panel text-white text-[15px] font-bold hover:bg-black transition-colors flex-shrink-0"
            >
                <ShoppingBag className="w-4 h-4" />
                {link.sklep ? `Sprawdź ofertę: ${link.sklep}` : "Sprawdź ofertę"}
                <ExternalLink className="w-3.5 h-3.5" />
            </a>
        </div>
    )
}
