// Generates a static, JavaScript-free site (one page per program, RO and EN) plus sitemap.
// Usage: node tools/site.mjs [--out dist/site] [--base https://example.org/catalogus]
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';
import path from 'node:path';

const POINTS = { yes: 1, partial: 0.5, no: 0, unknown: 0 };
const MARK = { yes: '✓', partial: '≈', no: '✗', unknown: '?' };
const PLAT = { windows: 'Windows', macos: 'macOS', linux: 'Linux', android: 'Android', ios: 'iOS' };
const CRIT = ['openSource', 'offline', 'noAccount', 'noTelemetry', 'noAds'];
const T = {
  ro: { dir: 'Catalog', app: 'Deschide aplicația offline', all: 'Toate programele', home: 'Pagina oficială', replaces: 'Alternativă la', lic: 'Licență', plat: 'Platforme', crit: 'Criterii trade-free', score: 'Scor estimat', unrev: 'Neverificat la sursă', rev: 'Verificat la', inst: 'Instalare (indicativ)', src: 'Listat și în', back: '← Toate programele',
    c: { openSource: 'Cod sursă deschis', offline: 'Complet offline', noAccount: 'Fără cont', noTelemetry: 'Fără telemetrie', noAds: 'Fără reclame' }, v: { yes: 'da', partial: 'parțial', no: 'nu', unknown: 'neverificat' },
    title: 'CATALOGUS — catalog de software local și trade-free', lead: 'Programe multiplatformă care rulează local, fără cont, fără urmărire, fără reclame.' },
  en: { dir: 'Catalogue', app: 'Open the offline app', all: 'All programs', home: 'Official page', replaces: 'Alternative to', lic: 'Licence', plat: 'Platforms', crit: 'Trade-free criteria', score: 'Estimated score', unrev: 'Not verified at source', rev: 'Verified on', inst: 'Install (indicative)', src: 'Also listed in', back: '← All programs',
    c: { openSource: 'Open source', offline: 'Fully offline', noAccount: 'No account', noTelemetry: 'No telemetry', noAds: 'No ads' }, v: { yes: 'yes', partial: 'partly', no: 'no', unknown: 'unverified' },
    title: 'CATALOGUS — local, trade-free software catalogue', lead: 'Cross-platform programs that run locally: no account, no tracking, no ads.' },
};
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const score = (e) => CRIT.reduce((s, k) => s + POINTS[e.criteria[k]], 0);
const httpsOnly = (u) => (/^https:\/\//.test(u) ? u : '#');

const CSS = `body{font:16px/1.55 system-ui,sans-serif;margin:0;background:#f7f6f2;color:#1d2330}main{max-width:60rem;margin:0 auto;padding:1.2rem}a{color:#1f6f5c}
h1{letter-spacing:.1em}.card{background:#fff;border:1px solid #dcd9cf;border-radius:.7rem;padding:.8rem;margin:.6rem 0}.chip{display:inline-block;border:1px solid #dcd9cf;border-radius:99px;padding:0 .55rem;font-size:.8rem;margin:.1rem}
table{border-collapse:collapse;width:100%}th,td{text-align:left;padding:.3rem;border-bottom:1px solid #dcd9cf}code{background:#eee;padding:.1rem .3rem;border-radius:.3rem}.muted{color:#5b6475}
@media (prefers-color-scheme:dark){body{background:#14171c;color:#e8eaee}.card{background:#1c2027;border-color:#2e343e}a{color:#5fc2a7}th,td{border-color:#2e343e}code{background:#242a31}.chip{border-color:#2e343e}.muted{color:#a2a9b6}}`;
const page = (lang, title, body, desc) => `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><style>${CSS}</style></head><body><main>${body}</main></body></html>
`;

export function buildSite(catalog, outDir, { base = '', appFile = null } = {}) {
  const cat = Object.fromEntries(catalog.categories.map((c) => [c.id, c.name]));
  const urls = [];
  const visible = catalog.entries.filter((e) => (e.status ?? 'accepted') === 'accepted');
  for (const lang of ['ro', 'en']) {
    const t = T[lang]; const dir = path.join(outDir, lang); mkdirSync(dir, { recursive: true });
    const list = visible.map((e) => `<div class="card"><strong><a href="${esc(e.id)}.html">${esc(e.name)}</a></strong> <span class="chip">${esc(cat[e.category][lang])}</span><br>${esc(e.summary[lang])}<br>${e.platforms.map((p) => `<span class="chip">${PLAT[p]}</span>`).join('')}<span class="chip">${esc(e.license)}</span> <span class="muted">${score(e)}/5</span></div>`).join('\n');
    writeFileSync(path.join(dir, 'index.html'), page(lang, t.title, `<h1>CATALOGUS</h1><p>${esc(t.lead)}</p>${appFile ? `<p><a href="../app.html">${esc(t.app)}</a></p>` : ''}<p class="muted">${visible.length}</p>${list}`, t.lead));
    urls.push(`${lang}/`);
    for (const e of visible) {
      const rows = CRIT.map((k) => `<tr><th scope="row">${esc(t.c[k])}</th><td>${MARK[e.criteria[k]]} ${esc(t.v[e.criteria[k]])}</td></tr>`).join('');
      const inst = e.install ? [e.install.winget && `winget install --id ${e.install.winget} -e`, e.install.brew && `brew install ${e.install.brew}`, e.install.cask && `brew install --cask ${e.install.cask}`, e.install.flatpak && `flatpak install flathub ${e.install.flatpak}`].filter(Boolean) : [];
      const body = `<p><a href="index.html">${esc(t.back)}</a></p><h1>${esc(e.name)}</h1><p>${esc(e.summary[lang])}</p>
<p><span class="chip">${esc(cat[e.category][lang])}</span>${e.platforms.map((p) => `<span class="chip">${PLAT[p]}</span>`).join('')}<span class="chip">${esc(t.lic)}: ${esc(e.license)}</span></p>
<h2>${esc(t.crit)} — ${esc(t.score)}: ${score(e)}/5</h2><table><tbody>${rows}</tbody></table>
<p class="muted">${e.reviewed ? `${esc(t.rev)} ${esc(e.reviewed)}` : esc(t.unrev)}</p>
${e.replaces.length ? `<p><strong>${esc(t.replaces)}:</strong> ${esc(e.replaces.join(', '))}</p>` : ''}
${inst.length ? `<h2>${esc(t.inst)}</h2>${inst.map((c) => `<p><code>${esc(c)}</code></p>`).join('')}` : ''}
<p><a href="${esc(httpsOnly(e.homepage))}" rel="noopener noreferrer">${esc(t.home)}</a></p>
${(e.sources ?? []).length ? `<p class="muted">${esc(t.src)}: ${e.sources.map((u) => `<a href="${esc(httpsOnly(u))}" rel="noopener noreferrer">${esc(new URL(u).hostname)}</a>`).join(', ')}</p>` : ''}`;
      writeFileSync(path.join(dir, `${e.id}.html`), page(lang, `${e.name} — CATALOGUS`, body, e.summary[lang]));
      urls.push(`${lang}/${e.id}.html`);
    }
  }
  if (base) {
    const b = base.replace(/\/$/, '');
    writeFileSync(path.join(outDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${esc(`${b}/${u}`)}</loc></url>`).join('\n')}\n</urlset>\n`);
    writeFileSync(path.join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${b}/sitemap.xml\n`);
  }
  return urls.length;
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const a = process.argv.slice(2); const opt = (n, d) => (a.includes(n) ? a[a.indexOf(n) + 1] : d);
  const root = path.join(import.meta.dirname, '..');
  const out = path.resolve(opt('--out', path.join(root, 'dist', 'site')));
  const catalog = JSON.parse(readFileSync(path.join(root, 'data', 'catalog.json'), 'utf8'));
  mkdirSync(out, { recursive: true });
  const appSrc = path.join(root, 'dist', 'catalogus.html'); let appFile = null;
  if (existsSync(appSrc)) { copyFileSync(appSrc, path.join(out, 'app.html')); appFile = 'app.html'; }
  console.log(`${buildSite(catalog, out, { base: opt('--base', ''), appFile })} pages -> ${out}`);
}
