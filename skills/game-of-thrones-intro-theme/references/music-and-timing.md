# Music and timing

No music or recording is part of this skill.

## The beat
Time in seconds = `first_beat` + `beat_seconds` x beat number. The defaults, 0.415 and 1.0615, were measured on the *Game of Thrones* "Main Title" by Ramin Djawadi (1:46 album version): a low drum every 1.0615 s, last hit at 93.8 s (beat 88), then it rings out. Only these timings are used here. For other music, measure its beat and set `first_beat` and `beat_seconds` in the film's entry in `region.json`:
```python
import librosa, numpy as np
y, sr = librosa.load('music.wav', sr=22050, mono=True)
low = librosa.onset.onset_strength(y=y, sr=sr, fmax=200)
hits = librosa.onset.onset_detect(onset_envelope=low, sr=sr, units='time')
ac = librosa.autocorrelate(low); lag = np.arange(len(ac)) * 512 / sr; ok = (lag > .6) & (lag < 1.6)
print('beat', lag[ok][ac[ok].argmax()], 's; first hits', hits[:6])
```

## A film
```
"full": {"route": ["a", "b"], "badge_beats": 4, "build": [0, 2.6], "arrive": [9, 17], "stay": [5, 5], "title_beat": 27, "frames": 960}
```
- `badge_beats`: how long the sphere with the symbol lasts. **Use 4: the symbol has left the picture after about 4 seconds.** Then the whole map until beat 6, the glass at 6 and 7, the dive, and the first `arrive` is 9. Left out, it is 8 and everything comes 4 beats later (first `arrive` 13), as in the films `bihar` and `famous-bihar`; that opening felt too long to a viewer later.
- `build`: `[beats before the arrival at which the first part rises, beats until the last part]`. **Use `[0, 2.6]`: the camera comes down on the empty spot with its name, then the building starts from zero.** Left out, it is `[1.6, 5.3]`, and walls already stand when the camera lands.
- `arrive`: whole beats. `stay`: beats before pulling away. At least 5, so that the whole sequence fits: empty spot, building from zero, finished front, zoom out (`film-check.md`).
- If the beats do not suffice, take out a place or show it only from the air. Do not shorten the others.
- Between leaving and the next arrival: about 2 beats, from 1.5 to 3, also for far places. Less looks like a sudden jump, more is boring. Fly higher and faster instead of longer. The `bihar` film still has flights of 4 to 5 beats; viewers of a later film found that too long. Never more than 2 beats without anything to recognise.
- The camera needs about 5 beats to pull out to the whole map: `title_beat` = last `arrive` + `stay` + 5.
- `fade`: `[beats after the title, length]` of the fade to black. `end_line`: one line under the title, `{"local": "...", "text": "...", "beat": 3.3}`.
- To start the film later in a track, change `first_beat`. `famous-bihar` uses -0.1545, because its song starts 8 seconds in.
- `frames` = 24 x length in seconds. Leave at least 10 beats after `title_beat`.

## Lengths that worked
| Length | Places | Why |
|---|---|---|
| 105 s | 10 | the whole track |
| 90 s | up to 10, better 5 to 7 | Instagram's music picker allowed 90 s in our test, December 2026 |
| 57 s | 4 | YouTube blocks a Short over one minute if it gets a copyright claim ([YouTube Help](https://support.google.com/youtube/answer/15424877)) |

## Posting
- The show's theme is copyrighted. On Instagram, post the silent film and add the track from Instagram's own music library if your account has it. On YouTube use music you have the rights to. A private copy with sound: `film.py finish <name> --audio yourfile.mp3`.
- `sideways.mp4` fills a phone. Ask viewers to turn their phone.
- Put the map credit in the caption, and say it is fan-made.
