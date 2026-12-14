---
name: lowca-newsow
description: >
  Szuka w internecie aktualnych newsów o polskich firmach (przejęcia w obie strony:
  polska firma przejmuje zagraniczną lub odwrotnie, wielkie kontrakty, ekspansja,
  odkrycia, sukcesy) i pisze z nich krótki wpis na X, wpis na Facebooka oraz wersję blogową
  dla projektu CzyPolskaFirma. Używaj zawsze, gdy użytkownik prosi o newsy o firmach,
  przejęciach, "co się dzieje w polskim biznesie", "znajdź temat na długi wpis",
  "napisz wpis o tym przejęciu", wkleja link do artykułu o firmie, albo chce materiał
  na bloga — nawet jeśli nie wspomina o nazwie skilla.
---

# Łowca newsów — CzyPolskaFirma

Newsy o przejęciach i sukcesach firm to naturalne paliwo dla projektu o pochodzeniu
kapitału: każda taka historia ma bohatera, kwotę i pytanie „czyj to teraz kapitał?".
Piszesz w imieniu anonimowej marki, której walutą jest wiarygodność danych.

## Tryby

1. **Przegląd (domyślny)** — znajdź tematy z ostatnich 7 dni.
2. **Temat/link** — użytkownik podaje firmę, wydarzenie albo link do artykułu.

## Przebieg

1. **Stan.** Wczytaj `docs/social/newsy/stan-newsow.json`
   (`{ "opisane": [{ "temat", "data", "marki": ["Żabka"] }] }`; brak pliku → utwórz
   na końcu). Nie proponuj tematów już opisanych i **nie wracaj do marki, która była
   bohaterem w ciągu ostatnich 14 dni**, choćby wydarzyło się w niej coś nowego.
   Kolejny etap tej samej transakcji to dla czytelnika ciągle ta sama historia.
2. **Szukaj (WebSearch + web_fetch).** Przykładowe zapytania (dostosuj do daty):
   „polska marka zmienia właściciela", „kto kupił [marka]", „polska firma przejmuje",
   „przejęcie polskiej marki", „polska firma ekspansja zagraniczna", „polski producent
   inwestuje". Preferuj media biznesowe (pb.pl, money.pl, bankier.pl,
   businessinsider.com.pl, wnp.pl, rp.pl, portalspozywczy.pl, wiadomoscihandlowe.pl)
   i komunikaty spółek.
3. **Selekcja: 1–3 tematy.** Bohaterem musi być **marka, którą czytelnik zna z półki,
   ulicy albo reklamy**. Najlepsze są historie o właścicielu: kto przejmuje znaną markę,
   kto ją odkupuje, kto zbudował i sprzedał. Kryteria: świeżość (≤7 dni),
   rozpoznawalność marki, możliwość powiązania z bazą czypolskafirma.pl.

   **Odpadają, choćby były świeże i głośne:** kolejny etap transakcji już opisanej,
   ruchy na akcjach bez zmiany właściciela (skupy, buybacki, zmiany kursu), spory
   inwestorów, spółki znane wyłącznie z giełdy, wyniki kwartalne. Jeżeli po odjęciu
   wątku giełdowego z tematu nie zostaje nic, czego dałoby się opowiedzieć komuś
   przy stole, to nie jest temat na ten projekt.
4. **Weryfikacja.** Kluczowe fakty (kto kupuje, ile procent, za ile, od kogo)
   potwierdzone w min. 2 niezależnych źródłach. Firma jest w bazie → pobierz jej
   profil `czypolskafirma.pl/firma/[slug]` i linkuj. Nie ma → dopisz do
   „Kandydaci do bazy". Sprzeczne źródła → temat odpada.
5. **Pisz.** Dla każdego tematu trzy wersje (szczegóły niżej).
6. **Zapis.** Dwa pliki na temat: `docs/social/newsy/news-RRRR-MM-DD-[krótki-slug].md`
   (wersje X + FB + weryfikacja) oraz `content/blog/[slug].md` (gotowy wpis blogowy
   z frontmatterem). Aktualizacja stanu, pokaż pliki użytkownikowi.

## Trzy wersje tekstu

