// Walidacja rekordu w kodzie (nie w modelu) i mechaniczne reguły pewności.
import { czyNip, kodyKrajow, maMyslniki, normalizujNazwe, podobienstwoNazw, slugify } from "./tekst.mjs";

export const STATUSY = ["WYSOKA", "SREDNIA", "KONFLIKT"];

// Reguły brzegowe z METODOLOGIA_V2, które zawsze idą do decyzji właściciela.
const REGULY_ZAWSZE_KONFLIKT = ["B5", "B10", "B11", "B12"];
// Poziom 1: rejestry, dokumenty spółek i decyzje UOKiK (zgody na koncentrację wskazują przejmującego). Agregatory giełdowe (bankier, stooq, biznesradar) to poziom 3:
// przepisują zawiadomienia, ale nie są źródłem pierwotnym.
const POZIOM_REJESTR = /krs|crbr|uokik\.gov\.pl|ceidg|company-information\.service\.gov\.uk|ariregister|espi|ebi|raport[-_ ](biez|rocz|okres)|prospekt|gpw\.pl|api-krs|relacje[-_ ]inwestorskie|investor[-_ ]relations|\/\/ir\.|\/ir\/|annual[-_ ]report|sec\.gov|companieshouse|handelsregister|kvk\.nl|lbr\.lu/i;
const POZIOM_IR = /\.(com|pl|de|fr|nl|lu|ch|es|it|se|dk|fi|no|uk|co\.uk|us)\/(?:.*)(investor|inwestor|akcjonariat|shareholder|ownership|struktura|about|o-nas|o-firmie|company|grupa|group)/i;

// Agregatory i serwisy pośrednie: tylko trop, nigdy źródło ogniwa. Sprawdzane PRZED rejestrami,
// bo ich adresy często zawierają "/krs/" (rejestr.io/krs/..., bizraport.pl/krs/...).
const AGREGATOR = /wikipedia|wikidata|crunchbase|linkedin|aleo\.com|rejestr\.io|krs-pobierz|mojepanstwo|owler|zoominfo|bizraport|compabase|gowork|reddit|stockwatch|inforegister|infoveriti|krsonline|imsig|firmy\.net|panoramafirm|pkt\.pl|dnb\.com|opencorporates|northdata|forum|facebook|instagram|x\.com\/|twitter/i;

