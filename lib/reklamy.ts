// Konfiguracja reklam Google AdSense (data/reklamy.json).
// Reklamy są wyłączone, dopóki w pliku nie ma poprawnego identyfikatora wydawcy:
// wtedy nie ładuje się skrypt AdSense, nie ma /ads.txt i nie renderują się sloty.
import reklamy from "@/data/reklamy.json"

export type MiejsceReklamy = "profil" | "kategoria" | "blog"

export interface KonfiguracjaReklam {
  adsenseClient: string
  sloty: Partial<Record<MiejsceReklamy, string>>
}

const WZOR_KLIENTA = /^ca-pub-\d{10,20}$/
const WZOR_SLOTU = /^\d{6,20}$/

export function poprawnyKlient(id: string | undefined | null): id is string {
  return typeof id === "string" && WZOR_KLIENTA.test(id.trim())
}

/** Identyfikator wydawcy albo null, gdy reklamy są wyłączone. */
export function klientAdsense(konfig: KonfiguracjaReklam = reklamy): string | null {
  const id = konfig.adsenseClient?.trim()
  return poprawnyKlient(id) ? id : null
}

/** Identyfikator jednostki reklamowej dla miejsca albo null (brak reklamy). */
export function slotReklamy(miejsce: MiejsceReklamy, konfig: KonfiguracjaReklam = reklamy): string | null {
  if (!klientAdsense(konfig)) return null
  const slot = konfig.sloty?.[miejsce]?.trim()
  return slot && WZOR_SLOTU.test(slot) ? slot : null
}

/** Treść /ads.txt albo null, gdy reklamy są wyłączone. */
export function trescAdsTxt(konfig: KonfiguracjaReklam = reklamy): string | null {
  const id = klientAdsense(konfig)
  if (!id) return null
  // Wpis wymagany przez Google: domena, identyfikator wydawcy (bez "ca-"), relacja, ID certyfikacji TAG.
  return `google.com, ${id.replace(/^ca-/, "")}, DIRECT, f08c47fec0942fa0\n`
}
