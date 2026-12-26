# Blender as an option

The films of this skill are drawn with three.js. Blender (free, with a graphics card) gives more real light, metal, fur and mist. It is an option, not a finished second engine.

**State in December 2026:** single shots were built and compared first: one bridge in the morning, a tiger's face, a clockwork still. Since then a complete film of 90 seconds, with map, sphere and flights, has been drawn in Blender on the laptop below. It is still being revised, so no Blender code is included here. Expect to build map, sphere and flights yourself.

## Measured, December 2026
Laptop with RTX 4050 (6 GB), Blender 5.3.0, Cycles with OptiX, Open Image Denoise.

| Picture | Blender | three.js |
|---|---|---|
| Bridge shot, 1920 x 1080, 48 samples, real motion blur, 193 pictures | 6.4 s on average, 5 to 12 s | about 0.8 s |
| 2,000 pictures like it (calculated) | about 3.5 hours, more in a dense city | about 27 minutes |
| Clockwork still, 1080 x 1920, 192 samples | 22 s | |
| Tiger's face, about 600,000 hairs, 1920 x 1080, 64 samples | 21 to 24 s | |

Sky and light were set separately for the two, so the difference in looks is not only the renderer. On one picture, 96 samples looked the same as 48.

## When to use it
- **Yes:** the person wants the most real look, has a graphics card, and accepts a night of drawing. Fur, brushed metal, mist and water gain most.
- **No:** no graphics card, many versions expected, or the film is due today.
- Always make the same short shot in both first, let the person choose, and give the time for the whole film.
- Do not mix both in one film, except in the opening and ending: a change of light and lens inside the journey looks foreign.

## Lessons
- Draw a small moving preview of the whole film and get a yes before the long drawing. One full drawing takes half a day with corrections, and two were sent back.
- A change of light, haze or lens between two scenes must be blended over at least half a second. Switched in one picture it shows as a flash or a sudden blur; `film_check.py` finds both.
- Give the computer a rest between long drawings, and tell the person before a long drawing starts on their machine.
- Keep the number of copies constant and shrink parts that have not started. If copies appear between two pictures, motion blur draws ghosts.
- Flat brass is dull until a soft rectangular light stands opposite the camera.
- Make the hour of the day one setting that changes sun, sky, mist and lamps together (`city-film.md` has the table).
- Draw into numbered pictures and let the script skip those that exist, so it can be stopped.

## Clockwork close-ups
Extreme close-ups of turning gears and springs, as in a watch film. Use them for a few seconds only, at the very start and the very end; the journey stays on the map. The recipe is the "Clockwork Macro" style of [krisuuu2/code-animation-skill](https://github.com/krisuuu2/code-animation-skill) (MIT). Its author reports about 45 s for one 1080 x 1920 picture on a GTX 1660 Ti, about 34 hours for 90 seconds at 30 pictures a second: another reason to keep them short.
