// Generează pagina de prezentare (docs/index.html + docs/<cod>/index.html) și docs/readme/README.<cod>.md în 27 de limbi.
// Utilizare: node tools/docs.mjs   (după node tools/build.mjs; copiază și aplicația în docs/app.html)
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import path from 'node:path';
import T, { LANGS, NAMES, RTL } from './i18n-docs.mjs';
const root = path.join(import.meta.dirname, '..');
const n = JSON.parse(readFileSync(path.join(root, 'data/catalog.json'), 'utf8')).entries.length;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const HTML_LANG = { rom: 'rom', rue: 'rue' };
const REPO = 'https://github.com/chiuta/CATALOGUS';
mkdirSync(path.join(root, 'docs/readme'), { recursive: true });
copyFileSync(path.join(root, 'dist/catalogus.html'), path.join(root, 'docs/app.html'));
const css = `:root{color-scheme:light dark;--bg:#fbfbfa;--fg:#1c1d1f;--mut:#555;--ac:#0b5cad;--card:#fff;--bd:#d9dadc}@media(prefers-color-scheme:dark){:root{--bg:#141516;--fg:#ececec;--mut:#b4b4b4;--ac:#7db7ff;--card:#1d1f21;--bd:#33363a}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:1.0625rem/1.6 system-ui,sans-serif}main{max-width:46rem;margin:0 auto;padding:2rem 1.25rem 4rem}
h1{font-size:2.4rem;letter-spacing:.12em;margin:.2em 0}h2{font-size:1.2rem;margin:2rem 0 .5rem}.tag{font-size:1.2rem;color:var(--mut)}a{color:var(--ac)}
.btn{display:inline-block;margin:1.2rem 0;padding:.7rem 1.3rem;background:var(--ac);color:var(--bg);border-radius:.5rem;text-decoration:none;font-weight:700}
ul{padding-left:1.2rem}li{margin:.35rem 0}code{background:var(--card);border:1px solid var(--bd);border-radius:.3rem;padding:.05em .35em}
.note{border-left:4px solid var(--ac);background:var(--card);padding:.6rem 1rem;color:var(--mut)}nav.l{display:flex;flex-wrap:wrap;gap:.4rem .9rem;margin-top:1.5rem;font-size:.95rem}nav.l a[aria-current]{font-weight:700;text-decoration:none;color:var(--fg)}footer{margin-top:3rem;color:var(--mut);font-size:.9rem}`;
function page(l, base) {
  const t = T[l], dir = RTL.has(l) ? ' dir="rtl"' : '';
  const up = base === '' ? '' : '../';
  const langs = LANGS.map((c) => `<a href="${up}${c === 'en' ? '' : c + '/'}" hreflang="${HTML_LANG[c] || c}" lang="${HTML_LANG[c] || c}"${c === l ? ' aria-current="page"' : ''}>${esc(NAMES[c])}</a>`).join('');
  return `<!doctype html>
<html lang="${HTML_LANG[l] || l}"${dir}>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>CATALOGUS — ${esc(t.tag)}</title><meta name="description" content="${esc(t.desc.replace('{n}', n))}">
<style>${css}</style></head>
<body><main>
<h1>CATALOGUS</h1><p class="tag">${esc(t.tag)}</p>
<p>${esc(t.desc.replace('{n}', n))}</p>
<a class="btn" href="${up}app.html">${esc(t.open)} →</a>
<h2>${esc(t.hf)}</h2><ul>${['f1', 'f2', 'f3', 'f4', 'f5'].map((k) => `<li>${esc(t[k])}</li>`).join('')}</ul>
<h2>${esc(t.hs)}</h2><p>${esc(t.start)}</p>
<p class="note">${esc(t.note)}</p>
<h2>${esc(t.hl)}</h2><p>Apache-2.0 · <a href="${REPO}">GitHub</a></p>
<nav class="l" aria-label="${esc(t.langs)}">${langs}</nav>
<footer>trade-free · offline · clean-room</footer>
</main></body></html>
`;
}
// pagina rădăcină = engleză; restul în subdirectoare
writeFileSync(path.join(root, 'docs/index.html'), page('en', ''));
for (const l of LANGS) {
  if (l === 'en') continue;
  mkdirSync(path.join(root, 'docs', l), { recursive: true });
  writeFileSync(path.join(root, 'docs', l, 'index.html'), page(l, l + '/'));
}
// README per limbă
for (const l of LANGS) {
  const t = T[l];
  const links = LANGS.map((c) => (c === l ? `**${NAMES[c]}**` : `[${NAMES[c]}](README.${c}.md)`)).join(' · ');
  const md = `# CATALOGUS

${links}

> ${t.tag}

${t.desc.replace('{n}', n)}

**[${t.open}](../app.html)**

## ${t.hf}

${['f1', 'f2', 'f3', 'f4', 'f5'].map((k) => '- ' + t[k]).join('\n')}

## ${t.hs}

${t.start}

> ${t.note}

## ${t.hl}

Apache-2.0
`;
  writeFileSync(path.join(root, 'docs/readme', `README.${l}.md`), md);
}
console.log(`docs: ${LANGS.length} limbi, ${n} intrări`);
