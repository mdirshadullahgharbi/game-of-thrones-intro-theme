---
name: game-of-thrones-intro-theme
description: Make a clockwork-map intro film in the style of the Game of Thrones opening titles for any country, state or city. A sphere with orbiting bands, a 3D map from real map data, flights from place to place, and famous monuments that rise piece by piece on gears, ending on the name in big letters. Drawn completely in code with three.js, cut to the beat. Use when someone asks for a Game of Thrones style intro, a map intro film, a "my city as the Game of Thrones intro" reel, or wants to add a new region or monument to one.
---

# Game of Thrones intro theme

Makes a film of about 40 to 105 seconds: sphere and bands, the whole map, then city after city, each with a monument that builds itself, and the region's name at the end. Unofficial fan style. The film is drawn in code, so it needs no video credits and has no watermark.

**Two engines.** `engine/` draws a state or country as a stylised map, mostly from a settings file. `city-engine/` draws one real city at true scale, with its real streets and buildings; `delhi` and `dubai` are complete films. For a single city read `references/city-film.md` first, and use its commands instead of the ones below; the order of work and the rules are the same.

For `engine/`, everything about one film is in `engine/regions/<name>/region.json`. `bihar` is a complete film of ten monuments, `famous-bihar` a complete film of seven foods and crafts with people at work, on the same map. `goa` is a small starter with stand-in monuments.

## Before the first film
Needs Node 18+, Python 3.10+ and ffmpeg. Copy `engine/` to a folder you can write to, then in it:
```
npm install && npx playwright install chromium
pip install -r requirements.txt
python film.py beat bihar 14 35 62 --width 640
```
The last line draws three test pictures into `work/bihar-full/stills`. Look at them before going on.

## Steps
1. **Agree the places.** Ask for the region and 3 to 10 places. Write the agreed list down: every place on it must be seen in the film. Research which places the official tourism site and the UNESCO list promote, spread them over the map, balance communities and kinds of place, and show the list with numbers. Look up the emblem of the place too and choose the symbol for the opening: read `references/emblem.md`. Keep the official outline and avoid disputed borders.
2. **Set up the region.** Read `references/new-region.md`. Write `region.json`, run `python tools/make_region.py <name>`, look at the flat map it makes, then draw test pictures. Places without a monument yet get a stand-in tower, so the whole film can be watched early.
3. **Build the monuments.** Read `references/build-a-monument.md`. Read `references/accuracy.md` too: it covers the background as well. Collect three or more real photos of each monument first. Build one, compare it with the photos side by side, show it, then do the rest. For food, crafts or people at work, read `references/people-and-products.md` too.
4. **Set the timing.** Read `references/music-and-timing.md`. Arrivals and cuts sit on whole beats.
5. **Show a short test**: the opening and the first two places. Drawing the whole film takes hours, so get a yes first.
   `python film.py draw <name> --from 0 --to 825`, or a quick draft of everything with `--width 640 --work work/draft`.
6. **Check the whole film small, before the long drawing.** Read `references/film-check.md`. Fill in its checklist for each monument, draw everything small, and go through the preview frame by frame with `film-check/film_check.py`.
7. **Draw and finish.** `python film.py draw <name>`, then `check`, then `finish`. `finish` makes `video.mp4` (wide) and `sideways.mp4` (the same picture turned to fill a phone).
8. **Check the finished file frame by frame** in the same way, and every other version of it. Then go through the list below, and hand over the files with the map credit line.

If something looks wrong, read `references/lessons.md` first: most mistakes have been made already.

## Rules of the style
Measured on the original titles (`references/camera-study.md`):
1. The sphere hangs above the map from the first frame and has left the picture after 3 to 4 seconds. The camera slides sideways off it and focus passes down to the map. Never lift the sphere away and then show the map.
2. From the map to the first city, a round glass sweeps past twice; behind it the map is far closer. Never one long zoom from map to monument.
3. Every stop follows one sequence: travel, come down on the empty spot where the name lies, build from zero, finished front view, zoom out, travel on. Nothing of the building stands when the camera arrives. A large site, such as a park, is also seen whole from the air.
4. Cuts happen only inside a city, on a whole beat, and each close view lasts two beats. A flight is never cut.
5. One world. Buildings, ground, trees, light and lens blur are drawn together. Do not put video clips or photos into the scene: they bring their own light and look foreign.
6. Monuments are tiny on the whole map and fill the picture in the close views.
7. The camera never stands still, and something is always growing.
8. Dark, warm, low color, soft dark edges, a thin zone of sharpness, real motion blur.
9. A place name lies on the ground at its own place and comes into view when the camera arrives there. It never appears while the last place is still being left, and never slides along with the camera.
10. Accurate and realistic, or left out. This covers every element, also cars, boats, houses and trees far in the background. The monument in focus is as exact as its photos and published measurements allow. Anything that looks grossly wrong is removed.
11. Every place opens and ends with its own symbol. Use the official emblem only if the law clearly allows it; otherwise make an original sculpture of a similar symbol, such as a falcon for Dubai, peepal leaves for Bihar or a lion's face for Delhi. An animal must look like the real one: measure the spacing of eyes, nose and muzzle on real photos first (`references/emblem.md`).
12. The light matches the time of day at each stop: sunrise, morning, midday, afternoon, golden late afternoon, sunset or night. The stops run through one day in order, and the light changes during the flights, never at a cut. The table is in `references/city-film.md`.
13. Extreme close-ups of turning clockwork are for a few seconds at the very start and end only.
14. Travel is seen but short: about 2 beats from one place to the next, at least 1.5 and at most 3, also after a special scene such as a tunnel. Never more than 2 beats without anything to recognise. Far places: climb high and cross fast, do not fly longer. True distance may give way here.
15. Each place has one visit without a break. It is finished, with its front in full view for at least 2 beats, before the camera leaves. Nothing else is cut in between, and it does not come back. If there is no room, leave out a place or show it only from the air; never shorten the sequence of the others. A full stop with its journey takes 7 to 9 beats, so 90 seconds hold about seven.

## Check before handing over
- `film_check.py verdict` says PASS for the final file, or the faults left are named: every promised place seen, every front shown, every building finished, no place twice, every building started from zero, travel neither long nor missing, the symbol gone after 4 seconds, no name missing, no flash or sudden blur.
- `film.py check` lists only planned cuts.
- Every name is right in both scripts, checked against an official source or a native speaker.
- The outline is the official one. Each monument was compared with real photos side by side. Say which parts are assumed.
- The background was looked at in full size: nothing flat, floating, wrongly sized or foreign to the place. What could not be made right was removed.
- The light at each stop fits its hour, with one sun and shadows on the right side.
- The symbol is allowed or our own, and does not look like an official seal.
- Each place name sits still on its own spot of the map and can be read before the first cut.
- Religious places are shown with respect. People are shown working with dignity.
- Claims on screen, such as a GI tag, are checked in the official register.
- The credit line from `region.json` is in the caption.
- Tell the person what they may not use: the show's music, logos, sigils and title font belong to their owners.

## Blender, only as an option
three.js is the method of this skill. Offer Blender when the person wants the most real light, metal or fur and has a graphics card. Say plainly what it costs: about 6.4 seconds per picture on an RTX 4050 laptop against about 0.8, so about 3.5 hours for 2,000 pictures, and that the map, the sphere and the flights have to be built for it; no Blender code is included. Read `references/blender.md` and make one short shot in both before deciding.

## Music
No music is included. The film is silent and timed to a steady beat. See `references/music-and-timing.md` for matching a track the person has the right to use.
