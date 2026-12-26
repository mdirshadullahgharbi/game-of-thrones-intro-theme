# A film of one real city

There are two engines. Choose before anything else.

| | `engine/` (region) | `city-engine/` (city) |
|---|---|---|
| For | a state or country; places far apart; hills matter | one city; famous buildings among real streets |
| Map | stylised, monuments larger than life | true scale: 1 unit = 100 m, north = -z, every mapped building on its real footprint |
| New place | mostly a settings file | settings file **and** code: camera, landmarks, vehicles |
| Examples | `bihar`, `famous-bihar`, `goa` | `delhi`, `dubai`, seven stops each, 89.5 s |
| Drawing, 1920 x 1080 | about 2 h 45 min for 2,525 frames | about 2 h for 2,148 frames (Dubai); both on 4 processor cores, no graphics card |

## Try the examples
Copy `engine/` **and** `city-engine/` next to each other into a folder you can write to: the city engine takes its fonts and the map download from `engine/`. In `city-engine/`:
```
npm install && npx playwright install chromium
pip install -r requirements.txt
python city.py map  delhi                      # downloads the map, 1 to 5 minutes, about 130 MB per city. One city at a time: it needs several GB of memory
python city.py beat delhi 14.5 22 37 56 72 --width 960
python city.py draw delhi --width 640 --work work/draft      # the whole film, small
python city.py check delhi --work work/draft
python city.py finish delhi --work work/draft  # video.mp4 and sideways.mp4, silent; --film short = under a minute
```
The map comes from the newest Overture Maps release, so a street or house may differ from the original films.

## Make a new city
Start from the example that is closer: `delhi` (old city, vehicles, animal face, night at the end) or `dubai` (coast, towers, reflections). Copy the folder, then change, in this order:

| File | What to change |
|---|---|
| `city.json` | names in both scripts, arrival beats, captions, end title, `map` boxes `[west, south, east, north]`: `wide` for roads and water, `near` for buildings |
| `map.py` | centre `LO, LA`; `KX` = 111,320 x cos(latitude) / 100, `KZ` = 1,108; `BX`; `STOPS` (lon, lat of each place); `INS` (a sharper map tile around each place, centre and width). Remove the parts that belong to the old city, such as the river's flood plain |
| `route.js` | order `ORD`, arrivals `A`, lengths of the views `LEN`, the views `V`, points on a flight `FL`, time of day `mood` |
| one file per landmark, listed in `marks.js` | see `gate.js`, the shortest. Lengths in metres, x east, z south. Parts carry a start and a duration, 0 to 1 over the whole rise |
| `life.js`, `veh.js` | vehicles and lines that exist there |
| `lion.js` / `falcon.js` | the city's own symbol, see `emblem.md` |
| `plates.json` | where each name lies on the ground: `[x, z, turn, half width, half depth, height]`; half depth = half width x 0.194 |
| `SOURCES.md` | photos, sizes, what is assumed |

Run `map`, then `letters` after a change of the title only. A camera view is `[x, z, height, distance, angle down, turn, sun direction seen from the camera, sun height, lens angle]`.

Build and show one place first. Then the opening and two places as a short test. Then the rest.

### A new film starts differently from the two examples
Both examples are kept as they were approved. For a new film change these three things in the copied folder:
- **Symbol 4 seconds:** write `"opening": 4` into `city.json`. The opening then plays twice as fast and everything after it comes 4 beats earlier. The beats in `city.json` and `route.js` keep their numbers (first arrival 13), only the film gets 4 beats shorter: add them to the stops, or lower `frames` by 102. The beats under `"short"` count from the start of the finished film.
- **Build from zero:** in `marks.js` each place has a time by which it starts before the arrival (`pre` in `dubai`, `PL` in `delhi`) and a length. Set the start to 0 and shorten the length to 2 or 3 beats, so that the camera lands on the empty spot with its name.
- **Travel about 2 beats** between the end of one stop and the next arrival, never under 1.5.

## Light follows the time of day
A film tells one day. Give every stop its hour, in order, and let the light change during the flights, never at a cut.

| Hour | Sun height | Light | Good for |
|---|---|---|---|
| sunrise | 5 to 12 degrees | low, orange, long shadows, mist over water | rivers, bridges |
| morning | 25 to 35 | clear, slightly warm | temples, white stone |
| midday | 50 to 65 | near white, short shadows | dense markets |
| afternoon | 30 to 40 | warm white | museums, streets |
| golden late afternoon | 10 to 20 | gold, long shadows | marble, sandstone |
| sunset | 0 to 6 | orange to violet, first lamps | water, skylines |
| night | below 0 | blue dark; lamps at the foot of walls, lit windows | the finale |

- The sun heights are working values, not astronomy. For an exact date, look up the sun's path for that city.
- One sun for the whole picture. Check that its side fits the hour: east in the morning, west in the evening.
- In code, `mood(b)` in `route.js` runs from 0 (day) over 1 (sunset) to 2 (night), and sky, sun, fog and windows follow it. Sun direction and height are set per view. The two examples run from day to night. For a real sunrise add a sunrise sky in `film.js`: the sunset sky turned round is only a stand-in.
- Every view needs its own sun values or a default, or the light becomes NaN and a flight goes dark.
- Dusk between sunset and lamps easily gets too dark. `"lighten"` in `city.json` lifts it when the film is put together.

## Traffic and trains
- Only solid models at true size: a 12 m bus is 0.12 units. Real speed, correct side of the road, wheels on the ground, a shadow. Nothing painted into the road.
- Trains only where the line runs above ground. Check each stop: in Delhi the metro is in a tunnel at Red Fort, Jama Masjid and India Gate, so none is shown there.
- Use the colours that run there now, with a source and a date.

## Lessons
- Look at the finished landmark fully in view, then hold. Irregular close-ups of parts were rejected.
- Let the camera settle about 0.6 beat before the first cut, so the name on the ground can be read.
- True scale makes long flights. Climb at once, cross high and fast, drop onto the next place; from 1.5 to 3 beats, see `film-check.md`.
- Draw the whole film small, go through `film-check.md`, and run `check` **before** the long drawing. It finds houses that rise in front of the camera (make them rise after the shot, `buildAt` in `route.js`) and reflections that switch off at once (fade them).
- `check` on `dubai` reports one small jump at beat 16.3: the brass gear dips under the sea there. It is in the original film too.
- City tiles must switch on far away. At 34 units they popped into low views; 72 works.
- Many mapped buildings have no height: in Delhi all but about 1,000 of 367,000. The script assumes one by type. Set the neighbours of every landmark by hand from photos.
- Some landmarks are in the map as a plain box as well. Take out the box where your model stands.
- Lettering on a building: copy the real words with a source, or keep it too soft to read.
- Arabic: look at every word enlarged. In Aref Ruqaa the dot in the Arabic for Dubai sat over the wrong letter and read as another word; Amiri Bold is clear.
- At most four drawing processes in 15 GB of memory, one map at a time.
