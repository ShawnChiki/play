# Shawn Chiki

**Live site: https://shawnchiki.github.io/play/**

Shawn Chiki is an artist, sculptor and architect who designs one-of-a-kind playscapes: parkour architecture, skate and fingerboard parks, climbable sculptures and log playgrounds. From January 2027 he teaches at INDA, the International Program in Design and Architecture at Chulalongkorn University in Bangkok. He builds his own VR and browser-based design tools, and his practice runs on one idea: designing for play, using play.

## This repo

Six options for an interactive 3D front page. Each one has a tab and its own link:

| | Option | What you do |
|---|---|---|
| 1 | [Pile](https://shawnchiki.github.io/play/#pile) | Throw foam blocks around; named ones turn to face you |
| 2 | [Sandbox](https://shawnchiki.github.io/play/#sandbox) | Pour sand, dig, build castles, move the toys |
| 3 | [Climb](https://shawnchiki.github.io/play/#climb) | Climb a tower, one floor per category |
| 4 | [TV](https://shawnchiki.github.io/play/#tv) | Mix eight knobs and a glitchy old TV shows the four projects that match |
| 5 | [Web](https://shawnchiki.github.io/play/#web) | A rhizome of every project, pulled together by shared tags |
| 6 | [Slice](https://shawnchiki.github.io/play/#slice) | Cut through a lump full of rooms, then go inside and take the tunnels |

Skate, Slide, Grow, Balloons and Pipes are put away in `src/parked/`. Move a file back into `src/options/` to bring it back. Tabs number themselves in file order.

## Editing it

- **Words and projects:** `src/page.html`. Each project is an `<article>`. The 3D scenes read their words from there.
- **A project's qualities:** the `data-q` list on each project line. The TV's knobs use them.
- **A project's tags:** the `data-t` list. The Web uses them.
- **A project's picture:** add `data-img="img/name.jpg"` to its line. It shows on the TV and on the project's card.
- **The little 3D models:** `src/things.js`.
- **One option:** its own file in `src/options/`.
- **Buttons, tabs and cards:** `src/style.css`.
- Then run `python3 build.py`, which joins everything into `index.html`.

Every push to `main` publishes the site through `.github/workflows/publish.yml`.
