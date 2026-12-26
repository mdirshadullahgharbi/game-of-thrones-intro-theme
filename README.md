# Game of Thrones intro theme

**A Claude skill that turns any state or city into a clockwork-map intro film.** Real rivers and hills, a flight from place to place, and famous monuments that build themselves piece by piece on turning gears.

![Preview: the sphere, the map of Bihar, three monuments and the title](docs/preview.gif)

> **Unofficial fan project.** Not made, approved or supported by HBO, Warner Bros. Discovery, George R. R. Martin or anyone connected with *Game of Thrones*. The name only describes the style. This repository contains no music, footage, logo, font or artwork from the show.

## What you get
- **Everything is drawn in code** (three.js), so there are no video credits to buy and no watermark.
- **Real maps.** Rivers, bridges, forests, towns and heights come from open data, for any region you name.
- **Two complete examples** from Bihar, India: ten monuments (105 seconds), and seven famous foods and crafts with people at work (89 seconds). Each has a version under a minute.
- **Its own symbol for every place** in the opening, with a guide to what the law allows.
- **An accuracy check** for monuments and background: real photos and measurements, and what cannot look real is left out.
- **A frame-by-frame film check:** a checklist for every monument, and a program that measures each frame and lists sudden arrivals and long travel, buildings that already stand when the camera comes, missing fronts, unfinished buildings, places shown twice, missing names and flashes of light. It works on any film file.
- **A starter for a new region:** Goa, with stand-in towers where your monuments will go.
- **The camera rules** of the original titles, measured shot by shot, and a list of mistakes already made so you do not have to.

![Six frames from the Bihar film](docs/bihar-film.jpg)

## New: films of one real city
The second engine builds a whole city at true scale, with every mapped building and street in its real place. Two complete films of seven stops come with it, each 89.5 seconds:
- **Delhi:** Red Fort, Jama Masjid, Qutub Minar, Lotus Temple, Humayun's Tomb, Akshardham, India Gate, with metro trains, buses and autos as solid models.
- **Dubai:** Burj Al Arab, Palm Jumeirah, Museum of the Future, Dubai Frame, Jumeirah Mosque, Dubai Mall, Burj Khalifa at dusk.

The light follows one day, from morning to night. A new city needs its landmarks modelled in code: [how it works](skills/game-of-thrones-intro-theme/references/city-film.md). There is also a [guide to Blender](skills/game-of-thrones-intro-theme/references/blender.md) as an option, with measured times.

## Install
**Claude Code**
```
claude plugin marketplace add mdirshadullahgharbi/game-of-thrones-intro-theme
claude plugin install game-of-thrones-intro-theme@irshad-film-skills
```
**Any agent that reads skills:** copy `skills/game-of-thrones-intro-theme` into its skills folder, for example `~/.claude/skills/`.

Then ask:
> Make a Game of Thrones style intro for Kerala with five famous places.

## Use it without Claude
You need Node 18+, Python 3.10+ and ffmpeg.
```
git clone https://github.com/mdirshadullahgharbi/game-of-thrones-intro-theme
cd game-of-thrones-intro-theme/skills/game-of-thrones-intro-theme/engine
npm install && npx playwright install chromium
pip install -r requirements.txt

python film.py beat bihar 14 35 62 --width 640     # three test pictures
python film.py still famous-bihar 14 24 34 --width 640   # the second film
python film.py draw bihar                          # every frame
python film.py finish bihar                        # video.mp4 and sideways.mp4, silent

cd ../city-engine                                  # one real city
npm install && pip install -r requirements.txt
python city.py map delhi                           # download the map, once
python city.py beat delhi 14.5 22 37 56 72 --width 960
```

## Good to know
- **It takes time.** The 105 second film took about 2 hours 45 minutes to draw on 4 processor cores without a graphics card. Drawing can be stopped and started again. Test pictures take seconds.
- **New monuments have to be built.** The map, flights, names and timing come from a settings file, but each monument is modelled in code from photos. Claude does this with you; the guide is in [build-a-monument.md](skills/game-of-thrones-intro-theme/references/build-a-monument.md).
- **The film is silent on purpose.** It is timed to a steady beat. The show's theme is copyrighted: use Instagram's own library, or music you have the rights to.
- **Shapes are approximate.** Hills are raised, rivers widened and some monuments simplified. Names on the Bihar map were checked by the maker, not by an official body.
- **Borders:** the Bihar outline is community data, not certified. For anything official, use your survey department's outline.

## Licence
- Code and guides: [MIT](LICENSE).
- Map files in `engine/regions/bihar`, `metro.json` and `lines.json` in `city-engine/dubai`: [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Fonts: SIL Open Font License.
- **Films you make must show this line:** Map data © OpenStreetMap contributors, Overture Maps Foundation

Full list of sources: [CREDITS.md](CREDITS.md). The idea of doing this for Indian places was inspired by the reels of [@iamshankhadeep](https://www.instagram.com/iamshankhadeep/); none of that work is used here.
