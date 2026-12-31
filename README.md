# Shawn Chiki

**Live site: https://shawnchiki.github.io/play/**

Shawn Chiki is an artist, sculptor and architect who designs one-of-a-kind playscapes: parkour architecture, skate and fingerboard parks, climbable sculptures and log playgrounds. From January 2027 he teaches at INDA, the International Program in Design and Architecture at Chulalongkorn University in Bangkok. He builds his own VR and browser-based design tools, and his practice runs on one idea: designing for play, using play.

## This repo

Five full-screen 3D scenes to choose from. In each one you scroll to travel, click a toy to go inside it, or press Roam and wander:

| | Scene | What it is |
|---|---|---|
| 1 | [Studio](https://shawnchiki.github.io/play/#studio) | A desk with models, shelves, frames, a glitchy TV with knobs, and a window you fly out of |
| 2 | [Toy Box](https://shawnchiki.github.io/play/#toybox) | A toy box empties itself; throw the toys around |
| 3 | [Shelf](https://shawnchiki.github.io/play/#shelf) | A crooked cabinet with a little place in every box, and something that climbs with you |
| 4 | [Marble](https://shawnchiki.github.io/play/#marble) | Scrolling rolls a marble down a run past every toy |
| 5 | [Loop](https://shawnchiki.github.io/play/#loop) | A playground with a studio in it, with a model of the playground on the desk, for ever |

## Every version

All of them stay playable. The site has a Versions button too.

<!-- versions -->
| | Version | Date | What it was |
|---|---|---|---|
| 4 | [Five toy worlds](https://shawnchiki.github.io/play/) | 2026-12-31 | Studio, Toy Box, Shelf, Marble and Loop: whole scenes you scroll through, with toys you can go inside. |
| 3 | [TV and tag web](https://shawnchiki.github.io/play/versions/3/) | 2026-12-31 | Pile, Sandbox, Climb, a glitchy TV with knobs, a web of every tag, and a Slice you can fly inside. |
| 2 | [Everything looks like its stuff](https://shawnchiki.github.io/play/versions/2/) | 2026-12-31 | Pile, a real sandbox, a skate park you ride, Climb, Knobs, Balloons, Pipes and Slice. |
| 1 | [The first ten](https://shawnchiki.github.io/play/versions/1/) | 2026-12-30 | Pile, Clay, Bowl, Climb, Slide, Knobs, Grow, Balloons, Pipes and Slice. |
<!-- /versions -->

`python3 release.py "Title" "What changed"` keeps the current site as an old version and starts the next one. Each version is also a tag in this repo.

## Editing it

- **Words and projects:** `src/page.html`. Each project is an `<article>`. The 3D scenes read their words from there.
- **A project's qualities:** the `data-q` list on each project line. The knobs under the TV use them.
- **A project's tags:** the `data-t` list. They show on each card.
- **A project's picture:** add `data-img="img/name.jpg"` to its line. It shows on the TV and on the project's card.
- **The little 3D models:** `src/things.js`.
- **Toys, scroll camera, TV, furniture:** `src/kit.js`.
- **One scene:** its own file in `src/options/`. Older scenes are in `src/parked/`.
- **Buttons, tabs and cards:** `src/style.css`.
- Then run `python3 build.py`, which joins everything into `index.html`.

Every push to `main` publishes the site through `.github/workflows/publish.yml`.
