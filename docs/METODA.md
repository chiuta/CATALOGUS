# Metodă

## Clean-room

1. Nu se copiază cod, text, imagini, structură de bază de date sau liste de la alte cataloage de software (inclusiv versiuni arhivate ale unor site-uri vechi).
2. Fiecare descriere se scrie original, în română și engleză, din documentația oficială a programului.
3. Din „concept” se preia doar ideea generică: un director cu categorii, căutare, filtre și pagini de detaliu.

## Criterii trade-free

Fiecare intrare are cinci criterii, cu valorile `yes`, `partial`, `no`, `unknown`:

| Criteriu | `yes` înseamnă |
|---|---|
| `openSource` | cod sursă sub licență deschisă recunoscută |
| `offline` | funcționează complet local, fără servicii externe obligatorii |
| `noAccount` | nu cere cont pentru funcțiile de bază |
| `noTelemetry` | nu trimite date de utilizare implicit (`partial` = opt-in sau dezactivabil) |
| `noAds` | fără reclame, oferte sponsorizate sau pachete adăugate la instalare |

Scor = `yes` (1 punct) + `partial` (0,5); `no` și `unknown` valorează 0. Scorul este **estimat** cât timp `reviewed` este `null`.

## Cum adaugi o intrare

1. Adaugă un obiect în `data/catalog.json` (vezi câmpurile în `tools/validate.mjs`).
2. Rulează `node tools/validate.mjs` și `node tools/build.mjs`.
3. După verificarea la sursă (licență, telemetrie, cont), setează `"reviewed": "AAAA-LL-ZZ"`.

Pentru o singură mașină, poți folosi în aplicație butonul **Adaugă / importă**; intrările rămân în browserul tău.

## Stări și recenzii

Câmpul opțional `status` are valorile `accepted` (implicit), `pending`, `rejected`; o intrare respinsă cere `rejectedReason` (ro/en) și apare doar când bifezi „Arată și intrările respinse”. Recenziile și moderarea din aplicație sunt locale; exportă recenziile în JSON ca să le trimiți mai departe.

## Ce nu intră

Software proprietar, programe cu cont obligatoriu pentru funcția de bază, adware, programe care încarcă implicit date personale.