export function poziomZrodla(url) {
  const u = String(url || "");
  if (!u) return 5;
  if (AGREGATOR.test(u)) return 4;
  if (POZIOM_REJESTR.test(u)) return 1;
  if (POZIOM_IR.test(u)) return 2;
  if (/^https?:\/\//.test(u)) return 3;
  return 5;
}

// Obywatelstwa beneficjentów z podsumowania CRBR ("... obywatelstwa: PL, DE.") jako lista kodów.
export function obywatelstwaCrbr(firma) {
  const m = String(firma?.crbr?.podsumowanie || "").match(/obywatelstwa:\s*([A-Z, ]+)/);
  return m ? m[1].split(",").map((x) => x.trim()).filter(Boolean) : [];
}

export function walidujRekord(rekord, kategorie) {
  const bledy = [], ostrzezenia = [];
  const kody = kodyKrajow();
  const r = rekord || {};
  if (!r.name) bledy.push("brak name");
  if (!r.slug || r.slug !== slugify(r.slug)) bledy.push(`slug niekanoniczny: ${r.slug}`);
  if (!r.country_code) bledy.push("brak country_code");
  else if (!kody[r.country_code]) bledy.push(`country_code ${r.country_code} spoza słownika lib/countries.ts`);
  // Wspólna kontrola 50/50 (reguła B5 metodologii): opcjonalny drugi kraj.
  if (r.country_code_2) {
    if (!kody[r.country_code_2]) bledy.push(`country_code_2 ${r.country_code_2} spoza słownika lib/countries.ts`);
    else if (r.country_code_2 === r.country_code) bledy.push("country_code_2 taki sam jak country_code");
    else if (r.country_code === "PL") bledy.push("JV 50/50 z Polską: country_code = kraj zagraniczny, country_code_2 = PL (reguła B5)");
  }
  if (!r.owner_name) bledy.push("brak owner_name");
  const od = String(r.ownership_description || "");
  if (od.length < 150) bledy.push(`ownership_description za krótki (${od.length} zn.)`);
  if (od.length > 1400) ostrzezenia.push(`ownership_description długi (${od.length} zn.)`);
  const zd = od.split(/[.!?]\s/).filter((z) => z.trim().length > 20).length;
  if (zd < 3) ostrzezenia.push("ownership_description ma mniej niż 3 zdania");
  if (/\[DO WERYFIKACJI/i.test(od)) ostrzezenia.push("ownership_description zawiera [DO WERYFIKACJI]");
  const bd = String(r.business_description || "");
  if (bd.length < 60) bledy.push(`business_description za krótki (${bd.length} zn.)`);
  if (bd.length > 500) ostrzezenia.push(`business_description długi (${bd.length} zn.)`);
  if (/(właściciel|akcjonariusz|udziały|przejął|przejęcie|kapitał|fundusz|należy do)/i.test(bd)) ostrzezenia.push("business_description zahacza o wątki właścicielskie");
  if (maMyslniki(od) || maMyslniki(bd)) bledy.push("em-dash/en-dash w opisie (zakaz stylu)");
  if (/(lider|najwyższ|najlepsz|renomowan|dynamicznie)/i.test(bd)) ostrzezenia.push("business_description ma frazesy marketingowe");
  if (r.category_slug && kategorie && !kategorie.some((k) => k.slug === r.category_slug)) bledy.push(`kategoria ${r.category_slug} nie istnieje w bazie`);
  if (!r.category_slug) ostrzezenia.push("brak kategorii (uzupełnij w przeglądzie)");
  if (r.website_url && !/^https?:\/\//.test(r.website_url)) bledy.push("website_url bez http(s)");
  return { bledy, ostrzezenia };
}

// Pakiety mniejszościowe i free float nie kontrolują, nawet gdy razem przekraczają 25%.
const pakietyKontrolne = (lancuch) => lancuch.filter((o) => !["mniejszosciowy", "free_float"].includes(o.rola) && ((o.proc_glosow ?? o.proc_kapitalu ?? 0) >= 25 || o.rola === "kontrolujacy"));

// Ogniwa, po których liczy się poziom źródeł: pakiet kontrolny i ostateczny właściciel (bez polskiej spółki).
export function ogniwaKontrolne(lancuch = []) {
  const kontrolne = pakietyKontrolne(lancuch);
  return lancuch.filter((o) => !["spolka_polska", "mniejszosciowy", "free_float"].includes(o.rola) && (kontrolne.includes(o) || o.rola === "ostateczny"));
}

// Konflikt tożsamości, który nie blokuje: numer zaakceptowany ręcznie w kroku 2 albo polski oddział
// zagranicznej spółki, którego jedynym problemem jest brak w Białej Liście MF (oddziały często nie
// są czynnymi podatnikami VAT, więc w wykazie ich nie ma, choć NIP jest prawdziwy).
// Krok NIP: ocena numeru na danych z rejestrów, bez modeli. Czerwone (problemy) są tylko twarde
// błędy numeru; to, że nazwa marki albo nazwa spółki podana przez czat różni się od rejestru, jest
// informacją (marki prawie nigdy nie są w nazwie spółki: Lenor → Procter & Gamble).
// x: { nip, krs, nazwa_spolki } (nazwa_spolki = to, co podał czat albo model), mf: wynik Białej Listy.
// Opcje: nipyInne — inne numery podane dla tej marki (np. z drugiego czatu); nipWgKrs — NIP z odpisu KRS.
export function sprawdzNumer(x, mf, { nipyInne = [], nipWgKrs = null } = {}) {
  const problemy = [], info = [];
  const inne = [...new Set(nipyInne.filter((n) => n && n !== x.nip))];
  if (inne.length) problemy.push(`czaty podały różne numery: ${[x.nip, ...inne].join(" / ")}`);
  if (!czyNip(x.nip)) {
    problemy.unshift(`NIP ${x.nip || "(pusty)"} ma złą sumę kontrolną`);
    return { problemy, info, wykreslona: null };
  }
  if (!mf || mf.brak || mf.blad) {
    problemy.unshift(`MF: ${mf?.blad || "NIP nie występuje w Białej Liście"}`);
    return { problemy, info, wykreslona: null };
  }
  if (mf.krs && x.krs && mf.krs !== x.krs) problemy.push(`KRS wg MF ${mf.krs} ≠ KRS wg modelu ${x.krs}`);
  if (nipWgKrs && nipWgKrs !== x.nip) problemy.push(`NIP wg KRS ${nipWgKrs} ≠ ${x.nip}`);
  if (mf.dataWykreslenia) problemy.push(`MF: podmiot wykreślony ${mf.dataWykreslenia}`);
  if (x.nazwa_spolki && mf.nazwa && podobienstwoNazw(mf.nazwa, x.nazwa_spolki) < 0.5) info.push(`czat podał spółkę „${x.nazwa_spolki}”, w rejestrze jest „${mf.nazwa}”`);
  return { problemy, info, wykreslona: mf.dataWykreslenia || null };
}

// Przelicza status tożsamości firmy na zapisanych danych (bez zapytań do rejestrów), np. po zmianie
// reguł. Zachowuje akceptację ręczną i wynik modelu "niska pewność". Zwraca true, gdy coś się zmieniło.
export function przeliczTozsamosc(f) {
  const t = f.tozsamosc;
  if (!t || !t.nip) return false;
  const przed = JSON.stringify([t.status, t.powod, t.info, t.wykreslona, f.uwagiTozsamosci]);
  const nipWgKrs = f.rejestr && !f.rejestr.blad ? f.rejestr.nip || null : null;
  const ocena = sprawdzNumer(t, t.mf, { nipyInne: f.nipyInne || [], nipWgKrs });
  const problemy = [...ocena.problemy];
  if (t.pewnosc === "niska") problemy.push(`model: niska pewność (${t.uwagi || ""})`);
  t.status = problemy.length ? "KONFLIKT" : "OK";
  t.powod = problemy.join("; ") || null;
  t.info = ocena.info;
  t.wykreslona = ocena.wykreslona;
  delete f.uwagiTozsamosci;
  if (f.etapy && f.etapy.tozsamosc && /^(OK|KONFLIKT)$/.test(f.etapy.tozsamosc)) f.etapy.tozsamosc = t.status;
  return przed !== JSON.stringify([t.status, t.powod, t.info, t.wykreslona, f.uwagiTozsamosci]);
}

// Firma bez NIP-u z decyzji właściciela (krok 2, „Bez NIP-u, idzie dalej”): marka zagraniczna bez
// polskiej spółki albo polska spółka to tylko franczyzobiorca, dystrybutor czy magazyn (reguła B3:
// klasyfikujemy właściciela marki). Właściciela ustala śledztwo ze źródeł globalnych.
export const bezNipu = (t) => !!t?.bezNip;
export function tozsamoscBezNipu(nazwa, data) {
  return { nazwa_marki: nazwa, nip: null, krs: null, bezNip: true, status: "BEZ_NIP", powod: null, zrodla: ["decyzja właściciela: bez polskiego NIP-u"], pewnosc: "wysoka", zModelu: false, data };
}

// Spółka wykreślona to osobny przypadek: marka upadła albo działa pod nową spółką. Decyzja
// (usuń / szukaj nowego numeru) należy do właściciela, więc panel pokazuje to jako osobną grupę.
export function tylkoWykreslona(t) {
  return !!t?.wykreslona && String(t.powod || "").split("; ").every((p) => /^MF: podmiot wykreślony/.test(p));
}

export function tozsamoscDoAkceptacji(t) {
  if (!t || t.status !== "KONFLIKT") return null;
  if (t.zaakceptowana) return `numer zaakceptowany ręcznie mimo: ${t.powod || "ostrzeżenia rejestrów"}`;
  const tylkoBrakMf = /^MF: (brak podmiotu w wykazie|NIP nie występuje w Białej Liście)$/.test(String(t.powod || ""));
  if (tylkoBrakMf && /ODDZIAŁ/i.test(`${t.nazwa_spolki || ""} ${t.spolkaPodana || ""}`)) return "oddział zagranicznej spółki, nie ma go w Białej Liście MF (zwykle nie jest czynnym podatnikiem VAT); sprawdź nazwę oddziału";
  return null;
}

// Łączy ustalenia z kroków: tożsamość, rejestr, śledztwo, kontrola. Zwraca status i listę konfliktów.
export function ocenPewnosc(firma) {
  const konflikty = [], uwagi = [];
  const t = firma.tozsamosc || {}, rej = firma.rejestr || {}, sl = firma.sledztwo || {}, k = firma.kontrola || {};

  // 1. Tożsamość
  const akceptacja = tozsamoscDoAkceptacji(t);
  if (akceptacja) uwagi.push(`tożsamość: ${akceptacja}`);
  else if (t.status === "KONFLIKT") konflikty.push(`tożsamość: ${t.powod || "MF, KRS i nazwa marki nie zgadzają się"}`);
  if (bezNipu(t)) uwagi.push("tożsamość: bez polskiego NIP-u (decyzja w kroku 2); właściciel ustalony ze źródeł poza rejestrami polskimi");
  if (t.istniejeWBazie && firma.tryb !== "reweryfikacja") uwagi.push(`firma jest już w bazie jako ${t.istniejeWBazie.slug} (${t.istniejeWBazie.country_code})`);

  // 2. Śledztwo vs kontrola
  if (!sl.country_code) konflikty.push("śledztwo nie ustaliło country_code");
  if (k.country_code && sl.country_code && k.country_code !== sl.country_code) konflikty.push(`kontrola: kraj ${k.country_code} ≠ śledztwo ${sl.country_code}`);
  if (k.ostateczny_wlasciciel && sl.ostateczny_wlasciciel && podobienstwoNazw(k.ostateczny_wlasciciel, sl.ostateczny_wlasciciel) < 0.5) {
    konflikty.push(`kontrola: właściciel "${k.ostateczny_wlasciciel}" ≠ "${sl.ostateczny_wlasciciel}"`);
  }
  if (k.zgadza_sie === false) konflikty.push(`kontrola nie potwierdza klasyfikacji: ${(k.zastrzezenia || []).join("; ") || "bez uzasadnienia"}`);
  for (const z of k.zrodla_zweryfikowane || []) if (z.potwierdza === false) konflikty.push(`źródło nie potwierdza tezy: ${z.url} (${z.uwaga || ""})`);

  // 3. Łańcuch własności. Pakiet kontrolny bez źródła to tylko uwaga (właściciel i tak zatwierdza
  // bez dociekania), ale bez źródła rejestru/IR firma nie dostanie WYSOKA (poziom 5 niżej).
  const lancuch = sl.lancuch || [];
  const kontrolne = pakietyKontrolne(lancuch);
  if (!lancuch.length) konflikty.push("brak łańcucha własności");
  const bezZrodla = lancuch.filter((o) => !o.zrodlo_url);
  if (kontrolne.some((o) => !o.zrodlo_url) || (!kontrolne.length && bezZrodla.length)) uwagi.push("pakiet kontrolny bez źródła");
  // Poziom źródeł liczy się po najsłabszym ogniwie kontrolnym (pakiet kontrolny i ostateczny
  // właściciel), nie po najlepszym w łańcuchu: odpis KRS polskiej spółki nie potwierdza tego,
  // kto stoi nad jej wspólnikami. Samo źródło medialne dla któregoś ogniwa = najwyżej ŚREDNIA.
  const ogniwa = ogniwaKontrolne(lancuch);
  const poziomKontroli = ogniwa.length ? Math.max(...ogniwa.map((o) => poziomZrodla(o.zrodlo_url))) : 5;
  const najslabsze = ogniwa.filter((o) => poziomZrodla(o.zrodlo_url) > 2).map((o) => o.podmiot);
  const wRegulach = String(sl.regula || "").toUpperCase();
  for (const b of REGULY_ZAWSZE_KONFLIKT) if (wRegulach.includes(b)) konflikty.push(`reguła ${b} wymaga decyzji właściciela`);
  if (sl.transakcja_w_toku) konflikty.push(`trwająca transakcja: ${sl.transakcja_w_toku}`);
  if ((sl.luki || []).length) uwagi.push(`luki: ${sl.luki.join("; ")}`);

  // 4. Rejestr vs śledztwo (sp. z o.o. z jednym wspólnikiem 100%: nazwa wspólnika musi wystąpić w łańcuchu)
  const wsp = [...(rej.wspolnicy || []), ...(rej.jedynyAkcjonariusz || [])].filter((w) => w.calosc);
  if (wsp.length === 1) {
    const w = wsp[0];
    // Osoba z ukrytym w API KRS nazwiskiem: po nazwie się nie połączy, więc wystarczy ogniwo
    // kontrolne z krajem zgodnym z obywatelstwem w CRBR (bez CRBR: PL) i ze 100% albo bez procentu,
    // jeśli jest jedynym ogniwem kontrolnym (100% i tak wynika z KRS).
    const obyw = obywatelstwaCrbr(firma);
    const nadSpolka = lancuch.filter((o) => ["ostateczny", "kontrolujacy"].includes(o.rola));
    const osoba100 = /nazwisko zamaskowane/i.test(w.nazwa || "") && nadSpolka.some((o) => {
      const proc = o.proc_glosow ?? o.proc_kapitalu;
      return (proc === 100 || (proc == null && nadSpolka.length === 1)) && (obyw.length ? obyw.includes(o.kraj) : o.kraj === "PL");
    });
    const jest = osoba100 || lancuch.some((o) => podobienstwoNazw(o.podmiot, w.nazwa) >= 0.5);
    if (!jest) konflikty.push(`KRS: 100% ma "${w.nazwa}", a łańcuch go nie zawiera`);
  }
  if (rej.blad && !bezNipu(t)) uwagi.push(`KRS: ${rej.blad}`);
  if ((rej.giełda?.akcjonariusze || []).length) {
    const najw = rej.giełda.akcjonariusze.filter((a) => !/pozostali|pozostałe|free float|inni/i.test(a.nazwa)).sort((a, b) => (b.procGlosow || b.procKapitalu || 0) - (a.procGlosow || a.procKapitalu || 0))[0];
    if (najw && !lancuch.some((o) => podobienstwoNazw(o.podmiot, najw.nazwa) >= 0.4)) uwagi.push(`akcjonariat GPW: największy pakiet "${najw.nazwa}" (${najw.procGlosow ?? najw.procKapitalu}%) nie występuje w łańcuchu`);
  }

  // 5. Konsylium innych modeli (z przeglądu)
  for (const kz of firma.konsylium || []) {
    if (kz.zgoda === false) konflikty.push(`konsylium ${kz.model}: kraj ${kz.country_code || "?"}, właściciel "${kz.ultimate_owner || "?"}"${kz.uwagi ? ` (${kz.uwagi})` : ""}`);
  }

  // 6. Walidacja techniczna
  for (const b of firma.walidacja?.bledy || []) konflikty.push(`walidacja: ${b}`);

  // Samokontrola może tylko obniżyć pewność, nigdy podnieść.
  if (k.pewnosc_proponowana === "KONFLIKT") konflikty.push(`kontrola proponuje KONFLIKT: ${(k.zastrzezenia || [])[0] || "bez uzasadnienia"}`);
  let status;
  if (konflikty.length) status = "KONFLIKT";
  else if (poziomKontroli <= 2 && k.zgadza_sie === true && k.pewnosc_proponowana !== "SREDNIA") status = "WYSOKA";
  else status = "SREDNIA";
  if (status === "SREDNIA" && k.pewnosc_proponowana === "SREDNIA" && (k.zastrzezenia || []).length) uwagi.push(`kontrola: ${k.zastrzezenia[0].slice(0, 220)}`);
  const zgodneKonsylium = (firma.konsylium || []).filter((x) => x.zgoda === true).length;
  if (zgodneKonsylium) uwagi.push(`konsylium: ${zgodneKonsylium} model(e) zgodne`);
  if (status === "SREDNIA" && najslabsze.length) uwagi.push(`tylko źródło medialne albo pośrednie dla: ${najslabsze.join(", ")} (WYSOKA wymaga rejestru albo strony IR)`);
  return { status, konflikty: [...new Set(konflikty)], uwagi, poziomZrodel: poziomKontroli };
}

export function normalizujKrajOdModelu(kod) {
  const k = String(kod || "").trim().toUpperCase();
  if (k === "UK") return "GB";
  if (k === "USA") return "US";
  if (k === "??" || k === "?") return "";
  return k.length === 2 ? k : "";
}

export { normalizujNazwe };
