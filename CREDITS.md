# Credits and licences

## Map data (`skills/.../engine/regions/bihar/`: `world.json`, `mask.png`, `urban.png`, `height.bin`, `hills.json`)
These files are a database derived from OpenStreetMap and are offered under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). If you share changed versions, share them under the same licence.
- Rivers, lakes, bridges: © OpenStreetMap contributors, through [Overture Maps Foundation](https://docs.overturemaps.org/attribution/), release 2026-12-16
- Forest and built-up land: © ESA WorldCover project, contains modified Copernicus Sentinel data processed by the ESA WorldCover consortium, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), through Overture Maps; simplified here
- Heights: [Terrain Tiles on AWS](https://registry.opendata.aws/terrain-tiles/) by Mapzen/Tilezen. SRTM, GMTED2010 and 3DEP terrain data courtesy of the U.S. Geological Survey; ETOPO1 from the U.S. National Oceanic and Atmospheric Administration. Heights are exaggerated here. For other countries see the [full attribution list](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)
- Outline of Bihar: [datta07/INDIAN-SHAPEFILES](https://github.com/datta07/INDIAN-SHAPEFILES), MIT. Community data, not certified
- `ne:` outlines, downloaded when you ask for them: [Natural Earth](https://www.naturalearthdata.com/), public domain

## City films (`skills/.../city-engine/`)
- `dubai/metro.json`, `dubai/lines.json`, and the coordinates of roads, footprints and stations written into the code of both cities come from OpenStreetMap: © OpenStreetMap contributors, through Overture Maps Foundation, release 2026-12-16, offered under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The full map is not included; `city.py map` downloads it for you, under the same licence.
- Landmarks were modelled from photographs and published sizes; no photograph is included. Sources and everything that is assumed: [Delhi](skills/game-of-thrones-intro-theme/city-engine/delhi/SOURCES.md), [Dubai](skills/game-of-thrones-intro-theme/city-engine/dubai/SOURCES.md).
- The words on the Museum of the Future are by Sheikh Mohammed bin Rashid Al Maktoum, as on the real building.
- The lion's face and the falcon are original sculptures, not official emblems. The films are not from or approved by any government, owner or operator of the places shown. Names of buildings belong to their owners.

## Code
- `engine/post.js` is based on `core/three/post.js` from [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) by Lemomo (LemoLab), changed here. MIT, see [LICENSES/Lemo-Opuscar-MIT.txt](LICENSES/Lemo-Opuscar-MIT.txt). The `post.js` files in `city-engine/` have the same origin
- The advice on clockwork close-ups refers to the "Clockwork Macro" recipe of [krisuuu2/code-animation-skill](https://github.com/krisuuu2/code-animation-skill), MIT. No code or text of it is included
- [three.js](https://threejs.org), MIT, and [Playwright](https://playwright.dev), Apache 2.0, are installed by npm and not included

## Fonts (`engine/fonts/`), SIL Open Font License 1.1, see [LICENSES/OFL-1.1.txt](LICENSES/OFL-1.1.txt)
- Cinzel: Copyright 2020 The Cinzel Project Authors (https://github.com/NDISCOVER/Cinzel)
- Noto Serif Devanagari: Copyright 2022 The Noto Project Authors (https://github.com/notofonts/devanagari)
- Noto Naskh Arabic: Copyright 2022 The Noto Project Authors (https://github.com/notofonts/arabic)
- Amiri Bold: Copyright 2010-2022 The Amiri Project Authors (https://github.com/aliftype/amiri)

These are single-weight versions; Noto Naskh Arabic is also cut down to the Arabic block.

## The Bihar film
- The tree, beads and brick base in the opening are our own drawing, inspired by the Emblem of Bihar. It is not the official emblem, and the film is not from or approved by the Government of Bihar. Do not use it in a way that suggests it is, and make an own symbol for your own film: Indian law restricts state emblems and close imitations in trade, business and profession ([how to choose one](skills/game-of-thrones-intro-theme/references/emblem.md)).
- Monuments were modelled from photographs and published descriptions; no photograph is included. Assumed: which way the two hill buildings face, exact stair lines, buildings enlarged against their hills, Rajgir's hill shape, Sasaram's lake smaller than real, Vaishali's layout pulled together.

## The Famous Bihar film (`regions/famous-bihar/`)
- Uses the Bihar map files above. People, food, tools and shops were modelled by eye from photographs; no photograph is included. The people, shops and houses are imagined.
- Paintings, Tikuli boards and cloth are our own drawings in the style of the crafts, not copies of any artist's work.
- The GI tag is shown on Shahi litchi, Mithila makhana, Madhubani painting and Silao khaja, as we read the Indian register in December 2026. Check it again before you use it. The closing line is ours, not a slogan of the Government of Bihar.

## Trademarks
*Game of Thrones* and HBO are trademarks of Home Box Office, Inc. They are used here only to describe a style.
