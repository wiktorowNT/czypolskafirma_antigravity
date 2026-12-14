// Przelicza statusy kroku NIP w zapisanej partii według aktualnych reguł (lib/walidacja.mjs →
// sprawdzNumer), na danych z rejestrów zapisanych już w partii. Nie pyta MF ani KRS, nie zużywa limitu.
// Użycie: node tools/firmy/przelicz-nip.mjs --partia <nazwa> [--zapisz]
// Bez --zapisz tylko pokazuje, co by się zmieniło.
import fs from "node:fs";
import path from "node:path";
import { KATALOG_PARTII } from "./lib/env.mjs";
import { przeliczTozsamosc } from "./lib/walidacja.mjs";

const argumenty = process.argv.slice(2);
const nazwa = argumenty[argumenty.indexOf("--partia") + 1];
const zapisz = argumenty.includes("--zapisz");
if (!argumenty.includes("--partia") || !nazwa) {
  console.error("Użycie: node tools/firmy/przelicz-nip.mjs --partia <nazwa> [--zapisz]");
  process.exit(1);
}
const plik = path.join(KATALOG_PARTII, `partia-${nazwa}.json`);
if (!fs.existsSync(plik)) {
  console.error(`Nie ma pliku ${plik}`);
  process.exit(1);
}

const partia = JSON.parse(fs.readFileSync(plik, "utf8"));
const zmiany = [];
let zmienionychPol = 0;
for (const f of partia.firmy) {
  const przed = f.tozsamosc?.status;
  if (przeliczTozsamosc(f)) zmienionychPol++;
  if (przed && przed !== f.tozsamosc.status) zmiany.push(`${f.nazwa}: ${przed} → ${f.tozsamosc.status}${f.tozsamosc.powod ? ` (${f.tozsamosc.powod})` : ""}`);
}
console.log(zmiany.length ? zmiany.join("\n") : "Żaden status się nie zmienił.");
console.log(`\nZmiana statusu: ${zmiany.length} firm. Zaktualizowane dopiski (informacje, ostrzeżenia): ${zmienionychPol} z ${partia.firmy.length}.`);
if (zapisz && zmienionychPol) {
  fs.copyFileSync(plik, plik.replace(/\.json$/, `.przed-przeliczeniem.json`));
  partia.zaktualizowano = new Date().toISOString();
  fs.writeFileSync(plik, JSON.stringify(partia, null, 2), "utf8");
  console.log("Zapisano (kopia poprzedniej wersji obok, *.przed-przeliczeniem.json).");
} else if (!zapisz) {
  console.log("To był podgląd. Dodaj --zapisz, żeby zapisać.");
}
