# Check every monument, then every frame

A film can pass every technical check and still be wrong: a monument without its front, a building left half finished, a promised place that never appears. One film went out with all of these although it had been "checked", because only single pictures and the code had been looked at. So check in this order:

1. **Plan**, before drawing: part A for every place.
2. **Small preview of the whole film**, before the long drawing: parts A and B. Changing the camera costs nothing yet.
3. **Finished film**, before the person sees it: part B again on the final file, and on every other version (short, sideways). A short film can lose a finish or a name in the cut.

If a fault is found and fixed, check the whole film again. A fix moves the timing of what follows.

## A. Checklist for each monument
Copy this table for every place and fill in the last column. "Yes" needs a frame number or a photo, not a memory.

| Nr | Question | Fault if not | Proof |
|---|---|---|---|
| **Place** | | | |
| 1 | Is it on the agreed list, and does every place on the list have its own view? Places shown only in passing count too | promised place missing | |
| 2 | Does it have one visit without a break? No other place is cut in between, and it never comes back later | shown twice | |
| 3 | Is there room: at least 4 beats in all? If not, leave out a place instead of squeezing two | rushed | |
| **Shape** | | | |
| 4 | Compared with at least three real photos: outline, count of domes, towers, arches and storeys, colour | wrong building | |
| 5 | All parts there: roof, tower tops, both ends, the back if the camera sees it. No bare roof, no box | unfinished model | |
| 6 | Standing where it stands in reality and turned the right way; its real neighbours beside it | wrong place | |
| **Building up** | | | |
| 7 | Grows from the ground up, nothing floats, no hole seen through a wall | broken build | |
| 8 | Last piece in place at least 2 beats before the camera leaves, and never during a cut to something else | left unfinished | |
| 9 | Not visible as finished before it starts to rise | appears early | |
| **Camera** | | | |
| 10 | The front, the side people know from photos, is seen finished for at least 2 beats | front never shown | |
| 11 | In that view it fills one third to four fifths of the picture height, is whole, and nothing stands before it: no house, tree, caption or black bar. Look at the lower corners and the foot of the building too, not only at its middle | hidden or cut off | |
| 12 | A close or inside view comes in addition to the front, never in place of it | only a courtyard or roof | |
| **Around it** | | | |
| 13 | Light fits the hour; front not in black shadow; no jump of light or shadow at a cut | wrong or dark | |
| 14 | Ground, houses, water, trees and vehicles as in `accuracy.md`; no empty plain, no strange patch in the sky | foreign element | |
| 15 | Name correct in both scripts, lies at this place, starts on arrival, ends before the next place. As many names as places: count them | name missing or over the wrong place | |

Two places close together, such as a monument and the church beside it: finish the first with its front, then go to the second. Or show the second in passing on the way out. Never build one, cut to the other, and come back for the finish.

## B. The whole film, frame by frame
Needs `pip install opencv-python-headless numpy`. Works on any film file, also from Blender or an editor.
```
python film-check/film_check.py sheets film.mp4 --out check
```
It measures **every** frame: sudden changes, light or colour that turns over within a quarter of a second, a picture that stands still, black. Then it writes sheets with one picture for every 4 frames (`--every 1` for all of them), and closer sheets for every cut (`cuts_*.jpg`) and every fast change of light (`fast_*.jpg`). Sheets alone are not enough: in one film a grey flash of a quarter of a second at the change from night to map was overlooked on them, and the measurement found it at once.

1. **Look at every sheet**, not at a selection. Write down view by view what is seen, in `views.json`. Do not copy the times from the plan: the plan is what has to be checked.
2. For each view ask: which place is this? Would somebody who lives there name it from this picture? Is it finished? Is this the front?
3. Open the frames around each cut and one finished frame of every place in full size, and go through part A.
4. Run the comparison:
```
python film-check/film_check.py verdict check/views.json --out check
```
It ends with PASS or a list of faults with times. Fix, draw a new preview, start again. Hand over only after a PASS, or say which fault is left and why.

The program cannot see whether a front is a front or a dome is missing. It counts what you wrote down. An honest "no" is the point of it.

