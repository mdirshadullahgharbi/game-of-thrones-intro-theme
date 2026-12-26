# What went wrong, and the fix

**Look**
- Video clips cut together, blended into a model, or standing on the map all looked foreign: a clip has its own light, lens and ground. Build everything in the scene.
- Hills as cones look wrong. Use height data. A flat disc on a summit makes a pillar: set the platform a little below the peak.
- White sparkles on walls: a zero-length direction in the shader. Give it a fallback.
- Bright, simple trees next to detailed ones look foreign. Same dark greens everywhere.
- Water seen from straight above showed square blocks. Ripples now fade out when looking down.
- Cars painted into the road surface looked right from high up, but like lamps set in the asphalt from a low camera. Never paint something that stands up in reality into the ground: build small solid models with shadows, or leave the road empty. See `accuracy.md`.
- `pow(x, 3.)` with a negative x is undefined in shader code and may come out positive: buildings then start far too tall and shrink. Write `x*x*x`, or clamp first.
- If a camera position has no sun values of its own, the light can become NaN and a whole flight goes dark. Give every position defaults.
- Bridges and flyovers crossing a close view: those on land within 2.9 units of a monument are skipped.
- Bright roof edges on every tower at night look like neon tubes. Light windows, not edges.

**Movement**
- Stairs floating before the wall was there: hide each piece until its time, and start it after its support.
- Fast dives need more in-between pictures or the blur shows separate copies. The number follows the camera speed (2 to 14).
- If the first flight leaves southwards the dive would show the map upside down. The first dive stays north-up and turns behind the first cut.
- The ending must keep the whole emblem between the black bars.
- City films have more lessons of their own at the end of `city-film.md`.

**Names on the map**
- A name that floats in the picture and is kept inside its edges slides along with the camera, and starts while the last place is still being left. It looks detached. Now each name is laid on the ground in front of its place, with the four corners of that strip worked out for every frame (`PLATE` in `film.js`), so it grows as the camera arrives.
- It shows for about 0.5 to 2 seconds, then the corner caption takes over on the first cut. If that is too short to read, slow the end of the flight. Do not start the name earlier.
- If the first dive stays north-up while the place faces another way, the strip follows the camera, or the name would lie on its side.

**Drawing**
- Each process needs about 3 GB of memory. Ten monuments alive at once in four processes fill 15 GB, so monuments are built just before arrival and dropped after leaving, and the final pull-out uses half the processes. If one is killed, start `draw` again with fewer `--workers`; finished frames are kept.
- 2,525 frames at 1920 x 1080 took about 2 hours 45 minutes on 4 processor cores without a graphics card.
- Changes to names and captions need no new drawing, only `finish`.
- Random numbers must start again for every scene. Otherwise each drawing process gets a different pile of goods, and they jump where two processes meet.
- A strange patch in the picture: paint one material pure blue in a copy of the code and draw one frame, to find which object it is.
- `film.py check` lists every sudden change of picture. Anything that is not a planned cut is a jump to fix.

**Process**
- A finished film was sent out with a missing front, a half-built porch, one monument shown twice and a promised park that never appeared. Everything had been "checked", but never the film itself from the first to the last frame. Now `film-check.md` is done on a small preview and again on the final file.
- The next version of the same film was sent back too: with travel cut to under a second it jumped to the next place, and to finish in time the buildings had started before the camera was there. Correcting one fault to the extreme makes the opposite one. Save time by leaving out a place, never by cutting the sequence of a stop.
- Show one place before drawing everything. Send a sheet of test pictures when the long drawing starts: late wishes then cost little.
- Write names in both scripts early and have them checked.
