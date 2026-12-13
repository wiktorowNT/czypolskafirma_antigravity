# Kolejka tematów evergreen

Bezpiecznik codziennego automatu (`.github/workflows/codzienna-tresc.yml`). Kiedy
w danym dniu nie ma newsa potwierdzonego w dwóch niezależnych źródłach, automat bierze
stąd **pierwszy nieodhaczony temat** zamiast naciągać wydarzenie.

Zasady:

- Temat zrealizowany oznaczasz `- [x]` i dopisujesz datę w nawiasie.
- Fakty do wpisu evergreen biorą się z żywej strony (`czypolskafirma.pl/firma/[slug]`,
  `/kategoria/[slug]`) i z oficjalnych rejestrów, nigdy z pamięci modelu.
- Gdy zostanie mniej niż 5 nieodhaczonych pozycji, automat dopisuje 10 nowych.
- Możesz dopisywać tematy ręcznie w dowolnym miejscu listy. Kolejność ma znaczenie:
  automat idzie od góry.

## Priorytet: marki z potwierdzonym popytem w wyszukiwarce

Kolejność w tej sekcji nie jest przypadkowa — to marki, których profile zbierają
w Search Console tysiące wyświetleń przy CTR poniżej 1% (dane za 90 dni, 2026-09-12).
Popyt jest udowodniony, brakuje treści, która na to zapytanie odpowiada w tytule.
Wpis blogowy „Kto jest właścicielem X" łapie ten ruch 20× skuteczniej niż profil firmy.