### views.json
```
{"beat_seconds": 1.0615,
 "promised": ["Red Fort", "Jama Masjid"],
 "passing":  ["Hanuman statue"],
 "views": [
  {"from": 0,     "to": 6.7,   "kind": "opening"},
  {"from": 6.7,   "to": 12.9,  "kind": "map"},
  {"from": 12.9,  "to": 16.4,  "kind": "place", "place": "Red Fort", "front": true, "complete": false, "caption": "Red Fort", "ground_name": true},
  {"from": 16.4,  "to": 20.7,  "kind": "place", "place": "Red Fort", "front": true, "complete": true},
  {"from": 20.7,  "to": 21.3,  "kind": "flight"},
  {"from": 21.3,  "to": 29.2,  "kind": "place", "place": "Jama Masjid", "front": true, "complete": true, "caption": "Jama Masjid", "ground_name": true},
  {"from": 29.2,  "to": 31.0,  "kind": "flight", "sees": "Hanuman statue"},
  {"from": 31.0,  "to": 34.0,  "kind": "title"}]}
```
- One line for each view, without gaps, from the first to the last frame. A new line when the building becomes complete, and at every cut.
- `promised`: every place agreed with the person, in their words. `passing`: places agreed as a short look on the way; write them as lines of kind `place`, or name them in `sees` of a flight.
- `front`: true only if the known side is seen. `complete`: true only if no part is still missing.
- A flight starts when the last place is smaller than about a third of the picture height, and ends when the next one or its name appears. `sees`: what can be recognised on the way; leave it out for roofs, fields, water or blur.
- `caption`: the name read on the screen. `ground_name`: true where the name lies on the map. If one place has such a name, every place needs it.
- `fast`: the reason, in words, if the light or colour turns over fast and that is right, such as a dive into a tunnel. Without a reason it is listed as a flash.
- `faults`: anything else that is wrong in this view, in words. It is listed as a fault.

### Limits
| Limit | Value | Where it comes from |
|---|---|---|
| one flight | 3 beats | the film that was sent back had flights of 3.9 and 3.5 beats; its viewer found them too long |
| part of a flight with nothing to recognise | 2 beats | 3.2 and 3.0 there; at most 1.9 in two approved films |
| travel, share of the journey | 20 % | 24 % there; 21 % and 13 % in the approved films |
| finished front | 2 beats | 0 to 0.2 for the two worst places there; 2 or more for 14 of 15 places in the approved films |
| one place | 4 beats | 4.3 or more in the approved films |
| a place in passing | 1.5 beats | 1.6 for the statue in the approved Delhi film |

Our own measurements by eye on three films, December 2026: a guide, not a law. One approved flight of 4.9 beats works because a metro and a statue pass by, yet it is over today's limit. Change values under `"limits"` in `views.json`, and say so.

## C. What goes wrong, and the repair
| Seen | Usual cause | Repair |
|---|---|---|
| Long travel over roofs or water | flight time follows the real distance; no high point on the way | about 2 beats for every flight, 3 at most, whatever the distance. Climb high at once so that the river or coast shows the way, cross fast up there, drop onto the next place. Distance on the map may give way; the places may not. Or reorder the places |
| Front never shown | the front was only modelled roughly, so the cameras stood in the courtyard | model the known side first and set its view first, then add others. A monument without a finished front does not go in |
| Place comes back later | a neighbour was cut in while the first was still rising | finish, then move on |
| Left unfinished | the rise is timed to the whole visit, although the last view shows something else | end the rise 2 beats before the last view of this building ends |
| Two half places in one visit | time for one was shared by two | drop one, or make one a passing view |
| Grey flash, white river | the light changes from night to day in a few frames, while haze or a mirrored sun is still switched on | give the change at least 0.7 s, take haze and mirrors down first, look at `fast_*.jpg` |
| Houses before the monument | only the line to its middle was tested | test the lines to its foot and lower corners in every close view |
| Name missing at one place | left out of the table of names | count names against places |
| Promised place missing | the plan changed, the list did not | read the agreed list aloud against the sheets |
| Short film with holes | cut from the long film without a second check | run part B on the short file too |
