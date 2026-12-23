# People at work, food and crafts

For a film about what a place makes, not what it built. `regions/famous-bihar/` is a complete example.

## How a living scene is made
A place in `places.js` may also return `live: U => ({g, upd(beats)})`: `g` is a three.js group with the people and goods, and `upd` is called for every frame with the beats since the camera arrived.

| File | Holds |
|---|---|
| `scenes.js` | the seven scenes, in metres, facing the camera: parts that rise one after the other, and a loop for the hands |
| `crafts.js` | what stands around them: shops, huts, orchard, pond, walls, built from small pieces like the monuments |
| `people.js` | sculpted people: sit, stand, in water; sari, kurta, turban; arms that reach a target |
| `fin.js` | surfaces: skin, cloth, wood, clay, leaf, each with wear and grain |
| `art.js` | painted boards, signs and woven textures |

## Order of work
1. Look first: real photos of each product, the tool, the posture, the container.
2. Check facts. Show a mark such as a GI tag only if status, certificate number and dates agree in the official register. An accepted application is not a grant.
3. Sculpt the people once, finish all surfaces with one helper, then the scenes, then the surroundings.
4. Test pictures of every place in every view, a few at full size, then the whole film.

## Products
- Shape decides, not color. Layered sweets are thin wavy sheets standing in tiers; solid blocks looked like bark. Fruit is never a plain ball: give it a shoulder, a stalk, small bumps.
- Keep the fruits of a bunch apart, or they melt into one double fruit.
- Goods also fill the surroundings, in crates and baskets. Otherwise the place looks empty in the wide view.
- Two products in one place: give each one close view of two beats, change the caption on the cut (`captions`), and show both in the wide view.

## People
- The arm follows the tool, not the other way round. Hands stay below the chin, so faces are never hidden.
- Half-closed lids looking at the work, soft flat brows. Wide eyes look startled.
- No separate ball for the neck: paint the neckline on the garment.
- If somebody blocks a close view, turn the camera, not the person.
- Skin turns nearly black in warm light. Start from a lighter base color.

## Water
Real mirror images gave a sandy brown patch in low sun. For people standing in water use `pond`: its color is set directly by the viewing angle.
