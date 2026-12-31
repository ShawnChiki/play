#!/usr/bin/env python3
"""Puts the whole site together in _site/, ready to open or publish. Run from the top folder: python3 _tools/build.py
Everything written by hand is joined into one index.html, so the page arrives in a single download."""
import datetime, gzip, html, json, pathlib, shutil
R = pathlib.Path(__file__).resolve().parent.parent; OUT = R / '_site'
r = lambda p: (R / p).read_text()
# the order matters: each file uses the ones before it
SCENE = 'engine things kit inflatable ply wall stuff pinup terrain outside hills pens arcade makers dev'.split()
js = '(()=>{\n' + ''.join(r(f'02_scene/{n}.js') for n in SCENE) + 'const OPT=[];\n' + ''.join(p.read_text() for p in sorted((R / '02_scene/scenes').glob('*.js'))) + r('02_scene/main.js') + '\nstart();\n})();'
V = json.loads(r('05_versions/versions.json'))
esc = lambda t: html.escape(t, quote=True)
def card(v, i):
    d = datetime.date.fromisoformat(v['date']); when = f"{d:%B} {d.day}, {d.year}"
    return f'<a href="{"./" if i == 0 else "versions/%d/" % v["n"]}"><img alt="" data-src="versions/{v["n"]}.jpg"><h3>{v["n"]}. {esc(v["title"])}</h3><p>{esc(v["notes"])}</p><small>{when}{", the newest" if i == 0 else ""}</small></a>'
out = r('01_words/page.html').replace('<!--VERSIONS-->', ''.join(card(v, i) for i, v in enumerate(V))).replace('/*FONTS*/', r('03_look/fonts.css')).replace('/*STYLE*/', r('03_look/style.css')).replace('/*SCRIPT*/', js)
shutil.rmtree(OUT, ignore_errors=True); OUT.mkdir()
(OUT / 'index.html').write_text(out)
notes = shutil.ignore_patterns('*.md')
for d in ('img', 'cv'): shutil.copytree(R / '04_files' / d, OUT / d, ignore=notes)
shutil.copy(R / '04_files/sculpts.bin', OUT)
shutil.copytree(R / '05_versions', OUT / 'versions', ignore=notes)
print(f'_site is ready. index.html {len(out)/1024:.0f} KB, {len(gzip.compress(out.encode()))/1024:.0f} KB over the wire')
