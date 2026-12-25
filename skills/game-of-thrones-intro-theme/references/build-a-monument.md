# Build a monument

Monuments are JavaScript functions made of many small pieces. Each piece has its own arrival time, so the building assembles itself. Examples: `engine/regions/bihar/places.js` (eight) and `golghar`, `nalanda` in `engine/sets.js`.

## Where it goes
Add `"sets": "places.js"` to `region.json` and write `engine/regions/<name>/places.js`:
```js
import * as THREE from 'three';
export default ({R,V,T,bx,lat,quads,tb,tree,bush,hedge,lamp,diya,house,arch}) => {
  const oldgoa = (B, L, ctx) => {
    // a wall that rises from below, starting at 0.2 of the build
    B.add('brick', bx(.8, .4, .5), {m: T(0, 0, 0), t: .2, du: .12, d: [0, -.5, 0], c: [.8, .6, .5]});
    lamp(B, L, .6, .5, .3);
    return {cogs: [[.75, 1.1, .1], [-.75, 1.1, .12]]};   // small brass wheels in the grass: x, z, radius
  };
  return {oldgoa};                                       // keys match the places, or their "set"
};
```
- Space: the monument stands on a disc of radius 0.92, the garden reaches 1.6. Most monuments are 0.5 to 1.2 high.
- `B.add(material, geometry, options)`: `m` position matrix, `t` start (0 to 1), `du` length, `d` where it comes from, `c` color multiplier, `s: 1` to grow from the point `d` instead of sliding.
- Materials: `brick`, `brickS`, `brickF` (three brick sizes), `wall` (round plastered wall with brick showing), `trim` (pale plaster), `stone`, `pave`, `plain`, `leaf`, `brass`, `glow`. The full list is in `mats` in `sets.js`.
- Helpers: `T(x,y,z,turn)` matrix, `bx` box standing on the ground, `lat` round shape from a profile, `quads` raw faces, `tb` box with a narrower top, `arch`, `lamp` and `diya` (they light what is near; 20 per place at most).
- Return `y: (x,z)=>height` for a building on a hill, `lawn: (x,z)=>true/false` for where grass may grow, `lake: [w, d, y]` for water.

## How to make it look real
The full check, also for what stands around it, is in `accuracy.md`.
1. Look at three or more real photos and read the proportions off them. Write down what is assumed.
2. Use many small pieces. Round building: rings that rise out of each other like a telescope. Ruin: hundreds of short brick columns with ragged tops. Stairs: one step at a time.
3. Start a piece after whatever holds it up. Slide it far enough down (`d`) that it is hidden before its time.
4. Finish matters more than extra shapes: uneven color, stains, broken edges, lamps on the walls, a garden and paths.
5. Check it with `python film.py beat <name> 13.5 15 17 --width 1024`, using that place's own beats, and compare with the photos side by side.
