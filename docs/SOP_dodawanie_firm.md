# SOP: dodawanie firm do bazy (Panel projektu)

> **Projekt:** czypolskafirma.pl · **Wersja:** wrzesień 2026 (panel klikany zastępuje
> wiersz poleceń; ten z kolei zastąpił proces z 5 czatami i Google Sheets). Powiązane:
> `docs/METODOLOGIA_V2_przypadki_brzegowe.md` (zasady klasyfikacji), `docs/SOP_logotypy.md`
> (po imporcie), `docs/AUDYT_PROCESOW_2026-09.md` (dlaczego tak).

Zasada nadrzędna: **automat proponuje, Ty zatwierdzasz.** Nic nie trafia do tabeli
`companies` bez Twojej decyzji. Każde ustalenie właścicielskie ma źródło z datą. Brak
źródła dla pakietu kontrolnego to KONFLIKT, który rozstrzygasz sam.

---

## 0. Domyślna ścieżka: śledztwo w czatach (od 21.09.2026)

Na planie Claude Pro śledztwo automatem (osobne wywołania `claude -p` z wyszukiwaniem dla
każdej firmy) przekraczało limity. Dlatego **domyślnie panel nie wywołuje żadnego modelu**.
Kod robi to, co darmowe (Biała Lista MF, KRS, historia KRS, CRBR, bankier), a śledztwo
i opisy robisz sam w czatach (Gemini, ChatGPT, Claude.ai) na prompcie zbiorczym z panelu.

Nad ekranami partii jest pasek ścieżki. Pokazuje, na którym kroku jesteś i co zrobić teraz.
Menu boczne ma te same numery kroków:

1. **Lista firm i NIP-y**: wklejasz listę z numerami z czatu (`Marka | NIP`, `Marka | NIP | Spółka`,
   tabela z czatu albo kolumny z arkusza). Podgląd od razu pokazuje sumę kontrolną NIP. Panel
   ma gotowe polecenie do czatu o numery. „Utwórz partię i sprawdź NIP-y” uruchamia same rejestry.
2. **Sprawdzenie NIP-ów**: dla każdego numeru wynik z Białej Listy MF (czy firma istnieje, czy nie
   jest wykreślona, status VAT) i z KRS. Tabela ma grupy: **Do decyzji** (zła suma kontrolna, brak
   w Białej Liście, inny NIP w KRS, dwa czaty podały różne numery, brak numeru), **Spółka
   wykreślona** (przyciski „Usuń z partii” / „Szukaj nowego NIP-u”), **Bez NIP-u**, **Do
   sprawdzenia** i zwinięte **Zgodne z rejestrami**. Inna nazwa spółki podana przez czat to tylko
   szary dopisek; „✓ ta spółka jest już w bazie przy…” potwierdza numer, a bursztynowe „ta marka
   jest już w bazie” oznacza duplikat. Wybierasz „Numer dobry”, „Numer do wymiany” (wpisujesz nowy
   albo bierzesz z czatu, potem „Sprawdź w Białej Liście”), „Bez NIP-u, idzie dalej” albo „Pomiń
   firmę”. Nic tu nie szuka numerów automatem.
   **Bez NIP-u** wybierasz, gdy marka nie ma polskiej spółki (np. zagraniczny sklep internetowy)
   albo polska spółka to tylko franczyzobiorca, dystrybutor czy magazyn: werdykt i tak dotyczy
   właściciela marki (reguła B3). Taka firma idzie do czatów bez faktów z polskich rejestrów,
   z poleceniem szukania właściciela marki w źródłach globalnych; w bazie ma pusty NIP i KRS,
   a jako nazwę podmiot stojący za marką. Przy markach polskich NIP zostaje wymagany: KRS i CRBR
   to najmocniejsze dowody właścicielskie.
   Po zmianie reguł starą partię przeliczysz bez zapytań do MF:
   `node tools/firmy/przelicz-nip.mjs --partia NAZWA --zapisz`.
   „Numer dobry” przy czerwonej firmie jest zapamiętywany (w przeglądzie to uwaga, nie konflikt).
   Polski oddział zagranicznej spółki („… ODDZIAŁ W POLSCE”) bez wpisu w Białej Liście jest żółty,
   nie czerwony: oddziały często nie są czynnymi podatnikami VAT. Taki oddział nie ma też danych
   z KRS w partii, śledztwo robią czaty.
