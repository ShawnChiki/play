# Shawn Chiki

**Live site: https://shawnchiki.github.io/play/**

Shawn Chiki is an artist, sculptor and architect who designs one-of-a-kind playscapes: parkour architecture, skate and fingerboard parks, climbable sculptures and log playgrounds. From January 2027 he teaches at INDA, the International Program in Design and Architecture at Chulalongkorn University in Bangkok. He builds his own VR and browser-based design tools, and his practice runs on one idea: designing for play, using play.

## This repo

Ten options for an interactive 3D front page. Each one has a tab and its own link:

| | Option | What you do |
|---|---|---|
| 1 | [Pile](https://shawnchiki.github.io/play/#pile) | Throw foam blocks around |
| 2 | [Clay](https://shawnchiki.github.io/play/#clay) | Pull hills up and dig them down |
| 3 | [Bowl](https://shawnchiki.github.io/play/#bowl) | Flick a fingerboard around a skate bowl |
| 4 | [Climb](https://shawnchiki.github.io/play/#climb) | Scroll up a tower |
| 5 | [Slide](https://shawnchiki.github.io/play/#slide) | Ride an endless knotted slide |
| 6 | [Knobs](https://shawnchiki.github.io/play/#knobs) | Turn giant knobs to bend a sculpture |
| 7 | [Grow](https://shawnchiki.github.io/play/#grow) | Click parts together |
| 8 | [Balloons](https://shawnchiki.github.io/play/#balloons) | Push and pump up inflatables |
| 9 | [Pipes](https://shawnchiki.github.io/play/#pipes) | Strum a field of springy pipes |
| 0 | [Slice](https://shawnchiki.github.io/play/#slice) | Cut through a lump to find the rooms |

## Editing it

- **Words and projects:** `src/page.html`. Each project is an `<article>`. The 3D scenes read their words from there.
- **One option:** its own file in `src/options/`.
- **Buttons, tabs and cards:** `src/style.css`.
- Then run `python3 build.py`, which joins everything into `index.html`.
