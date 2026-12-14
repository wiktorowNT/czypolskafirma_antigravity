// Linki partnerskie do sklepów polskich firm (data/afiliacja.json).
// Pokazujemy je wyłącznie przy firmach z polskim kapitałem, żeby link partnerski
// nigdy nie promował marki, którą serwis klasyfikuje jako zagraniczną.
import afiliacja from "@/data/afiliacja.json"

export interface LinkPartnerski {
  url: string
  sklep?: string
}

export interface DaneAfiliacji {
  linki: Record<string, { url?: string; sklep?: string } | undefined>
}

function bezpiecznyUrl(url: string | undefined): string | null {
  if (!url) return null
  try {
    const u = new URL(url.trim())
    return u.protocol === "https:" ? u.toString() : null
  } catch {
    return null
  }
}

/** Link partnerski dla firmy albo null (brak linku albo firma nie jest polska). */
export function linkPartnerski(
  slug: string | undefined,
  countryCode: string | undefined,
  dane: DaneAfiliacji = afiliacja as DaneAfiliacji,
): LinkPartnerski | null {
  if (!slug || countryCode?.toUpperCase() !== "PL") return null
  const wpis = dane.linki[slug]
  const url = bezpiecznyUrl(wpis?.url)
  if (!url) return null
  const sklep = wpis?.sklep?.trim()
  return sklep ? { url, sklep } : { url }
}

/** Atrybut rel wymagany dla linków partnerskich (Google: sponsored). */
export const REL_PARTNERSKI = "sponsored nofollow noopener noreferrer"
