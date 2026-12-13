# CLAUDE.md — Instrukcja pracy dla AI w projekcie CzyPolskaFirma

> Ten plik jest wczytywany automatycznie na starcie każdej sesji. Zawiera zasady,
> których AI musi bezwzględnie przestrzegać przy pracy nad projektem.
> **Strona produkcyjna:** https://czypolskafirma.pl

---

## 1. O projekcie

CzyPolskaFirma promuje **patriotyzm gospodarczy** w Polsce. Serwis weryfikuje
pochodzenie kapitału popularnych firm działających w Polsce i uświadamia
konsumentom, czy marka postrzegana jako „polska" rzeczywiście należy do polskiego
kapitału.

Sercem projektu jest **analityka właścicielska**. Obowiązują trzy ścisłe zasady
klasyfikacji:

1. **Zasada Ostatecznego Właściciela** — patrzymy na szczyt piramidy właścicielskiej
   i ignorujemy raje podatkowe. Jeśli polski założyciel trzyma udziały przez spółkę
   na Cyprze, kapitał traktujemy jako **polski**.
2. **Zasada Efektywnej Kontroli** — o przynależności decyduje pakiet kontrolny
   (zwykle powyżej 50% udziałów), a nie pojedyncze mniejszościowe pakiety.
3. **Zasada Złotej Klatki** — historycznie polskie marki przejęte przez obcy kapitał
   (np. Wedel, Żabka) klasyfikujemy jako **zagraniczne**.

Pełna metodologia weryfikacji: `docs/SOP_dodawanie_firm.md`.

---

## 2. ⛔ Zasady krytyczne (workflow) — czytaj zawsze

- **ABSOLUTNY ZAKAZ zmian na gałęzi `main`.** `main` = produkcja. Nigdy nie
  commituj, nie merge'uj ani nie proponuj zmian bezpośrednio na `main`.
- **Cała praca odbywa się na gałęzi `develop`** (podpięta pod Vercel preview).
- **Planuj przed większymi zmianami.** Zanim wprowadzisz istotne zmiany w kodzie,
  najpierw przedstaw krótki plan i **poczekaj na wyraźną akceptację** właściciela
  (Wiktora).
- **Nie ruszaj `.env.local`** ani żadnych sekretów. Nie wypisuj kluczy w odpowiedziach.
- Merge `develop` → `main` wykonuje **wyłącznie właściciel** po weryfikacji na
  podglądzie Vercel. Możesz też wykonać ty na wyraźną prośbę właściciela.

**Podgląd (Vercel preview gałęzi `develop`):**
https://czypolskafirmalive-git-develop-wiktorow123-3833s-projects.vercel.app/

Szczegóły: `docs/DEVELOPMENT_WORKFLOW.md`.

> **⚠️ Hosting tymczasowy (od 12.11.2026): Cloudflare Workers, powrót na Vercel w toku.**
> Vercel wyłączył wdrożenia po wyczerpaniu limitu, więc produkcja `czypolskafirma.pl` stoi
> na Cloudflare. **13.12.2026 limit się odnowił**: podgląd `develop` znów się buduje.
> Brakuje przepięcia domeny na Vercel (robi to właściciel). Dopóki
> `curl -sI https://czypolskafirma.pl` pokazuje `server: cloudflare`, obowiązuje:
> - `main` zostaje czystym Next.js pod Vercel. Wszystko, co dotyczy Cloudflare (vinext,
>   `worker/`, `cloudflare.config.ts`, `vite.config.ts`, `tools/cloudflare/`), jest **tylko
>   na gałęzi `cloudflare`** — nie scalaj jej do `develop` ani `main`.
> - Wdrożenie robi `.github/workflows/wdrozenie-cloudflare.yml`: push do `main` (oraz
>   codziennie ok. północy i ręcznie) → `main` + gałąź `cloudflare` → build → Cloudflare.
> - Nie usuwaj tego workflow przed przepięciem domeny, bo publikacja przestałaby
>   aktualizować stronę.
> - Opis i lista kroków powrotu (ze stanem): `docs/DEVELOPMENT_WORKFLOW.md`, sekcja 6.

---

## 3. Stack technologiczny

| Warstwa       | Technologia                                                        |
|---------------|--------------------------------------------------------------------|
| Framework     | Next.js **15.5** (App Router)                                      |
| Frontend      | React 19, Tailwind CSS **v4**, komponenty na bazie Radix UI       |
| Ikony         | lucide-react                                                       |
| Baza / backend| Supabase (`@supabase/supabase-js`) — tabela `companies`             |
| Hosting       | Vercel (tymczasowo Cloudflare Workers, gałąź `cloudflare`, do przepięcia domeny) |
| Skrypty       | Node.js (ESM `.mjs`) — czyszczenie danych, aktualizacja URL-i, loga |

Runtime: Node 22. Menedżer pakietów: npm.

### Komendy

```bash
npm run dev     # serwer deweloperski
npm run build   # build produkcyjny (sprawdza typy i lint; błąd przerywa build)
npm run lint    # ESLint (eslint.config.mjs), pełniejszy niż lint w buildzie
npm run start   # serwer produkcyjny (po build)
npm test        # testy jednostkowe (vitest, tests/), bez bazy; uruchamiaj przed scaleniem
```

> `npm run save` robi `git add . && git commit -m "auto-save" && git push`.
> **Używać ostrożnie** — commituje wszystko na bieżącą gałąź. Nigdy na `main`.

---

## 4. Mapa repozytorium