3. **Rejestry**: odpis KRS, historia wspólników, CRBR, giełda (pobierane razem ze sprawdzeniem NIP).
4. **Śledztwo w czatach** → 5. **Rozstrzygnięcie w Claude** → 6. **Przegląd** → 7. **Import** → 8. **Logotypy i publikacja**.
   Import pokazuje firmy tylko na podglądzie Vercel; na czypolskafirma.pl trafiają razem
   z logotypami dopiero po kliknięciu **„Opublikuj”** na końcu kroku 8.

**Śledztwo w czatach:**

- Wybierz czat, z którym pracujesz, i kliknij „Kopiuj prompt”. Domyślnie panel dzieli firmy na
  równe paczki do 30 firm (84 firmy = 3 x 28); każdą paczkę wklejasz w nowej rozmowie. Przy
  większych paczkach czaty ucinają odpowiedź i gubią firmy (przy 42 firmach Gemini oddał 22,
  ChatGPT 23) i szukają płycej. Można też wybrać 2, 3 albo 4 równe paczki, po 10–50 firm,
  wszystkie naraz albo wpisać własną liczbę.
  W prompcie są już fakty z rejestrów, metodologia (Ostateczny Właściciel, Efektywna Kontrola,
  Złota Klatka, drzewo D1–D4 i reguły B1–B12) i wzór odpowiedzi w JSON.
