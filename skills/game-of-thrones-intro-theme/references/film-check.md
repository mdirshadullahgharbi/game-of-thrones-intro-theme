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
| 2 | Is the journey to it seen? Zoom out of the last place, travel, come down: at least 1.5 beats, also after a special scene such as a tunnel | sudden arrival | |
| 3 | Does it have one visit without a break? No other place is cut in between, and it never comes back later | shown twice | |
| 4 | Is there room for the whole sequence below: at least 5 beats? If not, leave out a place or turn it into one view from the air. Never shorten the sequence of the others | rushed | |
| 5 | A large site, such as a park, a fort or a lake: is it seen whole from the air for at least 2 beats? | only a corner of it shown | |
| **Shape** | | | |
| 6 | Compared with at least three real photos: outline, count of domes, towers, arches and storeys, colour | wrong building | |
| 7 | All parts there: roof, tower tops, both ends, the back if the camera sees it. No bare roof, no box | unfinished model | |
| 8 | Standing where it stands in reality and turned the right way; its real neighbours beside it | wrong place | |
| **Building up** | | | |
| 9 | On arrival the spot is empty and the name lies there, for at least half a beat. No wall, floor plate or half tower stands yet | already partly built | |
| 10 | Starts from zero, only after that. Grows from the ground up, nothing floats, no hole seen through a wall | broken build | |
| 11 | Last piece in place at least 2 beats before the camera leaves, and never during a cut to something else | left unfinished | |
| 12 | Not visible, finished or in part, from an earlier place, during the flight or on the whole map | appears early | |
| **Camera** | | | |
| 13 | The front, the side people know from photos, is seen finished for at least 2 beats | front never shown | |
| 14 | In that view it fills one third to four fifths of the picture height, is whole, and nothing stands before it: no house, tree, caption or black bar. Look at the lower corners and the foot of the building too, not only at its middle | hidden or cut off | |
| 15 | A close or inside view comes in addition to the front, never in place of it | only a courtyard or roof | |
| **Around it** | | | |
| 16 | Light fits the hour; front not in black shadow; no jump of light or shadow at a cut | wrong or dark | |
| 17 | Ground, houses, water, trees and vehicles as in `accuracy.md`; no empty plain, no strange patch in the sky | foreign element | |
| 18 | Name correct in both scripts, lies at this place, starts on arrival, ends before the next place. As many names as places: count them | name missing or over the wrong place | |

### The sequence of every stop
| Step | Beats | What is seen |
|---|---|---|
| Travel | about 2, from 1.5 to 3 | the last place gets small, the land passes, the camera comes down |
| Arrive | 0.5 to 1 | the empty spot, with the name on the ground |
| Build | 2 to 3 | from zero to the last piece |
| Front | 2 or more | the finished building, whole, from its known side |
| Zoom out | 0.5 to 1 | the finished building gets smaller, then the journey goes on |

A stop with its journey costs 7 to 9 beats. In 90 seconds, after a badge of 4 beats, the map and the end title, about 60 beats are left: **seven full stops, eight if all are short.** More places than that: show some only from the air, in passing.

What cannot start from zero, such as a tunnel, a hill or a road that has to be there, gets a reason in `starts_built`. That is an exception to be shown to the person, not a way out.

Two places close together, such as a monument and the church beside it: finish the first with its front, then go to the second. Or show the second in passing on the way out. Never build one, cut to the other, and come back for the finish.

## B. The whole film, frame by frame
Needs `pip install opencv-python-headless numpy`. Works on any film file, also from Blender or an editor.
```
python film-check/film_check.py sheets film.mp4 --out check
```
It measures **every** frame: sudden changes, light or colour that turns over within a quarter of a second, sharpness that jumps from one picture to the next, a picture that stands still, black. Then it writes sheets with one picture for every 4 frames (`--every 1` for all of them), and closer sheets for every cut (`cuts_*.jpg`) and every fast change of light (`fast_*.jpg`) and every sudden blur (`lens_*.jpg`). Sheets alone are not enough: in one film a grey flash of a quarter of a second at the change from night to map was overlooked on them, and the measurement found it at once.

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
  {"from": 0,     "to": 4.0,   "kind": "badge"},
  {"from": 4.0,   "to": 12.0,  "kind": "map"},
  {"from": 12.0,  "to": 12.9,  "kind": "place", "place": "Red Fort", "front": false, "complete": false, "empty": true},
  {"from": 12.9,  "to": 16.4,  "kind": "place", "place": "Red Fort", "front": true, "complete": false, "caption": "Red Fort", "ground_name": true},
  {"from": 16.4,  "to": 20.7,  "kind": "place", "place": "Red Fort", "front": true, "complete": true},
  {"from": 20.7,  "to": 22.8,  "kind": "flight"},
  {"from": 22.8,  "to": 23.5,  "kind": "place", "place": "Jama Masjid", "front": false, "complete": false, "empty": true},
  {"from": 23.5,  "to": 29.2,  "kind": "place", "place": "Jama Masjid", "front": true, "complete": true, "caption": "Jama Masjid", "ground_name": true},
  {"from": 29.2,  "to": 31.0,  "kind": "flight", "sees": "Hanuman statue"},
  {"from": 31.0,  "to": 34.0,  "kind": "title"}]}
