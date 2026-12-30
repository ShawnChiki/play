#!/usr/bin/env python3
"""Joins src/ into one index.html, so the whole site arrives in a single download. Run: python3 build.py"""
import pathlib, gzip
R = pathlib.Path(__file__).parent; S = R / 'src'
r = lambda p: (S / p).read_text()
js = '(()=>{\n' + r('engine.js') + r('things.js') + 'const OPT=[];\n' + ''.join(p.read_text() for p in sorted((S / 'options').glob('*.js'))) + r('main.js') + '\nstart();\n})();'
out = r('page.html').replace('/*FONTS*/', r('fonts.css')).replace('/*STYLE*/', r('style.css')).replace('/*SCRIPT*/', js)
(R / 'index.html').write_text(out)
print(f'index.html {len(out)/1024:.0f} KB, {len(gzip.compress(out.encode()))/1024:.0f} KB over the wire')