- Wklej prompt do czatu z włączonym wyszukiwaniem. Odpowiedź wklej z powrotem do panelu. Parser
  toleruje tekst wokół, brak bloku ```json i drobne błędy składni. Ucięta odpowiedź:
  napisz w czacie „kontynuuj” i wklej każdą część osobno. Zakres „bez odpowiedzi od wybranego
  czatu” zbuduje prompt tylko dla brakujących firm.
- Im więcej czatów, tym lepsze rozstrzygnięcie (np. Gemini, ChatGPT, Grok, Perplexity). Zapis
  trafia od razu do partii (`sledztwaReczne`, razem z surową odpowiedzią), odświeżenie strony
  niczego nie gubi.

**Rozstrzygnięcie w Claude (krok 5):** panel zapisuje folder `data/robocze/rozstrzygniecie/<partia>/`
(poza gitem): `00-instrukcja.md` oraz `czesc-01.md`, `czesc-02.md`… Domyślnie części są składane
według rozmiaru, do ok. 150 tys. znaków (ok. 40 tys. tokenów, zwykle ok. 10 firm), bez skracania
czegokolwiek. Firmy, przy których czaty wskazują różne kraje, idą na początek. Przy każdej firmie jest
linia „zgodność czatów”. Można też wybrać stały podział po 10–50 firm. W części przy
każdej firmie są fakty z rejestrów (procenty policzone z udziałów, historia KRS jako lista wpisów,
uwaga o wspólnikach poniżej 10%, spółki osobowe i cywilne opisane wprost) oraz pełne odpowiedzi
wszystkich czatów. Instrukcja każe Claude'owi rozstrzygać wg hierarchii źródeł (nie większością),
sprawdzać sporne rzeczy w internecie, traktować agregatory tylko jako trop i pisać opisy od nowa
według twardych zasad stylu.

- **Claude Code:** przycisk „Kopiuj polecenie dla Claude Code”, wklejasz w nowej rozmowie. Claude
  zleca każdą część osobnemu podagentowi, po kolei (jeden naraz, nie równolegle, żeby nie
  wyczerpywać limitu tokenów naraz), i zapisuje `wynik-NN.json` w tym samym folderze. Po przerwie
  przez limit wznawia przerwanego podagenta zamiast zaczynać od zera.
- **Claude.ai:** do każdej części nowa rozmowa z załączoną instrukcją i jedną częścią; wynik
  wklejasz do panelu albo zapisujesz jako `wynik-NN.json`.
- Koszt: ok. 15 tys. tokenów na 10 firm przy 4 czatach, plus wyszukiwania w internecie.
- „Wczytaj wyniki” zapisuje wersję „Rozstrzygnięcie” i od razu ją przyjmuje: firma trafia do
  przeglądu z wyjaśnieniem Claude'a w uwagach. Gdy ekran kroku 5 jest otwarty, panel co 8 s sam
  wczytuje nowe i zmienione pliki `wynik-NN.json` (pole „wczytuj automatycznie”). Wynik identyczny
  z już przyjętym nie jest przyjmowany ponownie, więc decyzje i poprawki z przeglądu zostają.

Pewność po rozstrzygnięciu liczy kod:

- WYSOKA tylko, gdy każde ogniwo kontrolne (pakiet kontrolny i ostateczny właściciel) ma źródło
  poziomu 1–2; agregatory (rejestr.io, aleo, bizraport, compabase, gowork, reddit…) to poziom 4,
  a przy wspólnikach potwierdzonych w KRS panel sam podmienia ich link na odpis KRS,
- rozstrzygnięcie zgodne z co najmniej 2 czatami = kontrola zgodna; pojedynczy odmienny czat
  trafia do uwag, nie do konfliktu,
- mniej niż 2 zgodne czaty albo konflikt wskazany przez Claude'a = KONFLIKT,
- jeden czat na wejściu = najwyżej ŚREDNIA.

**Porównanie wersji** (podgląd pod krokiem 5): czaty i rozstrzygnięcie obok siebie. Tu można przy
dowolnej firmie ręcznie przyjąć inną wersję albo „Cofnij przyjęcie”.

**Automat Claude (opcja płatna):** na przystanku NIP, w zwiniętej sekcji „Śledztwo automatem
Claude”. To kilkaset tysięcy do ponad miliona tokenów na firmę z limitu subskrypcji. Używaj
tylko dla pojedynczej trudnej firmy (pozostałe oznacz „Pomiń”). Opis kroków automatu jest niżej.

---

## 1. Co robi automat (opcja płatna)

Dla każdej firmy z listy (albo z kategorii) wykonuje pięć kroków i zapisuje wynik do pliku
partii `data/robocze/automat/partia-<nazwa>.json`:

| Krok | Kto | Co |
|---|---|---|
| 1. Tożsamość | model (Sonnet, WebSearch) + kod | nazwa marki → NIP i KRS głównej spółki operacyjnej; kod sprawdza NIP w Białej Liście MF i w KRS: nazwy i numery muszą się zgadzać, inaczej KONFLIKT „tożsamość" |
| 2. Rejestry | kod | odpis aktualny KRS (forma, kapitał, wspólnicy, jedyny akcjonariusz, akcje uprzywilejowane), odpis pełny (historia wspólników z datami), akcjonariat z bankier.pl dla spółek z GPW |
| 3. Śledztwo | model (Sonnet, WebSearch/WebFetch) | łańcuch własności do szczytu, każde ogniwo z % głosów, źródłem i datą; klasyfikacja wg drzewa V2 z podaniem reguły; historia; luki |
| 4. Samokontrola | model (osobny kontekst, WebFetch) | mechanicznie stosuje drzewo do łańcucha z kroku 3, pobiera cytowane źródła i sprawdza, czy potwierdzają tezę; sprawdza zgodność z KRS |
| 5. Opisy | model (Sonnet, WebFetch strony firmy) | `ownership_description` (KTO → JAK → STAN → NIUANS, liczby tylko z łańcucha), `business_description`, `display_name`, marki, kategoria |

Między krokiem 2 a 3 jest **przystanek na NIP**: automat pokazuje, w jakie spółki trafił,
i czeka na Twoje potwierdzenie. Dzięki temu nie marnuje czasu i limitu zapytań na firmę
ze złym numerem. Przystanek można wyłączyć przy zakładaniu partii.

Potem kod waliduje rekord (kody krajów ze słownika, długości, em-dashe, slug, duplikaty)
i wylicza pewność:

> **Wspólna kontrola 50/50 (reguła B5):** w przeglądzie partii wpisz drugi kraj w polu
> „Drugi kraj — tylko wspólna kontrola 50/50” (np. `CH`). Przy JV z Polską: kraj kapitału =
> kraj zagraniczny, drugi kraj = `PL`. Import zapisuje go w kolumnie `country_code_2`
> (migracja `tools/sql/2026-10-16-country-code-2.sql`). Firmy już w bazie: Supabase →
> Table Editor → `companies` → kolumna `country_code_2`.

- **WYSOKA**: każde ogniwo kontrolne (pakiet kontrolny i ostateczny właściciel) ma źródło
  poziomu 1–2 (KRS, CRBR, raport spółki, strona IR), samokontrola albo porównanie czatów
  zgodne, bez reguł B5/B10/B11/B12. Odpis KRS samej polskiej spółki nie wystarcza, gdy nad
  jej wspólnikiem stoi ktoś potwierdzony tylko w mediach.
- **ŚREDNIA**: kontrola udokumentowana tylko w mediach albo drobne luki.
- **KONFLIKT**: brak źródła kontroli, niezgoda między śledztwem a kontrolą, KRS przeczy
  modelowi, tożsamość niejednoznaczna, trwająca transakcja, kraj spoza słownika, firma
  już w bazie z innym krajem, niezgoda innego modelu z konsylium.

Dane rejestrowe pobiera kod, nie model. Model dostaje je jako fakty i nie może ich zmienić.
Treści stron internetowych są dla modelu danymi, nie poleceniami.

---

## 2. Jak uruchomić panel

Na pulpicie jest skrót **„CzyPolskaFirma - Panel projektu"**. Dwa kliknięcia otwierają panel
w przeglądarce (`http://localhost:3010/`), bez okna terminala. Drugie kliknięcie w ikonę
nie uruchamia drugiego panelu, tylko otwiera ten, który już działa.

