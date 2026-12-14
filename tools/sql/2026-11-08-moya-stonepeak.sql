-- Moya (Anwim S.A.): zmiana właściciela po przejęciu z 3.11.2026.
-- Było: Polska, Enterprise Investors (Polish Enterprise Funds SCA, 66%), weryfikacja 2026-05-18.
-- Jest: USA, konsorcjum Stonepeak (Nowy Jork) i Energy Equation Partners kupiło 100% akcji
-- od funduszu PEF VIII (Enterprise Investors) i założycieli. Podział udziałów w konsorcjum
-- nie jest ujawniony, ale obaj inwestorzy są zagraniczni, więc werdykt „zagraniczna” jest pewny.
-- Kraj = US po Stonepeak (wiodący fundusz, ok. 88 mld USD aktywów); country_code_2 zostaje
-- puste, bo nie ma potwierdzonej kontroli 50/50 (reguła B5). Pewność: SREDNIA (nieznany podział).
--
-- Warunek WHERE na stary kraj i właściciela: ponowne uruchomienie nic nie zmieni.
-- Przed uruchomieniem: backup (node tools/firmy/backup.mjs albo przycisk w panelu).
-- Po uruchomieniu: profil https://czypolskafirma.pl/firma/moya odświeży się w ciągu doby (ISR).

begin;

update companies set
  country_code = 'US',
  country_code_2 = null,
  owner_name = 'Stonepeak i Energy Equation Partners',
  ownership_type = 'fundusz_pe_vc',
  parent_company_name = 'konsorcjum Stonepeak i Energy Equation Partners',
  ownership_description = 'Sieć stacji paliw MOYA prowadzi Anwim S.A. Od 3 listopada 2026 roku 100% akcji spółki należy do konsorcjum amerykańskiego funduszu infrastrukturalnego Stonepeak (siedziba w Nowym Jorku) i Energy Equation Partners, inwestora wyspecjalizowanego w energetyce. Akcje sprzedały fundusz PEF VIII zarządzany przez Enterprise Investors, który był większościowym udziałowcem od 2018 roku, oraz założyciele spółki. Wartość transakcji nie została ujawniona. Ten sam duet inwestorów od grudnia 2025 roku kontroluje sieć JET w Niemczech i Austrii.',
  verified_at = '2026-11-08',
  confidence = 'SREDNIA',
  sources = '[
    {"url": "https://stonepeak.com/news/stonepeak-and-energy-equation-partners-to-acquire-anwim", "tytul": "Stonepeak and Energy Equation Partners to Acquire Anwim (komunikat Stonepeak)", "data": "2026-06-11", "czego_dotyczy": "umowa nabycia Anwim przez Stonepeak i EEP, siedziba Stonepeak"},
    {"url": "https://inwestycje.pl/gielda/ei-ma-umowe-sprzedazy-100-akcji-anwimu-na-rzecz-konsorcjum-stonepeak-i-eep/", "tytul": "EI ma umowę sprzedaży 100% akcji Anwimu na rzecz konsorcjum Stonepeak i EEP", "data": "2026-06-11", "czego_dotyczy": "100% akcji od PEF VIII i założycieli"},
    {"url": "https://www.petrolnet.pl/anwim-nowi-akcjonariusze-stonepeak-energy-equation-partners/", "tytul": "Anwim ma nowych akcjonariuszy. Stonepeak i EEP", "data": "2026-11-03", "czego_dotyczy": "finalizacja transakcji"},
    {"url": "https://www.wiadomoscihandlowe.pl/handel-i-dystrybucja/stacje-paliw-moya-zmieniaja-wlasciciela-sfinalizowano-przejecie-anwimu-2539163", "tytul": "Stacje paliw Moya zmieniają właściciela. Sfinalizowano przejęcie Anwimu", "data": "2026-11-03", "czego_dotyczy": "finalizacja, ponad 550 stacji"}
  ]'::jsonb
where slug = 'moya' and country_code = 'PL' and owner_name = 'Enterprise Investors';

-- Kontrola: powinien wrócić 1 wiersz z country_code = US.
select slug, country_code, owner_name, verified_at, confidence from companies where slug = 'moya';

commit;
