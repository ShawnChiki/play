#!/usr/bin/env python3
"""Starts a new version of the site and keeps the old one playable. Run it before pushing a big change:
    python3 _tools/release.py "Five toy worlds" "What changed, in one or two sentences"
The version that is live now (origin/main on GitHub) is copied to 05_versions/<number>/, then the site is built as the next number."""
import datetime, io, json, pathlib, re, subprocess, sys, tarfile, tempfile
R = pathlib.Path(__file__).resolve().parent.parent; J = R / '05_versions/versions.json'
BAR = '''<style>#oldbar{position:fixed;left:50%;top:0;transform:translateX(-50%);z-index:9;background:#000;color:#fff;font:600 15px/1 system-ui,sans-serif;padding:10px 14px;white-space:nowrap}#oldbar a{color:#ffd000;margin-left:10px}@media(max-width:700px){#oldbar{top:86px;left:0;transform:none}}</style><div id="oldbar">Version %d<a href="../../">Newest</a><a href="../../?versions">All versions</a></div>'''
def live():
    # build the page exactly as it is on GitHub now, in a folder of its own
    with tempfile.TemporaryDirectory() as t:
        tarfile.open(fileobj=io.BytesIO(subprocess.run(['git', 'archive', 'origin/main'], cwd=R, capture_output=True, check=True).stdout)).extractall(t)
        subprocess.run([sys.executable, t + '/_tools/build.py'], check=True, capture_output=True); return pathlib.Path(t, '_site/index.html').read_text()
def keep(n, html):
    d = R / f'05_versions/{n}'; d.mkdir(parents=True, exist_ok=True)
    html = html.replace('<html lang="en">', f'<html lang="en" data-old="{n}">', 1).replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta name="robots" content="noindex">', 1).replace('</body>', BAR.replace('%d', str(n)) + '\n</body>', 1)
    assert 'oldbar' in html and 'data-old' in html
    (d / 'index.html').write_text(html)
def readme(V):
    rows = '\n'.join(f"| {v['n']} | [{v['title']}](https://shawnchiki.github.io/play/{'' if i == 0 else 'versions/%d/' % v['n']}) | {v['date']} | {v['notes']} |" for i, v in enumerate(V))
    f = R / 'README.md'; s = f.read_text()
    f.write_text(re.sub(r'(<!-- versions -->\n).*?(<!-- /versions -->)', lambda m: m[1] + '| | Version | Date | What it was |\n|---|---|---|---|\n' + rows + '\n' + m[2], s, flags=re.S))
if __name__ == '__main__':
    title, notes = sys.argv[1:3]; V = json.loads(J.read_text())
    keep(V[0]['n'], live())
    V.insert(0, {'n': V[0]['n'] + 1, 'title': title, 'date': datetime.date.today().isoformat(), 'notes': notes}); J.write_text(json.dumps(V, indent=1, ensure_ascii=False) + '\n')
    readme(V); subprocess.run([sys.executable, str(R / '_tools/build.py')], check=True); print(f"now version {V[0]['n']}. Add its picture as 05_versions/{V[0]['n']}.jpg")
