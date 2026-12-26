# Set up a new region

1. Make `engine/regions/<name>/region.json`. Start from `regions/goa/region.json`; `regions/bihar/region.json` shows every option.
2. `python tools/make_region.py <name>` downloads the map and writes `world.json`, `height.bin`, `mask.png`, `urban.png`, `glyphs.json`. A small state took under a minute; a large one takes longer. Downloads stay in `data-cache/`.
3. Look at `data-cache/<name>/check.jpg`: outline yellow, water blue, bridges red, places white circles. Read the messages: places outside the outline, places moved off the water, places too close together.
4. `python film.py beat <name> 5 8.7 12.5 --width 640`: the whole map, the empty spot of the first place, the finished building (with `badge_beats` 4 and the first arrival at 9).

## region.json
| Field | Meaning |
|---|---|
| `title`, `titleLocal` | the name at the end, in capitals and in the local script |
| `localFont` | font file for the local script. Included: Devanagari (`fonts/deva700.ttf`). For others add an open font such as Noto Serif Bengali or Tamil, bold, one weight |
| `emblem`, `bands` | `"emblem": "emblem.js"` is the place's own symbol, see `emblem.md`. Left out: a compass and leaves. `bihar` uses that film's own drawings |
| `emblemText`, `emblemFont` | word on the base of the Bihar emblem only |
| `map.boundary` | a GeoJSON file in the region folder, or `ne:Goa` for a rough public domain outline from Natural Earth. Use the official outline for anything you publish |
| `map.scatter` | west, south, east, north: the box in which trees and villages are planted |
| `map.cities` | names shown on the whole map: `{"Panaji": [lon, lat]}` |
| `map.rivers` | rivers to draw and their width in map units: `{"Ganga": 0.55, "Son": 0.4}`. Left out: the eight longest. The script prints the names it found |
| `map.labels` | `"places"`: the whole map shows the names of the places in the film, not `map.cities` |
| `map.sea` | true for a coast: teal sea |
| `map.relief` | 1 is normal; 0.6 flattens mountains, 1.5 raises low hills |
| `mapFrom` | use the map files of another region, for a second film about the same place: `"bihar"`. Then only run `make_region.py <name> --only names` |
| `titleFont` | font file of the big end title, `fonts/cinzel900.ttf` if left out |
| `titleSize`, `localSize`, `leafGap` | smaller end title for a long name, see `famous-bihar`: size, depth, letter gap, bevel, height; `leafGap` is the free space between the leaves on the base |
| `labelOffsets`, `hideLabels`, `riverLabels`, `riverLabelGap`, `bridges` | fine tuning, see `bihar` and `famous-bihar` |
| `places` | see below |
| `via` | points the flight passes, `"from>to": [[lon, lat], ...]`. Use it to follow a river or a coast |
| `films` | one or more versions: `route`, `arrive`, `stay`, `title_beat`, `frames`, `badge_beats`, `build`. See `music-and-timing.md` |

## One place
```
"oldgoa": {"name": "OLD GOA", "local": "ओल्ड गोवा", "caption": "Basilica of Bom Jesus",
           "stop": "Old Goa", "lon": 73.9116, "lat": 15.5009}
```
Optional: `set` (name of the monument if it differs from the key), `houses` (how many around it), `clear` (height the camera keeps above it, tall buildings 1.4 to 1.75), `yaw` or `turn` (degrees), `mirror` (true if the monument has a lake), `hill`, `camera`, `settle` (true: step off the rivers and level the ground there by itself), `badge` (small outlined tag after the caption, such as `"GI TAGGED"`), `captions` (`[[text, beats], ...]`, several captions in one visit), `pond` (true: still, dark water for people standing in it).

`camera` has `i` (end of the dive), `sh` (one or two cut views, each with a start and an end) and `o` (finished view). `i` and `o` are `[distance, angle down, aim height]`. A cut view is `[distance, angle down, aim height, turn, sideways]`, and a sixth number if you want: where the picture is sharp, as a share of the distance (0.8 is usual). Left out: a safe standard camera with one cut view.

`hill` with real shape: `{"data": "myhill", "centre": [lon, lat], "km": 3, "angle": 0, "width": 1.4, "height": 0.5, "top": 0.44, "flatTop": [0.4, 0.35, 0]}`, plus `"hills": "hills.json"` at the top level. `km` is the real length shown, `top` the height of the flat place for the building (a little below `height`), `flatTop` its half width, half depth and shift. Run `make_region.py <name> --only hills`.

## Good to know
- One map unit is chosen so that every region fills the picture. A city platform is 1.6 units wide and places need at least 4 units between them. In a small region neighbouring places may have to be moved apart by hand, by changing `lon` and `lat` a little. Say so in the notes.
- Overture keeps only its newest releases online. The script asks for the newest and remembers it in `data-cache/<name>/release.txt`; delete that folder to refresh.