Panel działa wyłącznie na tym komputerze i tylko lokalnie. Musi tak być: korzysta
z subskrypcji Claude zalogowanej na tej maszynie i z klucza `service_role` do bazy.

Zamykanie: przycisk **Zamknij panel** w lewym dolnym rogu strony. Samo zamknięcie karty
przeglądarki nie zatrzymuje panelu (i nie przerywa pracy automatu, co jest celowe).

Skrót wskazuje na `tools/firmy/panel.vbs`, ten uruchamia `tools/firmy/panel.cmd`,
a ten `node tools/firmy/panel.mjs`. Gdyby skrót zginął, odtworzysz go, przeciągając
`panel.vbs` na pulpit z wciśniętym Alt (albo poproś o to model).

### Wymagania (jednorazowo)

1. **Claude Code zalogowane na subskrypcji.** W terminalu (nie w panelu) uruchom raz:

   ```bash
   claude auth login
   ```

   Panel pokazuje to na ekranie „Firmy: start" jako pierwszą lampkę. Alternatywa: token
   z `claude setup-token` wpisany do `.env.local` jako `CLAUDE_CODE_OAUTH_TOKEN=...`.
   Automat wywołuje `claude -p` (tryb headless) na tej sesji; nie potrzebuje klucza API
   i nie generuje osobnych kosztów, zużywa limity subskrypcji.

2. **`.env.local`** (już jest): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   (odczyt), `SUPABASE_SERVICE_ROLE_KEY` (tylko do importu).

3. **Kolumny `sources` i `confidence`** w tabeli `companies`: uruchom raz w Supabase
   SQL Editor plik `tools/sql/2026-09-17-sources-confidence.sql`. Bez nich import
   działa, ale źródła zostają tylko w pliku partii. Panel sygnalizuje brak lampką.