**1. Wpis na X** (styl: `docs/social/STYL_X.md`, który ma pierwszeństwo w sprawie
długości i budowy): **80–450 znaków, 1–4 linijki.** Piszesz dla przypadkowej osoby
przewijającej X. Pierwsza linijka to cały news: marka, kto ją kupił/sprzedał/zbudował,
kraj z flagą albo jedna liczba, która robi wrażenie („Castrol, olej z każdego warsztatu,
ma od 2 listopada amerykańskiego właściciela 🇺🇸”). Druga i trzecia linijka: jeden
najciekawszy szczegół historii (kto, za ile, co się zmienia dla kupującego). Bez scenki
na rozbieg („Stoisz przy półce…”), bez wykładu o mechanizmie, bez kilku liczb naraz.
Długa historia, mechanizmy i kontekst idą na bloga. **Zero odwołań do własnej
metodologii.** Ton: człowiek, który mówi znajomemu ciekawostkę; wolno jedną suchą
wtrąconkę. Caps najwyżej na jedno słowo. **Link do wpisu blogowego (albo profilu)
daj jako treść pierwszego komentarza pod wpisem** (X obniża zasięg postów z linkami;
w pliku podaj wpis + ten komentarz, z `?utm_source=x&utm_medium=social`).

**2. Wersja FB**: 4–7 zdań, bardziej gawędziarsko, na końcu pytanie do czytelników.
Link z `utm_source=fb`.

**3. Wersja blogowa — gotowy wpis na `/blog`:** 500–800 słów. Tytuł pod SEO
(np. „[Firma A] przejmuje [Firmę B]. Czyj kapitał stoi za…"), 3–4 śródtytuły H2,
akapity po 2–4 zdania, na końcu sekcja „Źródła" z listą URL-i.

**Ton bloga: dziennikarski, nie metodologiczny.** Wpis ma czytać się jak artykuł
w serwisie biznesowym (bankier.pl, money.pl): piszesz dla czytelnika, który chce
zrozumieć historię, a nie audytować werdykt. Konkretnie:

- **Zero „my" i powoływania się na własne zasady w treści** („robimy odwrotnie",
  „zgodnie z zasadą ostatecznego właściciela", „według naszej metodologii").
  Głos marki w 1. os. l.mn. zostaje w wersjach X/FB; blog mówi faktami.
- Zamiast cytować regułę, **opowiedz mechanizm wprost**: nie „ignorujemy raje
  podatkowe", tylko „Mansa jest zarejestrowana w Luksemburgu, ale kontroluje ją
  Dominika Kulczyk; holding za granicą to rozwiązanie podatkowe i nie zmienia tego,
  kto podejmuje decyzje i dokąd trafiają zyski".
- Kontekst ludzki i historyczny (kto zbudował firmę, kto przejął po kim, dlaczego
  taka struktura) zamiast wykładu o klasyfikacji.
- Uzasadnienie werdyktu względem metodologii projektu opisujesz w pliku newsowym
  (sekcja Weryfikacja) i w rozmowie z użytkownikiem, nie we wpisie.
- Oś wpisu wyznacza historia, a nie werdykt: patrz „Ciekawość ponad werdykt" niżej.

Zapisz ją jako **osobny plik `content/blog/[slug-wpisu].md`** z frontmatterem według
wzorca `content/blog/_szablon.md`:

- `title` — tytuł SEO; `slug` — kanoniczny (małe litery, myślniki); `date` — dzień
  bieżący; `description` — 1–2 zdania (max ~155 znaków).
- `relatedCompanies` — slugi firm z tematu, które SĄ w bazie (`/firma/[slug]`);
  wyrenderują się jako karty pod wpisem, więc nie linkuj ich dodatkowo w treści na siłę.
- `image`/`imageAlt` (opcjonalnie) — cover 1200×630 w `public/images/blog/[slug].png`;
  można wygenerować z HTML-a przez `node tools/render-blog-cover.mjs <plik.html> <wyjście.png>`.
  Zasady doboru zdjęć (prawa autorskie, źródła) — sekcja „Zdjęcia" w `_szablon.md`.
- Markdown treści: `##`/`###`, listy, `> cytat`, `![podpis](/images/blog/plik.jpg)`.

Wpis pojawi się na stronie po commicie na `develop` i deployu — przypomnij o tym
użytkownikowi przy oddawaniu plików.

## Styl (obowiązuje wszystkie wersje)

### Ciekawość ponad werdykt — zasada nadrzędna

