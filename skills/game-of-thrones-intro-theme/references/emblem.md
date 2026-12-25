# The symbol in the opening and at the end

Every place gets its own symbol in the sphere at the start and above the name at the end. The compass is only a stand-in.

## Choose it
1. Look up the official emblem of the city, state or country, on a government page if there is one, and what it shows.
2. Look up the law on using it. Search for the place with "emblem act", "flag and emblem law" or "coat of arms use".
3. Free to use, clearly and in writing: use it, unchanged, and note the source.
4. Restricted, or not clear: do not use it, and do not copy it closely. Imitations can be covered too. Take the animal, plant or object the place is known for and make an original sculpture, without shield, crown, flag, motto, or the emblem's own arrangement.
5. Tell the person which way was taken and why. This is a careful reading, not legal advice.

| Place | What was found (December 2026) | Symbol to build |
|---|---|---|
| India, all states | The [1950 Act](https://www.indiacode.nic.in/handle/123456789/1896) bars the emblem or seal of the national or any state government, and close imitations, in trade, business or profession. The [2005 Act](https://www.indiacode.nic.in/handle/123456789/2038) protects the national lion emblem, with prison as a possible penalty | an original one, see below |
| Delhi | the four lions of Ashoka are the national emblem | the face of a single lion, front view; never lions back to back, no wheel, no base with animals |
| Bihar | the [state emblem](https://en.wikipedia.org/wiki/Emblem_of_Bihar) is the Bodhi tree with prayer beads on a brick. The tree is a peepal, not a banyan: heart-shaped leaves with a long tip | peepal leaves or a peepal tree alone |
| Dubai | [Law 1 of 2025](https://dlp.dubai.gov.ae/Legislation%20Reference/2025/Law%20No.%20(1)%20of%202025%20Regulating%20the%20Use%20of%20the%20Emblems%20of%20Dubai.html) requires permission and sets fines, for misuse up to AED 500,000 | an original falcon, without shield, flag or banner |

The `bihar` example has a tree with beads and a brick base, close to the state emblem. It is kept because it belongs to that film. Do not take it for a new one.

## Build it
Put `"emblem": "emblem.js"` in `region.json` and write `engine/regions/<name>/emblem.js`. It returns a three.js group that stands on y = 0, is about 2.4 high, and faces the camera (+z):
```js
import * as THREE from 'three';
// one peepal leaf: heart-shaped, long tip, stalk, veins. A real symbol deserves more parts and more depth
export default ({gold, green}) => {
  const g = new THREE.Group(), add = (geo, m) => g.add(new THREE.Mesh(geo, m));
  const leaf = k => { const s = new THREE.Shape(); s.moveTo(0, .5);
    for (const q of [1, -1]) {
      if (q > 0) { s.bezierCurveTo(.2*k, .3, .85*k, .3, .85*k, .95); s.bezierCurveTo(.85*k, 1.4, .2*k, 1.5, .05*k, 2); s.lineTo(0, 2.4); }
      else { s.lineTo(-.05*k, 2); s.bezierCurveTo(-.2*k, 1.5, -.85*k, 1.4, -.85*k, .95); s.bezierCurveTo(-.85*k, .3, -.2*k, .3, 0, .5); }
    } return s; };
  const ex = (s, d, b) => new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, curveSegments: 24});
  add(ex(leaf(1), .05, .04), gold);                                        // gold rim
  add(ex(leaf(.92), .06, .02).scale(1, .94, 1).translate(0, .06, .06), green);
  const rod = (x0, y0, x1, y1, r) => { const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x0, y0, .15), new THREE.Vector3((x0+x1)/2, (y0+y1)/2 - .05, .16), new THREE.Vector3(x1, y1, .14)); add(new THREE.TubeGeometry(c, 12, r, 8), gold); };
  rod(0, 0, 0, .55, .035); rod(0, .5, 0, 2.15, .025);                      // stalk and middle vein
  for (const q of [1, -1]) for (let i = 0; i < 6; i++) rod(0, .6 + i*.17, q*[.6, .7, .66, .5, .34, .2][i], .8 + i*.2, .012);
  return g;
};
```
It is given `gold`, `green`, `brass`, `bead`, `brick` (materials), `gear` and `word` (helpers from `film.js`). Add `"bands": "leaves"` or leave it out for plain leaves on the bands.

Shape it from photos of the real animal or plant, like a monument.

### An animal's face
A face is judged at once, so it must look like the real animal, not like a toy.
- Pick the animal of the place and its local form: for Kolkata the tiger of the Sundarbans, for Delhi an Asiatic lion. Use photos of that population for coat and stripes.
- Measure on two or three straight front photos before shaping: distance between the inner eye corners, width of the nose, eye line to nose, width of the muzzle, all as shares of the head's width. On our tiger photos the eyes stand about 1.5 nose widths apart. Eyes too close together was the first mistake that viewers saw.
- Eyes small, deep under the brow, with a dark rim and one highlight. Nose leather with nostrils. Muzzle in two pads, not a ball.
- Fur follows real directions: back from the nose, outwards on the cheeks. Relief is enough in three.js (`city-engine/delhi/lion.py` sculpts one); hair needs Blender (`blender.md`).
- Compare with a photo at the same angle, side by side, before it goes into the sphere.
- One natural head, front view. No lions back to back, no crown, wheel or shield.

### Check
Check it in the opening and at the end: `python film.py beat <name> 2 4 <title beat + 4> --width 1024`. It must be recognised at once, and lie completely between the black bars.