```
app/                       # Next.js App Router
├─ page.tsx                # strona główna
├─ layout.tsx              # layout, opengraph, robots, sitemap
├─ api/                    # API routes
│  ├─ companies/           # lista, wyszukiwanie, count, by-ids, alternatives, views
│  ├─ categories/          # kategorie
│  ├─ generator/           # wyszukiwarka generatora
│  ├─ logo/ · stats/ · tools/ · zglos-firme/
├─ firma/[slug]/           # profil firmy (CompanyProfileClient.tsx)
├─ kategoria/[slug]/       # strona kategorii
├─ szukaj/ · ulubione/ · metodologia/ · o-projekcie/
├─ narzedzia/              # generator, logo-fixer
└─ regulamin/ · polityka-prywatnosci/

components/                # komponenty React (CompanyCard, CompanyGrid, Hero, FAQ, ...)
lib/
├─ supabase/               # client.ts (browser), server.ts, get-companies, get-categories
├─ company-utils.ts · countries.ts · rate-limit.ts
data/                      # categories.json, company-details.json (dane statyczne)
docs/                      # dokumentacja projektu (workflow, SOP, backup)
tools/                     # narzędzia pomocnicze (logotypy, lint treści, okładki)
├─ firmy/                  # automat dodawania firm (automat, przeglad, import, backup)
public/                    # zasoby statyczne
tests/                     # testy vitest (`npm test`), atrapy Supabase/fetch, fixtures bloga
```

> **Uwaga na routing:** profile firm są pod `app/firma/[slug]` (slug, nie UUID).
> Starszy zapis w dokumentach mówiący o `/firma/[id]` jest nieaktualny.

---

## 5. Model danych — tabela `companies` (Supabase)

Kluczowe pola przechowywane dla każdej firmy:

- `slug` — identyfikator w URL
- `nip` — numer NIP głównej spółki zarejestrowanej w Polsce
- `owner_name` — ostateczny właściciel (szczyt piramidy); w starszych dokumentach nazywany `ultimate_owner`
- `country_code` — kod kraju pochodzenia kapitału
- `country_code_2` — drugi kraj tylko przy wspólnej kontroli 50/50 (reguła B5); werdykt liczy się po `country_code`
- `ownership_description` — uzasadnienie struktury właścicielskiej
- `business_description` — neutralny opis działalności firmy

Pola dodane we wrześniu 2026: `verified_at` (data weryfikacji), `sources` (jsonb, źródła
z datami), `confidence` (WYSOKA/SREDNIA/KONFLIKT).

**Pipeline danych:** automat `tools/firmy/` (tożsamość → KRS/MF → śledztwo → samokontrola
→ opisy → przegląd na localhost → import z dry-run). Nic nie trafia do bazy bez
zatwierdzenia właściciela. Pełna procedura: `docs/SOP_dodawanie_firm.md`.

---

## 6. Konwencje

- Język treści serwisu: **polski**. Nazwy plików/dokumentów po polsku są OK.
- Nowe skrypty jednorazowe (migracje URL-i, dane) → katalog `tools/`, format ESM `.mjs`.
- Nie commituj dużych artefaktów buildu ani wygenerowanych bundli, jeśli da się tego uniknąć.
- Przy zmianach w API/danych sprawdź spójność z `lib/supabase/*` i typami.
- Backup bazy: wg `docs/BACKUP_STRATEGY.md` (zrzuty na Google Drive, nie w repo).

---

## 7. Dokumenty referencyjne

- `docs/PROCESY.md` — **ściągi procesów** (kiedy, gdzie, kroki); czyta je Centrum projektu w Panelu projektu
- `data/panel/rytm.json` — rytm projektu (czynności cykliczne) i przypomnienia z datą;
  odhaczenia właściciela są lokalnie w `data/panel/stan.json` (poza gitem).
  Na pytanie „co mam dziś zrobić?” przeczytaj oba pliki i odpowiedz tak, jak pokazuje
  Centrum projektu. Nowe przypomnienie („przypomnij mi…”) dopisz do `przypomnienia`
  w `rytm.json`; zmiana procesu = aktualizacja karty w `docs/PROCESY.md`.
- `data/panel/dziennik.json` — dziennik zmian (notatki). Gdy zmieniasz sposób, w jaki coś się
  robi (proces, workflow, narzędzie), dopisz notatkę: `{ id, data, tekst, proces, autor: "Claude" }`
  (id w formacie `RRRR-MM-DD-cokolwiek`, `proces` = id karty z `PROCESY.md` albo null).
- `data/panel/metryki.json` — metryki miesięczne wpisywane przez właściciela w panelu.
- `docs/PLAN_ROZWOJU_2026-11.md` — plan rozwoju XI 2026 – II 2027 (sezon → pomiar → decyzja); na pytanie „co dalej z projektem?” zacznij od niego
- `docs/DEVELOPMENT_WORKFLOW.md` — workflow git i proces akceptacji
- `docs/SOP_dodawanie_firm.md` — automat dodawania firm i przegląd partii
- `docs/METODOLOGIA_V2_przypadki_brzegowe.md` — drzewo decyzyjne i reguły brzegowe (wersja obowiązująca)
- `docs/AUDYT_PROCESOW_2026-09.md` — audyt procesów i projekt automatu
- `docs/SOP_logotypy.md` — zarządzanie logotypami firm (fetch, audyt, Logo Fixer)
- `docs/AUTOMATYZACJA_TRESCI.md` — codzienny automat treści (blog + X + FB) na GitHub Actions
- `docs/BACKUP_STRATEGY.md` — strategia backupu bazy

> Część dokumentacji jest lustrzana z Notion (workspace „Projekt czypolskafirma").
> Przy rozbieżnościach źródłem prawdy dla kodu i narzędzi jest repozytorium.
