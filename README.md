# Shawn Chiki

**Live site: https://shawnchiki.github.io/play/**

Shawn Chiki is an artist, sculptor and architect who designs one-of-a-kind playscapes: parkour architecture, skate and fingerboard parks, climbable sculptures and log playgrounds. From January 2027 he teaches at INDA, the International Program in Design and Architecture at Chulalongkorn University in Bangkok. He builds his own VR and browser-based design tools, and his practice runs on one idea: designing for play, using play.

## This repo

One full-screen 3D world, drawn from Shawn's sketch: his studio desk, the pegboard wall behind it and the hills outside the window. Scroll to travel through it, click a thing to go in and see its projects, or press Roam and wander. The tour loops: the last hill has a duck-shed, and going in brings you back to the desk.

| In the room | Leads to |
|---|---|
| His CV, the real pages, on a big cutting mat | About |
| A climbable inflatable monster in a paddling pool | Inflatables |
| Plywood obstacles that rebuild into a new course | Parkour |
| A concrete half pipe with a fingerboard | Skateparks |
| A computer switching between his own apps | Modeling Tools |
| Pictures pinned up in clusters, with climbing routes between them | Each picture opens its project |
| A bookshelf in the nook | Research and Press |
| A projector lighting up the far wall | Live Projections |
| A 3D printer with sculptures around it | Climbable Sculptures |
| A stack of portfolios, one for each school | Teaching |
| A handheld game and a VR headset | Games |
| Buttons, knobs and an Arduino with flashing lights | Installations |
| Two old TVs, one for music videos, one for puppet shows | Movies |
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
| 6 | [Shawn's studio](https://shawnchiki.github.io/play/) | 2026-12-31 | His desk, pegboard wall and nook, with his real CV, pictures and clothes. Out the window, a chain of playground hills loops back to the desk through a duck-shed. |
| 5 | [Little on the desk](https://shawnchiki.github.io/play/versions/5/) | 2026-12-31 | One world, from Shawn's sketch: you're tiny on his desk. The parkour blocks, logs, inflatable and green print keep rebuilding themselves. |
| 4 | [Five toy worlds](https://shawnchiki.github.io/play/versions/4/) | 2026-12-31 | Studio, Toy Box, Shelf, Marble and Loop: whole scenes you scroll through, with toys you can go inside. |
| 3 | [TV and tag web](https://shawnchiki.github.io/play/versions/3/) | 2026-12-31 | Pile, Sandbox, Climb, a glitchy TV with knobs, a web of every tag, and a Slice you can fly inside. |
| 2 | [Everything looks like its stuff](https://shawnchiki.github.io/play/versions/2/) | 2026-12-31 | Pile, a real sandbox, a skate park you ride, Climb, Knobs, Balloons, Pipes and Slice. |
| 1 | [The first ten](https://shawnchiki.github.io/play/versions/1/) | 2026-12-30 | Pile, Clay, Bowl, Climb, Slide, Knobs, Grow, Balloons, Pipes and Slice. |
<!-- /versions -->

`python3 release.py "Title" "What changed"` keeps the current site as an old version and starts the next one.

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
