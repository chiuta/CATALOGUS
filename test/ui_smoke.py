"""UI smoke test (optional; needs `pip install playwright` and a Chromium/Chrome).
Usage: python3 -I test/ui_smoke.py [path-to-chrome]
"""
import asyncio, os, sys
from pathlib import Path
from playwright.async_api import async_playwright

import json
CAT = json.load(open(Path(__file__).resolve().parent.parent / "data" / "catalog.json", encoding="utf8"))["entries"]
PAGE = (Path(__file__).resolve().parent.parent / "dist" / "catalogus.html").as_uri()

async def main():
    async with async_playwright() as p:
        kw = {"args": ["--no-sandbox"]}
        if len(sys.argv) > 1: kw["executable_path"] = sys.argv[1]
        b = await p.chromium.launch(**kw)
        pg = await b.new_page(locale="en-US")
        errs, reqs = [], []
        pg.on("console", lambda m: errs.append(m.text) if m.type in ("error", "warning") else None)
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("request", lambda r: reqs.append(r.url) if r.url.split(":")[0] not in ("file", "data") else None)
        await pg.goto(PAGE)
        n = lambda: pg.inner_text("#count")
        assert "programs" in await n()
        await pg.fill("#q", "photoshop"); assert (await n()).startswith(f"{sum(1 for e in CAT if any('photoshop' in r.lower() for r in e['replaces']))} "), await n()
        assert "q=photoshop" in pg.url
        await pg.click("#reset"); assert "q=" not in pg.url
        await pg.keyboard.press("/"); assert await pg.evaluate("document.activeElement.id") == "q"
        await pg.click('[data-k="tag:browser"]'); assert (await n()).startswith(f"{sum(1 for e in CAT if 'browser' in e['tags'])} "), await n()
        await pg.goto(PAGE + "#cat=ai&plat=linux"); assert (await n()).startswith(f"{sum(1 for e in CAT if e['category']=='ai' and 'linux' in e['platforms'])} "), await n()
        await pg.click("#reset")
        await pg.fill("#q", "vlc"); await pg.click(".card h3 button >> nth=0")
        assert "winget install --id VideoLAN.VLC" in await pg.inner_text("#dlg-body"); await pg.keyboard.press("Escape"); await pg.click("#reset")
        await pg.click("#b-dice"); assert await pg.inner_text("#dlg-title"); await pg.fill("#dlg-body textarea", "ok"); await pg.click("text=Save review")
        assert "ok" in await pg.inner_text(".rv"); await pg.keyboard.press("Escape")
        await pg.click('[data-k^="star:"] >> nth=0'); assert "(1)" in await pg.inner_text("#b-kit")
        await pg.click("#b-add"); await pg.fill(".form input >> nth=0", "Demo Local"); await pg.fill(".form input >> nth=2", "MIT")
        await pg.fill(".form input >> nth=3", "https://example.org/"); await pg.fill(".form textarea >> nth=0", "d"); await pg.fill(".form textarea >> nth=1", "d")
        await pg.click("text=Add locally"); await pg.keyboard.press("Escape")
        await pg.fill("#q", "demo local"); assert (await n()).startswith("1 ")
        await pg.click(".card h3 button"); await pg.click("text=Mark rejected"); await pg.keyboard.press("Escape")
        assert (await n()).startswith("0 "); await pg.check("#rejected"); assert (await n()).startswith("1 ")
        await pg.click("#reset"); await pg.click("#b-stats"); assert "Total programs" in await pg.inner_text("#dlg-body"); await pg.keyboard.press("Escape")
        async with pg.expect_download() as d: await pg.click("#b-csv")
        dl = await d.value; csv = open(await dl.path(), encoding="utf-8-sig").read(); assert csv.count("\n") == len(CAT) + 1, csv.count("\n")
        await pg.check('[data-k="cmp:gimp"]'); await pg.check('[data-k="cmp:krita"]'); assert "(2)" in await pg.inner_text("#b-cmp")
        await pg.click("#b-cmp"); body = await pg.inner_text("#dlg-body"); assert "GIMP" in body and "Krita" in body; await pg.keyboard.press("Escape")
        await pg.check('[data-k="cmp:inkscape"]'); await pg.click('[data-k="cmp:blender"]'); assert not await pg.is_checked('[data-k="cmp:blender"]')
        await pg.select_option("#lang", "de"); assert "Katalog" in await pg.inner_text("#tagline"); assert (await pg.title()).startswith("CATALOGUS — lokaler")
        await pg.select_option("#lang", "hu"); assert "kategóriák" in (await pg.inner_text("#h-cats")).lower()
        await pg.select_option("#lang", "fr"); await pg.fill("#q", "gimp"); await pg.click(".card h3 button >> nth=0"); assert "Critères" in await pg.inner_text("#dlg-body"); await pg.keyboard.press("Escape")
        await pg.fill("#q", "inkscape"); await pg.click(".card h3 button >> nth=0"); assert "null" not in await pg.inner_text("#dlg-body"); await pg.keyboard.press("Escape")
        assert not errs, errs
        assert not reqs, reqs
        await b.close()
    print("ui smoke OK")

asyncio.run(main())