```
- One line for each view, without gaps, from the first to the last frame. A new line when the building becomes complete, and at every cut.
- `promised`: every place agreed with the person, in their words. `passing`: places agreed as a short look on the way; write them as lines of kind `place`, or name them in `sees` of a flight.
- `front`: true only if the known side is seen. `complete`: true only if no part is still missing.
- `badge`: the time the symbol is in the picture at the start, until it has left. `opening`: anything else before the map.
- `empty`: true while only the bare spot is seen, without any part of the building. Look at the first frames after the flight one by one.
- `aerial`: true for a view of the whole site from the air. Name such sites under `"large": ["..."]`.
- `starts_built`: the reason, if a place cannot start from zero.
- A flight starts when the last place is smaller than about a third of the picture height, and ends when the next one or its name appears. `sees`: what can be recognised on the way; leave it out for roofs, fields, water or blur.
- `caption`: the name read on the screen. `ground_name`: true where the name lies on the map. If one place has such a name, every place needs it.
- `fast`: the reason, in words, if the light or colour turns over fast and that is right, such as a dive into a tunnel. Without a reason it is listed as a flash.
- `faults`: anything else that is wrong in this view, in words. It is listed as a fault.

### Limits
| Limit | Value | Where it comes from |
|---|---|---|
| symbol at the start | 4 seconds | 6.6 seconds in a film that was sent back; the viewer asked for 3 to 4 |
| one flight, at least | 1.5 beats | 0.7 beats felt like a sudden jump to the next place |
| empty spot before the building | 0.5 beats | our choice: 13 pictures, enough to read a name |
| large site from the air | 2 beats | our choice, the same as a finished front |
| one flight | 3 beats | the film that was sent back had flights of 3.9 and 3.5 beats; its viewer found them too long |
| part of a flight with nothing to recognise | 2 beats | 3.2 and 3.0 there; at most 1.9 in two approved films |
| travel, share of the journey | 25 % | 2 beats of travel for each stop of 6 beats. A film with 24 % was sent back all the same, for two single flights that were too long |
| finished front | 2 beats | 0 to 0.2 for the two worst places there; 2 or more for 14 of 15 places in the approved films |
| one place | 5 beats | the sum of the sequence above |
| a place in passing | 1.5 beats | 1.6 for the statue in the approved Delhi film |

Our own measurements by eye on four films, December 2026: a guide, not a law. The films `bihar`, `delhi` and `dubai` are older than some of these rules: their symbol stays about 7 seconds and a few flights are longer or shorter. They were approved as they are. New films follow the table. Change values under `"limits"` in `views.json`, and say so.

## C. What goes wrong, and the repair
| Seen | Usual cause | Repair |
|---|---|---|
| Long travel over roofs or water | flight time follows the real distance; no high point on the way | about 2 beats for every flight, 3 at most, whatever the distance. Climb high at once so that the river or coast shows the way, cross fast up there, drop onto the next place. Distance on the map may give way; the places may not. Or reorder the places |
| Sudden arrival | flights were cut to the bone to save time, or a special scene ends with a cut | zoom out first, then about 2 beats of travel; save the time by dropping a stop |
| Walls already stand on arrival | the rise is timed to start before the camera is there | start it half a beat after the spot is in view, `build` in `music-and-timing.md` |
| Front never shown | the front was only modelled roughly, so the cameras stood in the courtyard | model the known side first and set its view first, then add others. A monument without a finished front does not go in |
| Place comes back later | a neighbour was cut in while the first was still rising | finish, then move on |
| Left unfinished | the rise is timed to the whole visit, although the last view shows something else | end the rise 2 beats before the last view of this building ends |
| Two half places in one visit | time for one was shared by two | drop one, or make one a passing view |
| Grey flash, white river | the light changes from night to day in a few frames, while haze or a mirrored sun is still switched on | give the change at least 0.7 s, take haze and mirrors down first, look at `fast_*.jpg` |
| Background turns soft or sharp in a single picture | the place has its own lens setting and the flight after it has another; the switch is hard | blend the lens opening over about half a second when the camera leaves or arrives |
| Houses before the monument | only the line to its middle was tested | test the lines to its foot and lower corners in every close view |
| Name missing at one place | left out of the table of names | count names against places |
| Promised place missing | the plan changed, the list did not | read the agreed list aloud against the sheets |
| Short film with holes | cut from the long film without a second check | run part B on the short file too |