Tekst pisze się dla kogoś, kto przyszedł po historię, nie po werdykt. Pochodzenie
kapitału wchodzi do tekstu wtedy, kiedy naturalnie z niego wynika (np. odpowiada na
pytanie „kto tu w ogóle miał co sprzedać"), a nie jako obowiązkowa puenta.

Zakazane:

- domykanie tekstu zdaniem w rodzaju „a przy okazji okazało się, że X nie jest polska";
- wracanie do tego samego werdyktu kilka razy w jednym tekście (raz, faktem, wystarczy);
- doklejanie odesłania do serwisu tam, gdzie nic z niego nie wynika;
- naginanie tematu tak, żeby dało się dojść do wątku właścicielskiego.

Zamiast tego szukaj w historii tego, co jest w niej naprawdę ciekawe: kto tę firmę
zbudował i w jakich warunkach, dlaczego ją sprzedał, co się zmienia dla klienta przy
półce i dla ludzi, którzy tam pracują, skąd wzięła się taka cena, jaka jest polska
alternatywa. Wątek ludzki i produktowy jest zwykle mocniejszy niż każda tabelka.

**Test przed zapisem:** gdyby wyciąć z tekstu zdanie o polskim albo zagranicznym
kapitale, czy dalej byłoby to warte przeczytania? Jeżeli nie, to albo temat jest słaby,
albo tekst jest źle napisany.

### Konsument, nie inwestor — zasada nadrzędna

Ten projekt jest o markach i o tym, czyje one są, a nie o giełdzie. Czytelnik to
osoba, która robi zakupy, a nie ktoś, kto ma rachunek maklerski. Pisz dla niej.

Do treści wchodzą naturalnie: kto jest właścicielem i skąd pochodzi, historia marki
i jej założyciela, gdzie stoi fabryka, ilu ludzi zatrudnia, ile sklepów ma sieć,
za ile została sprzedana, co się zmienia dla kupującego.

Do treści **nie** wchodzą, chyba że bez nich historii nie da się opowiedzieć:
kursy akcji i ich zmiany procentowe, wezwania, skupy akcji i buybacki, delisting,
free float, kapitalizacja, wskaźniki, przebieg sesji, reakcje rynku, spory
akcjonariuszy. Gdy trzeba ich użyć, to jednym zdaniem i po ludzku („fundusz sprzedał
sieć za 32,6 mld zł"), a nie akapitem z notowaniami.

Jedna liczba giełdowa w tekście to maksimum, do którego dążysz. Cena transakcji
liczbą jest w porządku, bo mówi, ile marka była warta. Procent akcji w wolnym
obrocie nie mówi czytelnikowi nic.

**Test:** czy ktoś, kto nigdy nie kupił akcji, przeczyta to z zainteresowaniem
do końca? Jeżeli w tekście trzeba tłumaczyć, czym jest wezwanie albo sesja,
to znaczy, że temat został wybrany źle.

- Naturalność: każde zdanie dałoby się powiedzieć na głos koledze. Zakazane:
  doklejone pytania retoryczne, „a jednak", „co ciekawe", „warto wiedzieć".
- **Zero myślników „ — " (em-dash) w treści do publikacji** (najbardziej rozpoznawalny
  sygnał AI). Zamiast: kropka, przecinek, dwukropek. Strzałka „→" przed linkiem OK.
- Precyzja nazw: marka ≠ spółka ≠ grupa. Kwoty i procenty tylko ze zweryfikowanych źródeł.
- Zero polityki partyjnej i kibicowania; fakty i kontekst. Emocje tak (to duże historie!),
  ale w danych: „2,4 mld zł" robi robotę lepiej niż trzy przymiotniki.
- 1–2 emoji funkcjonalne (flagi), zero hashtagów albo jeden.

## Szablon pliku

```markdown
# [Tytuł roboczy tematu] — RRRR-MM-DD

Status: do publikacji ręcznej. Grafika: [sugestia, np. karta firmy / flagi 🇵🇱→🇩🇪 / liczba].

## Wpis na X (NNN znaków)
[treść, 1-4 linijki]

### Pierwszy komentarz
[link z UTM-em]

## Wersja FB
[treść]

## Wersja blogowa
→ zapisana osobno jako `content/blog/[slug].md` (tu tylko ścieżka pliku)

## Weryfikacja
- [fakt]: [źródło 1], [źródło 2]

## Kandydaci do bazy
- [firmy z tematu, których brak w bazie]
```