- [ ] Kto jest właścicielem Żabki (6 863 wyświetlenia profilu, CTR 0,29%). WSTRZYMANE: przejęcie przez Couche-Tard opisało dziewięć paczek z sierpnia 2026. Do decyzji właściciela, czy wpis o Żabce wraca po domknięciu transakcji
- [x] Kto jest właścicielem Lidla (6 276 wyświetleń, CTR 0,13% — najgorszy wynik w serwisie) (2026-09-18)
- [x] Kto jest właścicielem Allegro (5 599 wyświetleń; „kto jest właścicielem allegro" to zapytanie nr 1 całego serwisu) (2026-09-19)
- [x] Kto jest właścicielem Pepco (5 037 wyświetleń, CTR 0,32%) (2026-09-20)
- [x] Kto jest właścicielem Kauflandu (3 782 wyświetlenia; „kaufland właściciel" w top 5 zapytań) (2026-09-23)

## Analizy pojedynczych marek

- [x] Kto jest właścicielem Biedronki i ile zostaje w Polsce z każdej wydanej złotówki (2026-07-27)
- [x] Wedel: jak najbardziej polska marka czekolady trafiła do koreańskiego koncernu (2026-08-12)
- [x] Dino kontra Biedronka i Lidl: jedyna duża sieć spożywcza z polskim kapitałem kontrolnym (2026-08-13)
- [x] LPP: Reserved, Cropp, Sinsay i pytanie o cypryjskie spółki w strukturze grupy (2026-08-14)
- [x] Ziaja i Dr Irena Eris: dwie polskie firmy kosmetyczne, które nie sprzedały się koncernom (2026-08-15)
- [x] Empik: kto naprawdę stoi za siecią, która wygląda na instytucję kultury (2026-08-17)
- [x] Netto w Polsce: duńska sieć, która przejęła sklepy po Tesco (2026-08-21)
- [x] CCC: polska ekspansja obuwnicza i struktura właścicielska po zmianach w grupie (2026-08-22)

## Zestawienia kategorii

- [x] Polskie kosmetyki na półce: ile marek z kategorii ma faktycznie polski kapitał (2026-08-31)
- [x] Supermarkety w Polsce według pochodzenia kapitału: pełne zestawienie z werdyktami (2026-09-13)
- [x] Banki działające w Polsce: gdzie kończy się piramida właścicielska największych z nich (2026-08-23)
- [x] Marki odzieżowe uznawane za włoskie, które powstały w Polsce (2026-08-24)
- [x] Woda mineralna i napoje: które popularne butelki należą do zagranicznych grup (2026-08-25)

## Mechanizmy wyjaśnione na konkretach

- [x] Marka polska, spółka polska, właściciel zagraniczny: dlaczego to nie to samo (2026-08-29)
- [x] Spółka na Cyprze albo w Luksemburgu nie znaczy, że firma jest zagraniczna (2026-09-17)
- [ ] Notowanie na GPW nie mówi nic o narodowości kapitału: przykłady z obu stron
  - pominięty 2026-09-26: temat trzeba by opowiedzieć słownikiem rynku kapitałowego, co
    zderza się z zasadą „Konsument, nie inwestor". Do decyzji właściciela, czy zostaje
    w kolejce, czy zmienia ujęcie na „czyje są marki spółek z warszawskiej giełdy"
- [x] Co się dzieje z marką po przejęciu: produkcja, podatki, decyzje i miejsca pracy (2026-09-09)
- [x] Jak samodzielnie sprawdzić właściciela firmy w KRS i w rejestrze beneficjentów (2026-09-26)

## Dopisane 2026-09-10

- [x] Ursus: co się stało z marką traktorów po upadłości fabryki i kto ją dzisiaj ma (2026-09-24)
- [x] Solaris Bus & Coach: poznańska firma autobusowa pod hiszpańskim właścicielem (2026-09-25)
- [x] Kross i Romet: dwie polskie marki rowerowe w kategorii pełnej zagranicznego kapitału (2026-09-27)
- [x] Motoryzacja w bazie: trzy polskie marki na pięćdziesiąt skatalogowanych (2026-10-05)
- [x] Polpharma, Adamed, Aflofarm: kto jest właścicielem polskich leków z apteki (2026-09-28)
- [x] Telekomunikacja w Polsce: ostateczni właściciele największych sieci komórkowych (2026-10-14)
- [x] Meble: kategoria, w której polski kapitał wciąż ma przewagę liczbową (2026-09-09)
- [ ] Meble: kategoria, w której polski kapitał wciąż ma przewagę liczbową
  - pominięty 2026-11-23: paczka z 2026-09-09 opisała branżę meblową na tych samych markach
    (Black Red White, Agnella, Profim, Bydgoskie Meble, Fameg). Do decyzji właściciela, czy temat
    zostaje w kolejce w innym ujęciu, czy wypada
  - pominięty 2026-12-11: powtórzyłby paczkę z 2026-09-09 o tym, co się dzieje z polską
    marką po przejęciu, opowiedzianą na branży meblowej. Do decyzji właściciela, czy
    temat wraca w innym ujęciu
- [x] Ubezpieczenia w Polsce: jedenaście marek z bazy i kraje ich kapitału (2026-09-29)
- [x] Sieci gastronomiczne z galerii handlowych: kto zarabia na jedzeniu na mieście (2026-09-30)
- [x] Elektronika i AGD z gazetek promocyjnych: właściciele najczęściej kupowanych marek (2026-10-06)

## Dopisane 2026-08-31 i 2026-09-09 (scalone 2026-09-16, bez tematów powtórzonych wyżej)

- [x] Marki własne dyskontów: kto naprawdę produkuje to, co ma logo sieci (2026-10-08)
- [x] Chemia domowa na polskiej półce: proszki, płyny i marki, które tylko brzmią swojsko (2026-10-01)
- [x] Fundusz w strukturze właścicielskiej: kiedy zmienia narodowość marki, a kiedy nie (2026-10-09)
- [x] Producenci materiałów budowlanych: kto jest właścicielem marek z hurtowni i marketów (2026-10-10)
- [x] Polskie firmy IT, które nie sprzedały się zagranicznym inwestorom (2026-10-11)
- [x] Marki, które wróciły pod polską kontrolę: odkupienia z rąk zagranicznych właścicieli (2026-10-15)
- [x] Sieci przychodni i diagnostyki: czyj kapitał stoi za prywatną opieką zdrowotną (2026-10-19)

## Dopisane 2026-11-30 (kolejka wyczerpana, pozycje z góry odhaczone zaległymi paczkami)

- [x] Kto jest właścicielem firm kurierskich w Polsce: InPost, DPD, DHL, GLS, UPS, FedEx i Poczta Polska (2026-11-30)
- [ ] Kto jest właścicielem marek wędlin i mięsa: Sokołów, Morliny, Tarczyński, Animex
- [ ] Kto jest właścicielem półki ze słodyczami: czekolady, batony i ciastka
- [ ] Kto jest właścicielem marek kawy i herbaty sprzedawanych w Polsce
- [ ] Kto jest właścicielem sieci kin w Polsce: Cinema City, Multikino, Helios
- [ ] Kto jest właścicielem sklepów zoologicznych i marek karmy dla zwierząt
- [ ] Kto jest właścicielem marek lodów i mrożonek na polskiej półce
- [ ] Kto jest właścicielem firm, od których kupujemy prąd i gaz
- [ ] Kto jest właścicielem marek przypraw i sosów z polskiej kuchni
- [ ] Kto jest właścicielem sieci sklepów sportowych i marek odzieży sportowej
## Dopisane 2026-12-03

Poprzedni blok tematów rozszedł się szybciej, niż zakładała kolejka: pull requesty
z treścią nie trafiają do `develop`, więc odhaczenia wracały do stanu sprzed porządków.
Ten blok jest dopisany po ponownym odhaczeniu wszystkiego, co zrealizowały paczki
od 2026-09-27 do 2026-11-30.

- [x] Kto jest właścicielem IKEA: dwie fundacje bez udziałowców i krzesła z Radomska (2026-12-03)
- [ ] Kto jest właścicielem Media Expert: polski kapitał w największej sieci elektroniki
- [ ] Markety budowlane i ogrodnicze: Castorama, Leroy Merlin, OBI, Jysk i polska Mrówka
- [ ] Kawa i herbata: czyje są marki z półki, przy której zaczyna się dzień
- [ ] Mięso i wędliny: kto jest właścicielem Sokołowa, Animexu i Tarczyńskiego
- [ ] Sklepy sportowe w Polsce: Decathlon, Martes Sport, Sportano i reszta stawki
- [ ] Karma dla zwierząt i sieci zoologiczne: kto zarabia na psach i kotach w Polsce
- [ ] Kina w Polsce: kto jest właścicielem Cinema City, Multikina i Heliosa
- [ ] Portale z newsami: właściciele Onetu, Wirtualnej Polski, Interii i Gazety.pl
- [ ] Hotele w Polsce: czyje są sieci, w których nocują goście i delegacje
## Dopisane 2026-12-04 (kategorie z żywej strony, bez tematów opisanych wcześniej)

- [ ] Prąd i gaz: właściciele sprzedawców energii, z którymi Polacy mają umowy (`/kategoria/energia`)
- [ ] Zamrażarka w sklepie: kto jest właścicielem marek mrożonek i lodów
- [ ] Pieczywo, mąka i kasze: właściciele marek z półki ze zbożem
- [ ] Suplementy i witaminy z apteki: czyj kapitał stoi za najczęściej kupowanymi markami (`/kategoria/zdrowie`)
- [ ] Karma dla psów i kotów: właściciele marek ze sklepu zoologicznego
- [ ] Stacje paliw przy polskich drogach: kto jest właścicielem największych sieci (`/kategoria/motoryzacja`)
- [ ] Sklepy internetowe, w których kupują Polacy: właściciele platform zakupowych (`/kategoria/handel`)
- [ ] Elektronarzędzia i narzędzia ręczne: właściciele marek z regału majsterkowicza (`/kategoria/dom-i-ogrod`)
- [ ] Sprzęt sportowy i marki biegowe: gdzie w tej kategorii jest polski kapitał (`/kategoria/sport-i-fitness`)
- [ ] Platformy streamingowe i stacje radiowe: czyj kapitał stoi za rozrywką w Polsce (`/kategoria/media-i-rozrywka`)
## Dopisane 2026-12-07

Po odhaczeniu pozycji zrealizowanych w paczkach z września i października zostały dwa tematy
wstrzymane do decyzji właściciela (Żabka, notowanie na GPW) i jeden z notatką (Meble), czyli
mniej niż pięć realnych pozycji. Pięć pierwszych tematów niżej to kategorie z `/kategorie`,
które nie doczekały się własnej paczki; jeżeli w kolejce pojawi się druga taka lista z paczki
z 2026-11-23, pozycje trzeba scalić, a nie powielać.

- [ ] Transport w Polsce: właściciele przewoźników kolejowych, autobusowych i firm logistycznych
- [ ] Media i rozrywka: czyj kapitał stoi za telewizją, radiem i portalami informacyjnymi
- [ ] Energia: kto sprzedaje prąd i gaz polskim gospodarstwom domowym i do kogo należy
- [ ] Dom i ogród: właściciele sieci Castorama, Leroy Merlin, OBI, Jysk i Bricomarché
- [ ] Żywność: największa kategoria w bazie i mapa kapitału na całej półce spożywczej
- [ ] Kto jest właścicielem Media Expert: czyj kapitał stoi za siecią elektromarketów
- [ ] Kto jest właścicielem Orlenu: struktura po fuzjach i rola Skarbu Państwa bez języka giełdowego
- [ ] Kto jest właścicielem Vinted: aplikacja, z której Polacy sprzedają używane ubrania
- [ ] Kto jest właścicielem Pyszne.pl i Glovo: dowóz jedzenia pod dwoma zagranicznymi szyldami
- [ ] Kto jest właścicielem Temu i Shein: dwie platformy, które zmieniły zakupy w Polsce
## Dopisane 2026-12-09 (po odhaczeniu tematów z 2026-09-27 … 2026-10-19)

Tematy wzięte z kategorii żywej strony (`czypolskafirma.pl/kategorie`), tak żeby nie
powtarzały zestawień już opisanych.

- [ ] Kto jest właścicielem sieci stacji paliw w Polsce: Orlen, Shell, BP, Circle K i Amic
- [ ] Kto jest właścicielem Castoramy, Leroy Merlin i OBI: markety budowlane w polskich miastach
- [ ] Kto jest właścicielem aplikacji do zamawiania jedzenia: Pyszne.pl, Glovo, Bolt Food i Uber Eats
- [ ] Kto jest właścicielem sieci kin w Polsce: Cinema City, Multikino i Helios
- [ ] Energia i ciepło: czyj kapitał stoi za firmami, które wystawiają rachunek za prąd
- [ ] Kto jest właścicielem marek mięsnych i wędliniarskich z lady w sklepie
- [ ] Kto jest właścicielem marek karmy dla psów i kotów sprzedawanych w Polsce
- [ ] Kto jest właścicielem marek pieczywa i mąki: młyny, piekarnie i grupy za nimi
- [ ] Kto jest właścicielem Decathlonu, Martes Sport i 4F: sklepy i marki sportowe
- [ ] Dom i ogród: najmniejsza kategoria w bazie i właściciele marek narzędzi oraz wyposażenia
## Dopisane 2026-12-11

Poprzednie sekcje zostały wyczerpane: wszystkie nieodhaczone pozycje albo doczekały się
paczki między 27.09 a 19.10.2026 (odhaczone wyżej według listy tytułów z wiadomości
uruchomieniowej), albo są wstrzymane (Żabka, GPW), albo powtarzałyby temat już opisany
(meble). Dlatego dzisiejszy wpis jest pierwszym z nowej listy.

- [x] Kto jest właścicielem kin w Polsce: Helios, Multikino i Cinema City (2026-12-11)
- [ ] Kto jest właścicielem marek wędlin i mięsa z polskiej lady
- [ ] Kto jest właścicielem aplikacji, w których zamawiamy jedzenie
- [ ] Kto jest właścicielem sieci stacji paliw w Polsce
- [ ] Kto jest właścicielem marek karmy dla psów i kotów
- [ ] Kto jest właścicielem marek kawy i herbaty z polskiej półki
- [ ] Kto jest właścicielem producentów słodyczy sprzedawanych w Polsce
- [ ] Kto jest właścicielem marek mrożonek i dań gotowych
- [ ] Kto jest właścicielem sklepów sportowych w Polsce
- [ ] Kto jest właścicielem sklepów zoologicznych i ogrodniczych
