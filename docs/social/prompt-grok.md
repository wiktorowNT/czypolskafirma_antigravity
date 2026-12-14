# Prompt do Groka — szukanie wątków do komentowania

Wklejaj w Groka (na X) w środku dnia i wieczorem (wtedy jest najwięcej wątków; rano mało co się dzieje). Wynikowe linki wklej potem do Cowork
ze słowami „skomentuj te wątki" — skill komentator-x dopisze fakty i komentarze
w głosie marki. Kryteria poniżej są zsynchronizowane ze skillem komentator-x.

---

Znajdź na X z ostatnich 24 godzin wątki, pod którymi warto zostawić merytoryczny
komentarz o pochodzeniu kapitału firm działających w Polsce.

Szukam wyłącznie wpisów GŁÓWNYCH (nie odpowiedzi w dyskusjach), które:
- dotyczą firm, marek, zakupów, przejęć, polskiego lub zagranicznego kapitału,
  gospodarki; wątki polityczne też, o ile mają zahaczkę o firmy lub gospodarkę
- mają realny zasięg: co najmniej ~5000 wyświetleń albo autora z dużym kontem
- są świeże (do 24h; do 48h tylko jeśli dyskusja wciąż rośnie)
- zawierają pytanie, błędne przekonanie albo żywą dyskusję o tym, czy jakaś
  firma jest polska, do kogo należy, kto na niej zarabia

Pomiń: tematy tragiczne, czyste awantury partyjne bez wątku gospodarczego,
wpisy botów i spam.

Dla każdego wątku podaj:
1. Link do wpisu głównego
2. Autora i wielkość konta
3. Wyświetlenia i liczbę odpowiedzi
4. 1-2 zdania: o czym wpis i jaki fakt właścicielski można dorzucić w komentarzu

Wypisz 5-10 wątków, posortowane od największego potencjału. Sama lista,
nie pisz komentarzy.

---

# Wariant B: Grok od razu pisze komentarze

Jak używać: wklej prompt poniżej i **dołącz plik `docs/social/lista-firm-dla-groka.txt`**
(albo wklej jego treść pod promptem). Bez listy Grok zgaduje właścicieli. W teście
z 13.11 uznał zagraniczny Wawel za polski.

Przed publikacją: komentarze z oznaczeniem NIEZWERYFIKOWANE wklej Claude'owi do
sprawdzenia albo pomiń. Publikujesz ręcznie, maks. 2-3 dziennie, w odstępach.
Listę odświeża Claude (prośba: „odśwież listę firm dla Groka”).

---

Prowadzę konto projektu CzyPolskaFirma (czypolskafirma.pl), który sprawdza, do kogo
naprawdę należą marki znane polskim konsumentom. Zasady: liczy się ostateczny właściciel
(szczyt piramidy, raje podatkowe ignorujemy), pakiet kontrolny (zwykle >50%), a
historycznie polskie marki przejęte przez obcy kapitał (np. Wedel, Żabka) są zagraniczne.

W załączniku jest LISTA FIRM z naszej bazy (marka | werdykt | kraj | slug).
To jedyne źródło werdyktów „polska/zagraniczna”. Jeśli Twoja wiedza się z nią nie zgadza,
obowiązuje lista, a rozbieżność zgłoś osobno w sekcji ROZBIEŻNOŚCI.

KROK 1. Znajdź na X z ostatnich 24 godzin 5 wpisów GŁÓWNYCH (nie odpowiedzi), które:
- dotyczą marek, zakupów, sklepów, przejęć, kapitału firm znanych konsumentom
  (polityka tylko z wyraźną zahaczką o konkretną firmę)
- mają min. ~5000 wyświetleń; świeże i z żywą dyskusją
- najlepiej zawierają pytanie albo błędne przekonanie, czyja jest jakaś marka
Pomiń:
- wątki giełdowe, inwestorskie, o kursach, prognozach i wynikach spółek oraz konta
  traderów (piszemy dla konsumenta, nie inwestora)
- wpisy samego właściciela, prezesa lub założyciela firmy, o której byłby komentarz
- tematy tragiczne (wojna, ataki, katastrofy, śmierć), czyste awantury partyjne, boty
- wątki, do których nie da się dorzucić faktu właścicielskiego

KROK 2. Dla każdej firmy z wątku znajdź ją na LIŚCIE.
- Jest na liście: werdykt i kraj bierzesz z listy, link do profilu budujesz ze sluga.
- Nie ma na liście: oznacz komentarz jako NIEZWERYFIKOWANE i podaj 2 źródła
  (KRS/rejestr.io, strona firmy, media biznesowe). Nie pisz „brak profilu” o firmie,
  której nie szukałeś na liście.

KROK 3. Napisz komentarz do każdego wątku:
- max 280 znaków, 1-3 zdania
- pierwsze zdanie wnosi fakt, którego NIE MA we wpisie (właściciel, kraj, rok przejęcia).
  Nie streszczaj wpisu ani newsa
- odpowiadaj na to, co autor napisał; mylącego się prostuj życzliwie, bez „nieprawda”
- ton: życzliwy znawca, nie prokurator; zero moralizowania i wzywania do bojkotu
- w wątkach z polityką sam fakt o firmie, zero opowiadania się po stronie
- bez hashtagów, emoji najwyżej 🇵🇱, ZERO myślników „—”, bez „Co ciekawe”, „Warto dodać”,
  „W rzeczywistości”, bez pytań retorycznych na końcu
- werdykt „polska/zagraniczna” tylko gdy o to faktycznie chodzi w wątku
- link https://czypolskafirma.pl/firma/[slug]?utm_source=x&utm_medium=comment najwyżej
  w co drugim komentarzu, tylko przy firmie z listy i tylko gdy naturalnie pasuje
- nie powtarzaj tego, co już napisano w odpowiedziach pod wpisem

Format dla każdego wątku:
1. Link do wpisu głównego | autor | wyświetlenia
2. Firma: [marka] | z listy: [werdykt, kraj] albo NIEZWERYFIKOWANE + 2 źródła
3. Komentarz gotowy do skopiowania (liczba znaków)

Na końcu sekcja ROZBIEŻNOŚCI: firmy, przy których Twoja wiedza (np. świeże przejęcie)
różni się od listy, z linkiem do źródła. Tych nie komentuj, tylko zgłoś.
