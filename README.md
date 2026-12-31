# Shawn Chiki

**Live site: https://shawnchiki.github.io/play/**

Shawn Chiki is an artist, sculptor and architect who designs one-of-a-kind playscapes: parkour architecture, skate and fingerboard parks, climbable sculptures and log playgrounds. From January 2027 he teaches at INDA, the International Program in Design and Architecture at Chulalongkorn University in Bangkok. He builds his own VR and browser-based design tools, and his practice runs on one idea: designing for play, using play.

## This repo

One full-screen 3D world, drawn from Shawn's sketch: his studio desk, the pegboard wall behind it and the hills outside the window. Scroll to travel through it, stop at a thing and its projects peek out, click it to open them, or press Roam and wander. Pick up a pen and draw on anything, throw the pens, or bounce the balls around. Outside, a stepping-stone path leads from hill to hill, and you only ever see the next one. The last hill has a duck-shed, and going in brings you back to the desk.

| In the room | Leads to |
|---|---|
| His CV, the real pages, on a big cutting mat | About |
| A climbable inflatable monster in a paddling pool | Inflatables |
| Plywood obstacles that rebuild into a new course | Parkour |
| A concrete half pipe, where someone in a VR headset keeps drawing new ramps for the board to ride | Skateparks |
| A computer switching between his own apps | Modeling Tools |
| Pictures on the pegboard, which change with whatever you are looking at | Each picture opens its project |
| A bookcase of publications | Research and Press |
| A projector lighting up the far wall, with a remote: arrows for the next picture, MENU for the channels | Live Projections |
| A 3D printer and a row of sculptures by the window | Climbable Sculptures |
| A second bookcase, with a portfolio for each school and what students made | Teaching |
| A handheld game, with two people in headsets drawing structures and climbing them | Games |
| Buttons, knobs and an Arduino with flashing lights | Light and Sound |
| Three old TVs: puppet shows, glitch art and music videos | Movies |
| A rack of glitch-printed clothes | 2.0_Organics, glitch fashion |

| Out the window | Leads to |
|---|---|
| A log playground that restacks itself | Playgrounds |
| Bat towers, bat clouds and pollinator seats | Multi-Species Architecture |
| Coloured blocks that regrow | Procedural Playscapes |
| A long wooden wall of rooms | The Living Wall |
| A park of inflatables | Puffery |
| Low timber frames to run over | Free Kids Academy |
| The duck-shed | Duck-Shed Hybrids, and back to the desk |

## Every version

All of them stay playable. The site has a Versions button too.

<!-- versions -->
| | Version | Date | What it was |
|---|---|---|---|
| 7 | [Draw on everything](https://shawnchiki.github.io/play/) | 2026-12-31 | Pick up a pen and draw on anything in the studio. People in headsets draw ramps and climbing structures and then use them, a projector with a remote shows his live work, and a log playground stands in the meadow outside the window. |
| 6 | [Shawn's studio](https://shawnchiki.github.io/play/versions/6/) | 2026-12-31 | His desk, pegboard wall and nook, with his real CV, pictures and clothes. Out the window, a path leads from one playground hill to the next, up to a duck-shed that opens back onto the desk. |
| 5 | [Little on the desk](https://shawnchiki.github.io/play/versions/5/) | 2026-12-31 | One world, from Shawn's sketch: you're tiny on his desk. The parkour blocks, logs, inflatable and green print keep rebuilding themselves. |
| 4 | [Five toy worlds](https://shawnchiki.github.io/play/versions/4/) | 2026-12-31 | Studio, Toy Box, Shelf, Marble and Loop: whole scenes you scroll through, with toys you can go inside. |
| 3 | [TV and tag web](https://shawnchiki.github.io/play/versions/3/) | 2026-12-31 | Pile, Sandbox, Climb, a glitchy TV with knobs, a web of every tag, and a Slice you can fly inside. |
| 2 | [Everything looks like its stuff](https://shawnchiki.github.io/play/versions/2/) | 2026-12-31 | Pile, a real sandbox, a skate park you ride, Climb, Knobs, Balloons, Pipes and Slice. |
| 1 | [The first ten](https://shawnchiki.github.io/play/versions/1/) | 2026-12-30 | Pile, Clay, Bowl, Climb, Slide, Knobs, Grow, Balloons, Pipes and Slice. |
<!-- /versions -->

`python3 _tools/release.py "Title" "What changed"` keeps the current site as an old version and starts the next one.

## Editing it

- **Words and projects:** `01_words/page.html`. Each project is an `<article>`. The 3D scenes read their words from there.
- **A project's qualities:** the `data-q` list on each project line. The knobs under the TV use them.
- **A project's tags:** the `data-t` list. They show on each card.
- **A project's picture:** add `data-img="img/p/name.webp"` to its line. It shows on the TV and on the project's card.
- **Pictures and the CV:** `04_files/`. Big pictures have a tiny twin ending in `-s` that loads first.
- **The little 3D models:** `02_scene/things.js`.
- **Toys, scroll camera, TV, furniture:** `02_scene/kit.js`.
- **The land outside:** `02_scene/terrain.js`. **The people drawing in VR:** `02_scene/makers.js`. **Pens and balls:** `02_scene/pens.js`.
- **What the projector shows:** the `SHOWS` list in `02_scene/scenes/1-desk.js`, with pictures in `04_files/img/show/`.
- **One scene:** its own file in `02_scene/scenes/`. Older scenes are in `02_scene/parked/`.
- **Buttons, tabs and cards:** `03_look/style.css`.
- **Trying options:** add `?dev` to the address (https://shawnchiki.github.io/play/?dev) for the dev window. It switches colours, wood, sizes, the outside and more, jumps to any stop, and copies your picks. The list is in `02_scene/dev.js`; the ones the site uses are at the top of `02_scene/scenes/1-desk.js`.
- **Old versions:** `05_versions/`.
- To look before publishing, run `python3 _tools/build.py`, then `python3 -m http.server -d _site`, and open http://localhost:8000.

Every push to `main` builds and publishes the site through `.github/workflows/publish.yml`.
