# CATALOGUS

**README / 27:** [Română](docs/readme/README.ro.md) · [English](docs/readme/README.en.md) · [Français](docs/readme/README.fr.md) · [Italiano](docs/readme/README.it.md) · [Español](docs/readme/README.es.md) · [Português](docs/readme/README.pt.md) · [Deutsch](docs/readme/README.de.md) · [Magyar](docs/readme/README.hu.md) · [Shqip](docs/readme/README.sq.md) · [Հայերեն](docs/readme/README.hy.md) · [Български](docs/readme/README.bg.md) · [Hrvatski](docs/readme/README.hr.md) · [Čeština](docs/readme/README.cs.md) · [Ελληνικά](docs/readme/README.el.md) · [ייִדיש](docs/readme/README.yi.md) · [Русский](docs/readme/README.ru.md) · [Македонски](docs/readme/README.mk.md) · [Polski](docs/readme/README.pl.md) · [Romani čhib](docs/readme/README.rom.md) · [Русиньскый](docs/readme/README.rue.md) · [Српски](docs/readme/README.sr.md) · [Slovenčina](docs/readme/README.sk.md) · [Türkçe](docs/readme/README.tr.md) · [Татарча](docs/readme/README.tt.md) · [Українська](docs/readme/README.uk.md) · [Esperanto](docs/readme/README.eo.md) · [Latina](docs/readme/README.la.md)

**Pagina de prezentare / Landing page:** `docs/index.html` (GitHub Pages: Settings → Pages → `main` / `/docs`)


Catalog de software **cross-platform**, care rulează **complet local** și este **trade-free** pe cât posibil: fără cont obligatoriu, fără telemetrie, fără reclame sau oferte sponsorizate.

Aplicația este **un singur fișier HTML** (`dist/catalogus.html`), fără dependențe și fără nicio cerere de rețea: se deschide direct din disc, de pe un stick USB sau dintr-un folder partajat.

> Nume de lucru. Implementare **clean-room**: nu conține cod, texte, grafică sau date preluate de la alte cataloage de software; conceptul (un director de programe cu categorii, căutare și detalii) este generic.

## Ce poate face

- răsfoire pe 17 categorii, căutare fără diacritice în română și engleză;
- căutare după programul înlocuit („photoshop” → GIMP, Krita);
- filtre: platformă (Windows, macOS, Linux, Android, iOS), familie de licență, nivel trade-free, „doar offline”;
- **scor trade-free** din 5 criterii: cod deschis, offline complet, fără cont, fără telemetrie, fără reclame;
- **Kitul meu**: bifezi programele dorite și le exporți ca Markdown sau JSON;
- adăugare/import de intrări proprii (rămân doar în browserul tău);
- **model: directory.trade-free.org** — preluat doar ca structură: categorii, nor de etichete ca filtru, „Alege-mi unul” (intrare aleatoare), recenzii, flux de propuneri cu stări *acceptat / în așteptare / respins* (versiune locală, offline);
- **comenzi de instalare** (winget, Homebrew, Flatpak) pentru 66 de programe, cu export de scripturi din „Kitul meu”; ID-urile sunt indicative;
- starea filtrelor în URL (`#q=...&cat=...`), tasta `/` pentru căutare;
- **compară** 2–3 programe alăturat, **export CSV** al listei filtrate, **statistici** despre catalog;
- interfață în română, engleză, maghiară, germană și franceză (rezervă pe engleză), temă luminoasă/întunecată, tastatură și cititoare de ecran, tipărire.

## Utilizare

```bash
# doar deschide dist/catalogus.html în orice browser modern
```

Dezvoltare (Node.js 24 sau mai nou, fără pachete externe):

```bash
node tools/validate.mjs   # verifică data/catalog.json
node tools/build.mjs      # produce dist/catalogus.html
node --test               # validare, unelte, verificări de „offline”
node tools/stats.mjs      # statistici despre catalog
node tools/review.mjs gimp --set noTelemetry=yes   # marchează o intrare ca verificată azi
node tools/check-links.mjs                         # verifică linkurile (necesită rețea)
node tools/merge.mjs intrari.json --accept   # îmbină intrări exportate din aplicație în catalog
node tools/site.mjs --base https://exemplu.ro/catalogus   # site static fără JavaScript (RO+EN), sitemap
python3 -I test/ui_smoke.py   # test de interfață (opțional: pip install playwright)
```

## Structura

| Cale | Rol |
|---|---|
| `data/catalog.json` | sursa de adevăr: categorii și intrări |
| `src/app.html` | aplicația (șablon; catalogul se inserează la build) |
| `tools/` | validator și build, fără dependențe |
| `test/` | teste `node:test` |
| `docs/METODA.md` | criterii trade-free, politică clean-room, cum adaugi o intrare |

## Starea datelor

Cele 164 de intrări (111 inițiale + 53 selectate din categoria „Software & Hardware” a directory.trade-free.org, paginile 1–30; câmpul `sources` indică pagina din directory) sunt scrise original, iar criteriile sunt **evaluări editoriale preliminare** (`reviewed: null` = neverificat). Înainte de a te baza pe o licență sau pe lipsa telemetriei, verifică la sursă și completează `reviewed` cu data verificării.

## Licență

Apache-2.0 — vezi `LICENSE`.

## Import din directory.trade-free.org

S-au preluat doar numele, categoria și legătura către programele care rulează local pe cel puțin două platforme; descrierile sunt scrise original. Rămân de parcurs paginile 31–55 ale categoriei, plus celelalte categorii (Multimedia, Educație etc.).

## Instrumente suplimentare (v5)

- `node tools/check-licenses.mjs` — compară licențele din catalog cu SPDX din GitHub API (limită anonimă 60/oră).
- `cli/` — `catalogus-cli` (Rust, Apache-2.0): `cargo run -- list | search <text> | show <id> | kit <id>...`; variabila `CATALOGUS_CATALOG` indică alt catalog. Testare: `cargo test`.
- Audit de accesibilitate cu axe-core: 0 probleme (pagină principală clar/întunecat, detaliu, adăugare, statistici).

- `node tools/docs.mjs` — generează pagina de prezentare și README-urile în 27 de limbi (traducerile minorităților și latina merită revizuite de vorbitori nativi).

## Calitate și securitate

Verificări rulate local pe `cli/` (Rust 1.97): `cargo clippy --all-targets -- -D warnings` — trece; `cargo test` — trece (2 teste); `cargo fmt --check` — **nu trece încă** (diferențe de formatare în `cli/src/main.rs`); `cargo audit` — nerulat (instrument indisponibil). Politica de raportare: [SECURITY.md](SECURITY.md); actualizări automate de dependențe: Dependabot (cargo, GitHub Actions).
