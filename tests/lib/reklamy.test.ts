import { describe, expect, it } from "vitest"
import { klientAdsense, slotReklamy, trescAdsTxt, poprawnyKlient } from "@/lib/reklamy"
import { linkPartnerski } from "@/lib/afiliacja"

const WYLACZONE = { adsenseClient: "", sloty: { profil: "1234567890" } }
const WLACZONE = { adsenseClient: " ca-pub-1234567890123456 ", sloty: { profil: "1234567890", blog: "zly-slot" } }

describe("reklamy", () => {
  it("bez identyfikatora wydawcy reklamy są wyłączone", () => {
    expect(klientAdsense(WYLACZONE)).toBeNull()
    expect(slotReklamy("profil", WYLACZONE)).toBeNull()
    expect(trescAdsTxt(WYLACZONE)).toBeNull()
  })

  it("odrzuca niepoprawny identyfikator wydawcy", () => {
    expect(poprawnyKlient("pub-1234567890123456")).toBe(false)
    expect(poprawnyKlient("ca-pub-abc")).toBe(false)
    expect(poprawnyKlient("ca-pub-1234567890123456")).toBe(true)
  })

  it("z identyfikatorem zwraca klienta, poprawne sloty i ads.txt", () => {
    expect(klientAdsense(WLACZONE)).toBe("ca-pub-1234567890123456")
    expect(slotReklamy("profil", WLACZONE)).toBe("1234567890")
    expect(slotReklamy("blog", WLACZONE)).toBeNull()
    expect(slotReklamy("kategoria", WLACZONE)).toBeNull()
    expect(trescAdsTxt(WLACZONE)).toBe("google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n")
  })

  it("konfiguracja w repo ma pusty albo poprawny identyfikator wydawcy", async () => {
    const { default: plik } = await import("@/data/reklamy.json")
    const id = plik.adsenseClient.trim()
    expect(id === "" || poprawnyKlient(id)).toBe(true)
    expect(klientAdsense()).toBe(id === "" ? null : id)
  })
})

describe("linki partnerskie", () => {
  const dane = {
    linki: {
      "polska-marka": { url: "https://sklep.example.pl/?ref=cpf", sklep: "Sklep Marki" },
      "bez-https": { url: "http://sklep.example.pl/" },
      "zly-url": { url: "nie url" },
    },
  }

  it("zwraca link tylko dla polskiej firmy", () => {
    expect(linkPartnerski("polska-marka", "PL", dane)).toEqual({
      url: "https://sklep.example.pl/?ref=cpf",
      sklep: "Sklep Marki",
    })
    expect(linkPartnerski("polska-marka", "pl", dane)).not.toBeNull()
    expect(linkPartnerski("polska-marka", "DE", dane)).toBeNull()
    expect(linkPartnerski("polska-marka", undefined, dane)).toBeNull()
  })

  it("odrzuca brakujące i niebezpieczne adresy", () => {
    expect(linkPartnerski("nie-ma", "PL", dane)).toBeNull()
    expect(linkPartnerski("bez-https", "PL", dane)).toBeNull()
    expect(linkPartnerski("zly-url", "PL", dane)).toBeNull()
    expect(linkPartnerski(undefined, "PL", dane)).toBeNull()
  })
})
