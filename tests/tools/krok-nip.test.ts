// Krok NIP automatu firm (tools/firmy): czerwone tylko twarde błędy numeru, różnice nazw to informacja.
import { describe, expect, it } from "vitest"
import { podobienstwoNazw } from "@/tools/firmy/lib/tekst.mjs"
import { ocenPewnosc, przeliczTozsamosc, sprawdzNumer, tozsamoscBezNipu, tylkoWykreslona } from "@/tools/firmy/lib/walidacja.mjs"
import { zlozRekord } from "@/tools/firmy/lib/rekord.mjs"
import { promptZbiorczy } from "@/tools/firmy/lib/sledztwo-reczne.mjs"

const NIP_CHERY = "5273097900" // poprawna suma kontrolna
const mfCzynny = (nazwa: string, extra = {}) => ({ nazwa, nip: NIP_CHERY, krs: "0000000001", statusVat: "Czynny", dataWykreslenia: null, ...extra })

describe("podobienstwoNazw: inicjały z kropkami", () => {
  it("H.J. Heinz = HJ HEINZ", () => {
    expect(podobienstwoNazw("HJ HEINZ POLSKA SPÓŁKA Z OGRANICZONĄ ODPOWIEDZIALNOŚCIĄ", "H.J. Heinz Polska Sp. z o.o.")).toBeGreaterThanOrEqual(0.5)
  })
  it("różne spółki nadal się różnią", () => {
    expect(podobienstwoNazw("MODIVO SPÓŁKA AKCYJNA", "CCC S.A.")).toBeLessThan(0.5)
  })
})

describe("sprawdzNumer", () => {
  it("inna nazwa spółki podana przez czat to informacja, nie problem (Omoda → Chery)", () => {
    const r = sprawdzNumer({ nip: NIP_CHERY, nazwa_spolki: "Omoda Auto Poland Sp. z o.o." }, mfCzynny("CHERY POLAND SPÓŁKA Z OGRANICZONĄ ODPOWIEDZIALNOŚCIĄ"))
    expect(r.problemy).toEqual([])
    expect(r.info).toHaveLength(1)
  })
  it("zła suma kontrolna to problem", () => {
    expect(sprawdzNumer({ nip: "1234567890" }, null).problemy[0]).toMatch(/sumę kontrolną/)
  })
  it("brak w Białej Liście to problem", () => {
    expect(sprawdzNumer({ nip: NIP_CHERY }, { brak: true }).problemy[0]).toMatch(/Białej Liście/)
  })
  it("spółka wykreślona: problem z datą", () => {
    const r = sprawdzNumer({ nip: NIP_CHERY }, mfCzynny("LISEK", { dataWykreslenia: "2023-05-31" }))
    expect(r.problemy).toEqual(["MF: podmiot wykreślony 2023-05-31"])
    expect(r.wykreslona).toBe("2023-05-31")
  })
  it("dwa czaty, dwa różne numery: problem", () => {
    const r = sprawdzNumer({ nip: NIP_CHERY }, mfCzynny("CHERY POLAND"), { nipyInne: ["5272429317"] } as any)
    expect(r.problemy[0]).toMatch(/różne numery/)
  })
  it("ten sam numer od drugiego czatu: bez problemu", () => {
    expect(sprawdzNumer({ nip: NIP_CHERY }, mfCzynny("CHERY POLAND"), { nipyInne: [NIP_CHERY] } as any).problemy).toEqual([])
  })
  it("NIP w odpisie KRS inny niż sprawdzany: problem", () => {
    expect(sprawdzNumer({ nip: NIP_CHERY }, mfCzynny("CHERY POLAND"), { nipWgKrs: "5272429317" } as any).problemy[0]).toMatch(/NIP wg KRS/)
  })
})

describe("tylkoWykreslona", () => {
  it("sama wykreślona spółka: osobna grupa", () => {
    expect(tylkoWykreslona({ wykreslona: "2023-05-31", powod: "MF: podmiot wykreślony 2023-05-31" })).toBe(true)
  })
  it("wykreślona plus inny błąd: zwykły konflikt", () => {
    expect(tylkoWykreslona({ wykreslona: "2023-05-31", powod: "MF: podmiot wykreślony 2023-05-31; NIP wg KRS 1 ≠ 2" })).toBe(false)
  })
})

