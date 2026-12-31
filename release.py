#!/usr/bin/env python3
"""Starts a new version of the site and keeps the old one playable. Run it before pushing a big change:
    python3 release.py "Five toy worlds" "What changed, in one or two sentences"
The version that is live now (origin/main on GitHub) is copied to versions/<number>/, then the site is built as the next number.
To go back for good: copy versions/<number>/index.html over index.html, or ask Claude to."""
import datetime, json, pathlib, re, subprocess, sys
R = pathlib.Path(__file__).parent; J = R / 'versions/versions.json'
BAR = '''<style>#oldbar{position:fixed;left:50%;top:0;transform:translateX(-50%);z-index:9;background:#000;color:#fff;font:600 15px/1 system-ui,sans-serif;padding:10px 14px;white-space:nowrap}#oldbar a{color:#ffd000;margin-left:10px}@media(max-width:700px){#oldbar{top:86px;left:0;transform:none}}</style><div id="oldbar">Version %d<a href="../../">Newest</a><a href="../../?versions">All versions</a></div>'''
def keep(n, html):
    d = R / f'versions/{n}'; d.mkdir(parents=True, exist_ok=True)
    html = html.replace('<html lang="en">', f'<html lang="en" data-old="{n}">', 1).replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta name="robots" content="noindex">', 1).replace('</body>', BAR.replace('%d', str(n)) + '\n</body>', 1)
    assert 'oldbar' in html and 'data-old' in html
    (d / 'index.html').write_text(html)
def readme(V):
    rows = '\n'.join(f"| {v['n']} | [{v['title']}](https://shawnchiki.github.io/play/{'' if i == 0 else 'versions/%d/' % v['n']}) | {v['date']} | {v['notes']} |" for i, v in enumerate(V))
    f = R / 'README.md'; s = f.read_text()
    f.write_text(re.sub(r'(<!-- versions -->\n).*?(<!-- /versions -->)', lambda m: m[1] + '| | Version | Date | What it was |\n|---|---|---|---|\n' + rows + '\n' + m[2], s, flags=re.S))
if __name__ == '__main__':
    title, notes = sys.argv[1:3]; V = json.loads(J.read_text())
    keep(V[0]['n'], subprocess.run(['git', 'show', 'origin/main:index.html'], cwd=R, capture_output=True, text=True, check=True).stdout)
    V.insert(0, {'n': V[0]['n'] + 1, 'title': title, 'date': datetime.date.today().isoformat(), 'notes': notes}); J.write_text(json.dumps(V, indent=1, ensure_ascii=False) + '\n')
    readme(V); subprocess.run([sys.executable, str(R / 'build.py')], check=True); print(f"now version {V[0]['n']}. Add its picture as versions/{V[0]['n']}.jpg")
