#!/usr/bin/env python3
"""Joins src/ into one index.html, so the whole site arrives in a single download. Run: python3 build.py"""
import pathlib, gzip, json, html, datetime
R = pathlib.Path(__file__).parent; S = R / 'src'
r = lambda p: (S / p).read_text()
js = '(()=>{\n' + r('engine.js') + r('things.js') + r('kit.js') + r('inflatable.js') + r('ply.js') + r('wall.js') + r('stuff.js') + r('pinup.js') + r('outside.js') + r('hills.js') + r('pens.js') + r('arcade.js') + 'const OPT=[];\n' + ''.join(p.read_text() for p in sorted((S / 'options').glob('*.js'))) + r('main.js') + '\nstart();\n})();'
V = json.loads((R / 'versions/versions.json').read_text())
esc = lambda t: html.escape(t, quote=True)
def card(v, i):
    d = datetime.date.fromisoformat(v['date']); when = f"{d:%B} {d.day}, {d.year}"
    return f'<a href="{"./" if i == 0 else "versions/%d/" % v["n"]}"><img alt="" data-src="versions/{v["n"]}.jpg"><h3>{v["n"]}. {esc(v["title"])}</h3><p>{esc(v["notes"])}</p><small>{when}{", the newest" if i == 0 else ""}</small></a>'
out = r('page.html').replace('<!--VERSIONS-->', ''.join(card(v, i) for i, v in enumerate(V))).replace('/*FONTS*/', r('fonts.css')).replace('/*STYLE*/', r('style.css')).replace('/*SCRIPT*/', js)
(R / 'index.html').write_text(out)
print(f'index.html {len(out)/1024:.0f} KB, {len(gzip.compress(out.encode()))/1024:.0f} KB over the wire')
