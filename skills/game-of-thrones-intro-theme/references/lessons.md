# What went wrong, and the fix

**Look**
- Video clips cut together, blended into a model, or standing on the map all looked foreign: a clip has its own light, lens and ground. Build everything in the scene.
- Hills as cones look wrong. Use height data. A flat disc on a summit makes a pillar: set the platform a little below the peak.
- White sparkles on walls: a zero-length direction in the shader. Give it a fallback.
- Bright, simple trees next to detailed ones look foreign. Same dark greens everywhere.
- Water seen from straight above showed square blocks. Ripples now fade out when looking down.
- Bridges and flyovers crossing a close view: those on land within 2.9 units of a monument are skipped.

**Movement**
- Stairs floating before the wall was there: hide each piece until its time, and start it after its support.
- Fast dives need more in-between pictures or the blur shows separate copies. The number follows the camera speed (2 to 14).
- If the first flight leaves southwards the dive would show the map upside down. The first dive stays north-up and turns behind the first cut.
- The ending must keep the whole emblem between the black bars.

**Drawing**
- Each process needs about 3 GB of memory. Ten monuments alive at once in four processes fill 15 GB, so monuments are built just before arrival and dropped after leaving, and the final pull-out uses half the processes. If one is killed, start `draw` again with fewer `--workers`; finished frames are kept.
- 2,525 frames at 1920 x 1080 took about 2 hours 45 minutes on 4 processor cores without a graphics card.
- Changes to names and captions need no new drawing, only `finish`.
- `film.py check` lists every sudden change of picture. Anything that is not a planned cut is a jump to fix.

**Process**
- Show one place before drawing everything.
- Write names in both scripts early and have them checked.