Żadnych innych kluczy. Rejestry (KRS, MF) są bez klucza. Rejestr beneficjentów (CRBR)
jest opcjonalny (pole „Sprawdź beneficjentów w CRBR"): automat steruje wtedy przeglądarką
(puppeteer, ok. 3 s na firmę) i zapisuje wyłącznie dane zagregowane (liczba beneficjentów,
obywatelstwa, rodzaj uprawnień, procenty), bez nazwisk i numerów PESEL. Przydaje się przy
spółkach akcyjnych niepublicznych (KRS nie pokazuje akcjonariatu, CRBR pokazuje osoby
z >25%) i przy regule B7.

---

## 3. Przebieg partii (klikany)

### Ekran 1: Firmy: start (dawniej „Gotowość”)

Trzy lampki: logowanie Claude, Gemini API i limit zapytań do Białej Listy MF na dziś
(100 na dobę, jedno zapytanie na firmę). Połączenie z bazą, kolumny `sources`/`confidence`
i backup pokazuje Centrum projektu (lampki „Narzędzia do firm” i „Backup bazy”).
Czerwona lampka mówi, co zrobić.

### Ekran 2: Nowa partia

Dwa tryby wejścia:

- **Wpisuję nazwy firm** — każda w osobnej linii. Jeśli znasz NIP, dopisz go po kresce:
  `Nałęczowianka | 7160001594`. Wtedy krok 1 jest pomijany.
- **Wybieram kategorię** — model proponuje N marek z kategorii, pomijając te, które
  już są w bazie.

**Numery NIP z Gemini (za darmo).** Pod polem nazw jest rozwijany blok „Numery NIP
z Gemini”: **Kopiuj polecenie dla Gemini** (z listą firm bez numeru) → wklejasz je do Gemini
w Antigravity albo na gemini.google.com (wyszukiwanie w ramach subskrypcji Google) →
wklejasz odpowiedź i klikasz **Wczytaj numery**. Panel dopisuje `Nazwa | NIP` do listy,
odrzuca numery ze złą sumą kontrolną, a firmy bez numeru zostawia do wyszukania przez
Claude (albo je usuwasz). Krok 1 dla firm z numerem nie zużywa wtedy żadnych tokenów;
numery i tak sprawdzają Biała Lista MF i KRS. Ten sam blok jest na przystanku NIP dla
firm oznaczonych „Szukaj numeru ponownie”.

Automatyczne podłączenie Gemini (bez kopiowania) wymaga klucza API z wyszukiwaniem Google;
na darmowym kluczu AI Studio wyszukiwanie jest zablokowane (stan: wrzesień 2026), a Gemini
CLI nie działa na kontach prywatnych. Lampka Gemini na ekranie „Firmy: start” pokazuje stan.

Opcje: przystanek na NIP (domyślnie włączony), dokładniejsza kontrola (Opus zamiast
Sonneta w kroku 4), CRBR, re-weryfikacja. Pod przyciskiem widać liczbę firm, szacowany
czas i zużycie limitu MF.

Automat pracuje 2 firmy naraz, 3–6 minut na firmę.

### Ekran „Praca w toku"

Pasek postępu, lista firm z numerem kroku (1–5), szacowany czas do końca, przycisk
**Zatrzymaj** i podgląd logu („Pokaż szczegóły techniczne"). Możesz zamknąć przeglądarkę
— automat pracuje dalej. Przerwaną partię zawsze da się dokończyć: otwórz ją z „Moich
partii" i kliknij dalej.

### Ekran „Przystanek na NIP"

Tabela: marka, znaleziony NIP (pole do edycji), nazwa spółki z rejestru, wynik
sprawdzenia. Stany: *zgadza się*, *do sprawdzenia* (numer zaakceptowany mimo ostrzeżenia albo
oddział zagranicznej spółki), *nie zgadza się*, *spółka wykreślona*, *bez NIP-u* (patrz krok 2
wyżej).

- poprawiasz numer → **Zapisz poprawki i sprawdź ponownie** (sprawdza tylko poprawione),
- odznaczasz firmę, która ma nie iść dalej,
- **Numery potwierdzone: dalej do czatów** dobiera brakujące dane z rejestrów (bez modelu) i prowadzi do
  ekranu „Śledztwo w czatach”; stare błędy limitu z partii znikają (kopia pliku:
  `kopia-przed-czatami-partia-<nazwa>.json`),
- sekcja **Śledztwo automatem Claude** uruchamia kroki 3–5 automatem (płatne, patrz sekcja 0).

### Ekran 3: Moje partie

Lista partii z licznikami (pewne / do obejrzenia / konflikty / zatwierdzone) i stanem.
Kliknięcie „Otwórz" prowadzi tam, gdzie trzeba: do przystanku, do pracy w toku albo
do przeglądu. Partie na ścieżce ręcznej otwierają się na bieżącym kroku z paska ścieżki.

### Ekran 4: Przegląd

Konflikty na górze, z listą powodów. Pod nazwą firmy jest ściągawka: kraj i właściciel z każdego
czatu (zielone zgodne z rekordem, czerwone niezgodne) i z rozstrzygnięcia, a przy ŚREDNIEJ ramka
„Dlaczego nie WYSOKA” z ogniwami, które mają tylko źródło medialne, agregator albo brak linku.
Skróty klawiszowe (poza polami tekstowymi): Z zatwierdź, O odrzuć, P do poprawy, J/→ następna,
K/← poprzednia, Esc wyjście z pola. Po decyzji aktywna staje się następna firma. Przycisk
„Jedna firma naraz” pokazuje tylko bieżącą kartę. Przy każdej firmie: pola do edycji (kraj, właściciel,
opisy, kategoria, marki), łańcuch własności ze źródłami, dane z KRS, wynik samokontroli
z oceną każdego źródła, porównanie z obecnym rekordem (jeśli firma jest w bazie).

- **Zatwierdź wszystkie gotowe**: jedyny przycisk hurtowy w nagłówku. Jednym kliknięciem
  zatwierdza firmy bez konfliktu i bez braków, o których jeszcze nie zdecydowałeś (WYSOKA
  i ŚREDNIA). Wynik pokazuje się na stronie; strona nie otwiera okienek przeglądarki.
- Konflikty przeglądasz pojedynczo: popraw pola → **Zatwierdź** i potwierdź na karcie
  („Tak, zatwierdź mimo konfliktu”), albo **Odrzuć**, albo **Do poprawy** (zostaje w partii
  z Twoją notatką). Konflikty o braku kraju znikają, gdy kraj jest już wpisany.
- Wybór kategorii jest obowiązkowy przed importem nowej firmy.

Decyzje zapisują się do pliku partii; strona nie ma dostępu do bazy.

### Ekran „Konsylium modeli" (opcjonalne, zalecane przy nowej kategorii)

Trzy kroki na jednej stronie: **Kopiuj pytanie** (z wyborem: wszystkie firmy czy tylko
niezatwierdzone) → przyciski otwierające Gemini, ChatGPT, Groka i Perplexity (najlepiej
z włączonym wyszukiwaniem) → pole, do którego wklejasz odpowiedź, i **Porównaj**.

Program dopasowuje wiersze do firm i porównuje kraj i właściciela:

- niezgoda → KONFLIKT z opisem, co model twierdzi i jakie podaje źródło; hurtowe
  zatwierdzenie tej firmy zostaje cofnięte, a firma pojawia się na dole ekranu konsylium
  w zestawieniu „moje ustalenie ↔ twierdzenie modelu",
- zgoda → notatka „konsylium: N modeli zgodnych". Zgoda innych modeli **nie podnosi**
  pewności ponad to, co dają źródła (modele mylą się razem), ale niezgoda zawsze ją obniża.

Możesz wkleić odpowiedzi kilku modeli po kolei. To zastępuje dawne porównywanie 5 tabel
na oko.

### Ekran 5: Import do bazy

**Pokaż, co się zmieni** — tabela: zielone „nowa firma", niebieskie „aktualizacja"
(z zapisem *było → jest* dla kraju i właściciela), czerwone „zablokowana" z powodem
(np. brak kategorii). Przy aktualizacji nadpisywane są tylko pola właścicielskie
i opisowe; nic nie jest kasowane.

**Zapisz do bazy** pyta o potwierdzenie, robi backup całej tabeli, a potem zapisuje
`verified_at` = dziś, `sources`, `confidence`, `brands`, `brand_aliases`. Postęp widać
w oknie logu pod tabelą.

Zapis nie zmienia jeszcze czypolskafirma.pl (od 29.09.2026, kolumna `published`,
`tools/sql/2026-09-29-published.sql`):

- **nowe firmy** trafiają do bazy z `published = false`. Podgląd Vercel (`develop`)
  i `npm run dev` pokazują je normalnie, produkcja je ukrywa (`lib/publikacja.ts`:
  filtr w `getSupabaseServerClient` i w zapytaniach REST do `companies`);
- **aktualizacje** istniejących firm czekają w pliku partii (`import.czekaNaPublikacje`)
  i zapisują się do bazy dopiero przy publikacji. Na podglądzie ich nie widać, więc
  sprawdzasz je w przeglądzie i w tabeli *było → jest*.

### Ekran 6: Logotypy

- **Pobierz logotypy** — tylko dla firm, które ich nie mają.
- **Przygotuj obrazki** — obrazki OG do udostępniania w mediach społecznościowych.
- **Wyślij logotypy na podgląd** — commit i push plików `public/logos` oraz
  `public/logos-og` na gałąź `develop`. Przycisk jest aktywny tylko na `develop`
  i tylko gdy są nowe pliki. Produkcja (`main`) się nie zmienia.
- **Opublikuj na czypolskafirma.pl** — lista tego, co czeka: nowe firmy (z linkami do
  podglądu, można odznaczyć te, które mają poczekać), aktualizacje firm i zmiany w kodzie.
  Kolejność: backup (gdy są aktualizacje) → `published = true` i zapis aktualizacji →
  przewinięcie `main` do `origin/develop` → czekanie na build produkcji na Vercelu.
  Przycisk jest wyłączony, gdy build podglądu trwa albo się nie udał, gdy na `main` jest
  coś spoza `develop` i gdy w bazie brakuje kolumny `published`.

Audyt wzrokowy nowych znaków: wg `docs/SOP_logotypy.md` (Logo Fixer).

### Ekran 7: Backup

Lista ostatnich kopii (Dysk Google i dysk lokalny) oraz przycisk **Zrób backup teraz**.

---

## 4. Re-weryfikacja istniejących rekordów

W „Nowej partii" zaznacz **„To firmy, które już są w bazie"** i wklej listę
`Nazwa | NIP`. W przeglądzie każda firma ma blok „Reweryfikacja rekordu": kraj,
właściciel, NIP było → jest. Każda różnica to KONFLIKT do Twojej decyzji; zatwierdzenie
i import robią UPDATE tylko pól właścicielskich i ustawiają `verified_at`.

Rytm z `METODOLOGIA_V2`: 12 miesięcy dla zwykłych firm, 6 dla giełdowych i portfelowych
PE, natychmiast po newsie o przejęciu (kandydaci z PR-ów automatu treści).

---

## 5. Tryb ręczny (bez logowania albo z innym modelem)

`--reczny` (z wiersza poleceń, patrz dodatek) zamiast wołać Claude zapisuje prompt każdego
kroku do `data/robocze/automat/reczne/<partia>/<firma>.<krok>.prompt.md`. Wklejasz go do
dowolnego modelu, odpowiedź (czysty JSON wg schematu z końca pliku) zapisujesz jako
`<firma>.<krok>.odpowiedz.json` i uruchamiasz automat ponownie z tą samą partią.
Tak działała walidacja z września 2026 (prompty wykonywał Sonnet). Ten sam mechanizm
pozwala przepuścić cały krok przez Gemini czy GPT, jeśli chcesz porównać modele
na poziomie śledztwa, a nie tylko werdyktu.

---

## 6. Backup bazy (niezależnie od importu)

Poza przyciskiem w panelu backup robi się sam: zadanie „CzyPolskaFirma backup bazy"
w Harmonogramie zadań Windows uruchamia w niedziele o 10:00 (albo przy najbliższym
włączeniu komputera) `tools/firmy/backup-tygodniowy.cmd`, który zapisuje plik na
`G:\Mój dysk\zapisy supabase czypolskafirma` (log: `data/robocze/backup/backup.log`).
Podgląd: Harmonogram zadań → Biblioteka → „CzyPolskaFirma backup bazy".

---

## 7. Wzorzec opisu właścicielskiego (do oceny w przeglądzie)

3–5 zdań: **KTO** kontroluje (z % głosów) → **JAK** do tego doszło (rok założenia,
przejęcia, IPO, strony transakcji) → **STAN OBECNY** (free float, pakiety mniejszościowe,
wehikuły pośrednie z krajem rejestracji) → **NIUANS** (franczyza, fundusz, Skarb Państwa,
holding w Luksemburgu). Ton suchy, liczby zamiast przymiotników, żadnych em-dashy.

Wzór (Biedronka): „Sieć Biedronka należy do portugalskiej grupy Jerónimo Martins, obecnej
w Polsce od 1995 roku. Jej operator, Jeronimo Martins Polska S.A., jest spółką zależną
notowanego w Lizbonie koncernu Jerónimo Martins SGPS S.A. Największym akcjonariuszem
koncernu (ok. 56% akcji) jest holding Sociedade Francisco Manuel dos Santos, kontrolowany
przez rodzinę Soares dos Santos. Polska to największy rynek grupy."

---

## 8. Gdy coś nie działa

| Objaw | Co zrobić |
|---|---|
| Ikona z pulpitu nic nie robi | uruchom `tools/firmy/panel.cmd` dwuklikiem — pokaże błąd w oknie terminala |
| Panel otwiera się, ale lampka „Claude" jest czerwona | `claude auth login` w terminalu, albo token w `.env.local` |
| Firma kończy z „błąd: timeout" | otwórz partię ponownie i kliknij dalej; krok śledztwa ma 25 min limitu |
| MF: „HTTP 429" albo blokada | limit 100 zapytań/dobę wyczerpany; poczekaj do północy (partia 40 firm to 40 zapytań) |
| KRS: „brak podmiotu (404)" | zły numer KRS z kroku 1 albo podmiot spoza rejestru przedsiębiorców; popraw NIP na przystanku i sprawdź ponownie |
| Wszystko ląduje w KONFLIKT | sprawdź, czy śledztwo zwraca źródła (pole `lancuch[].zrodlo_url`); bez źródeł pewność nie może być wyższa |
| Import: „column companies.sources does not exist" | uruchom `tools/sql/2026-09-17-sources-confidence.sql` |
| Panel: „W bazie nie ma jeszcze kolumny published” | uruchom `tools/sql/2026-09-29-published.sql`; bez niej import od razu pokazuje firmy na produkcji |
| „Automat już pracuje" | trwa inna partia; zatrzymaj ją na ekranie „Praca w toku" albo poczekaj |

Pliki: `tools/firmy/panel.mjs` + `panel.html` (panel), `panel.vbs` i `panel.cmd`
(uruchamianie z pulpitu), `automat.mjs` (przebieg), `lib/prompty.mjs` (prompty
i metodologia w wersji dla modelu), `lib/walidacja.mjs` (reguły pewności),
`lib/rejestry.mjs` (KRS, MF, Bankier, licznik zapytań), `lib/przeglad-api.mjs`
(decyzje i konsylium), `lib/import-lib.mjs` (plan i zapis importu), `przeglad.mjs`
+ `przeglad.html` (osobna strona przeglądu), `import.mjs`, `backup.mjs`.

Stare narzędzia `tools/porownywarka-*.html` i `tools/weryfikator-nip.html` zostają jako
doraźne; `tools/pipeline-v2.html` usunięto (miał wpisany klucz service_role).

---

## Dodatek: to samo z wiersza poleceń

Panel tylko klika w te same skrypty. Gdy potrzeba czegoś nietypowego (tryb ręczny,
inne modele, `--przelicz`), działa dotychczasowy sposób:

```bash
node tools/firmy/automat.mjs --firmy "Mokate, Wedel, Vila" --partia 2026-09-20
node tools/firmy/automat.mjs --plik data/robocze/automat/kandydaci.txt --partia 2026-09-20
node tools/firmy/automat.mjs --kategoria kosmetyki --seed 40
node tools/firmy/automat.mjs --partia 2026-09-20 --stop-po-nip     # przystanek na NIP
node tools/firmy/przeglad.mjs --partia 2026-09-20                  # sam przegląd
node tools/firmy/import.mjs --partia 2026-09-20                    # próbnie
node tools/firmy/import.mjs --partia 2026-09-20 --apply            # zapis
node tools/firmy/backup.mjs --do "G:\Mój dysk\zapisy supabase czypolskafirma"
node tools/fetch-logos.mjs
node tools/generate-og-assets.mjs logos
```

Opcje automatu: `--rownolegle N`, `--model-kontrola opus`, `--reweryfikacja`, `--reczny`,
`--bez-gieldy`, `--crbr`, `--tylko-rejestry`, `--przelicz`, `--stop-po-nip`.
Panel na innym porcie: `node tools/firmy/panel.mjs --port 3011 --bez-przegladarki`.