describe("przeliczTozsamosc", () => {
  it("dawny konflikt z samej nazwy przechodzi na OK, zachowując akceptację i wynik KRS", () => {
    const f: any = {
      nazwa: "Omoda",
      uwagiTozsamosci: "nazwa marki nie występuje w nazwie spółki",
      etapy: { tozsamosc: "KONFLIKT" },
      tozsamosc: { nip: NIP_CHERY, nazwa_spolki: "Omoda Auto Poland Sp. z o.o.", status: "KONFLIKT", powod: "nazwa wg MF nie pasuje", mf: mfCzynny("CHERY POLAND SPÓŁKA Z OGRANICZONĄ ODPOWIEDZIALNOŚCIĄ") },
      rejestr: { nip: NIP_CHERY },
    }
    expect(przeliczTozsamosc(f)).toBe(true)
    expect(f.tozsamosc.status).toBe("OK")
    expect(f.etapy.tozsamosc).toBe("OK")
    expect(f.uwagiTozsamosci).toBeUndefined()
  })
  it("niska pewność modelu nadal daje konflikt", () => {
    const f: any = { nazwa: "X", tozsamosc: { nip: NIP_CHERY, pewnosc: "niska", mf: mfCzynny("X") } }
    przeliczTozsamosc(f)
    expect(f.tozsamosc.status).toBe("KONFLIKT")
  })
})

describe("firma bez NIP-u (decyzja w kroku 2)", () => {
  const sheinBezNipu = (): any => ({
    nazwa: "Shein",
    tozsamosc: tozsamoscBezNipu("Shein", "2026-12-08"),
    rejestr: { blad: "bez NIP-u (decyzja właściciela)" },
    sledztwo: {
      country_code: "CN",
      ostateczny_wlasciciel: "Xu Yangtian",
      lancuch: [
        { podmiot: "Infinite Styles Services Co., Ltd", kraj: "IE", rola: "spolka_polska" },
        { podmiot: "Xu Yangtian", kraj: "CN", rola: "ostateczny", zrodlo_url: "https://www.sheingroup.com/annual-report" },
      ],
    },
    opisy: { display_name: "Shein", ownership_description: "Opis właściciela.", business_description: "Opis działalności.", category_slug: "moda" },
  })

  it("tożsamość bez NIP-u nie jest konfliktem, tylko uwagą", () => {
    const o = ocenPewnosc(sheinBezNipu())
    expect(o.konflikty.filter((k: string) => /tożsamość|KRS/.test(k))).toEqual([])
    expect(o.uwagi.some((u: string) => /bez polskiego NIP-u/.test(u))).toBe(true)
    expect(o.uwagi.some((u: string) => /^KRS:/.test(u))).toBe(false)
  })

  it("przeliczTozsamosc nie rusza firmy bez NIP-u", () => {
    const f = sheinBezNipu()
    expect(przeliczTozsamosc(f)).toBe(false)
    expect(f.tozsamosc.status).toBe("BEZ_NIP")
  })

  it("prompt dla czatów każe szukać właściciela marki poza polskimi rejestrami", () => {
    const tekst = promptZbiorczy([sheinBezNipu()], { kategorie: [{ slug: "moda", name: "Moda" }], dzisiaj: "2026-12-08" })
    expect(tekst).toMatch(/bez polskiej spółki z NIP-em/)
    expect(tekst).not.toMatch(/NIP \?/)
  })

  it("rekord: pusty NIP i KRS, nazwa podmiotu z łańcucha, siedziba poza Polską", () => {
    const f = sheinBezNipu()
    zlozRekord(f, { kategorie: [{ id: 1, slug: "moda", name: "Moda" }], dzisiaj: "2026-12-08" })
    expect(f.rekord.nip).toBeNull()
    expect(f.rekord.krs).toBeNull()
    expect(f.rekord.registry_url).toBeNull()
    expect(f.rekord.name).toBe("Infinite Styles Services Co., Ltd")
    expect(f.rekord.siedziba_pl).toBe(false)
  })
})
