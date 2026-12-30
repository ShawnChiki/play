# Shawn Chiki

**Live site: https://shawnchiki.github.io/play/**

Shawn Chiki is an artist, sculptor and architect who designs one-of-a-kind playscapes: parkour architecture, skate and fingerboard parks, climbable sculptures and log playgrounds. From January 2027 he teaches at INDA, the International Program in Design and Architecture at Chulalongkorn University in Bangkok. He builds his own VR and browser-based design tools, and his practice runs on one idea: designing for play, using play.

## This repo

Eight options for an interactive 3D front page. Each one has a tab and its own link:

| | Option | What you do |
|---|---|---|
| 1 | [Pile](https://shawnchiki.github.io/play/#pile) | Throw foam blocks around; named ones turn to face you |
| 2 | [Sandbox](https://shawnchiki.github.io/play/#sandbox) | Dig, pour, build castles, move the toys |
| 3 | [Skate](https://shawnchiki.github.io/play/#skate) | Skate a park where every edge can be ground on |
| 4 | [Climb](https://shawnchiki.github.io/play/#climb) | Climb a tower, one floor per category |
| 6 | [Knobs](https://shawnchiki.github.io/play/#knobs) | Turn up qualities like Built or Sound to find projects |
| 8 | [Balloons](https://shawnchiki.github.io/play/#balloons) | Turn overlapping balloons through hidden dimensions |
| 9 | [Pipes](https://shawnchiki.github.io/play/#pipes) | Watch 3D pipes grow, and hear them |
| 0 | [Slice](https://shawnchiki.github.io/play/#slice) | Cut through a lump full of rooms, tunnels and creatures |

Slide (5) and Grow (7) are put away in `src/parked/`. Move a file back into `src/options/` to bring it back.

## Editing it

- **Words and projects:** `src/page.html`. Each project is an `<article>`. The 3D scenes read their words from there.
- **A project's qualities:** the `data-q` list on each project line. Knobs and Balloons use them.
- **The little 3D models:** `src/things.js`.
- **One option:** its own file in `src/options/`.
- **Buttons, tabs and cards:** `src/style.css`.
- Then run `python3 build.py`, which joins everything into `index.html`.
