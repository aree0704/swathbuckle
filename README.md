# SWATHBUCKLE: tall grass is slow, so mow your own shortcut - 1,000 fields all raced to the finish, 8 mowers, 8 items, every swath stays cut for 3 laps

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/aree0704/swathbuckle/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/aree0704/swathbuckle/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

A kart racer on ride-on mowers, played in the browser. The grass is the track.

**The one rule: tall grass is slow, cut grass is road, and it stays cut.** Wherever anyone drives, a lane is cut into the standing crop and stays there for the whole race: in the field you see, on the minimap, and in the speed under your wheels.

- On lap 1 everybody cuts through standing crop. On lap 2 you drive on what lap 1 left you.
- **Cutting fills your clippings bag, and the bag is your boost.** Follow a rival's lane and you are fast with an empty bag. Cut your own and you are slow now and quick later.
- **Hidden gaps are overgrown until somebody cuts them.** Open one on lap 1 and it is your shortcut on lap 3. Everybody else's, too. A board at the mouth of each gap says what it saves and turns the colour of whoever opened it.
- Drifting cuts a wider lane and charges a boost. A lane driven twice is rolled into stripes, and is a little faster still.
- The seven rivals play by the same rule. Each one weighs following a lane against cutting a corner, and really cuts the field you race on.

![Lap 2: your mower comes out of the road it cut on lap 1, bag bursting into the face of number 2, who followed you in; the other six took the long way round](screenshots/1-cut-your-own-road.jpg)

## Run it

```sh
node serve.ts --port 8080     # then open http://localhost:8080
```

Node 22 or newer. There is nothing to install and nothing is loaded from the network.

## Controls

| Press | Does |
| --- | --- |
| W A S D or the arrow keys | Drive and steer |
| Space | Hop; hold it in a bend to drift, let go to use the charge |
| Shift | Burst the clippings bag |
| E | Use your item |
| C | Look back |
| Esc, R | Pause, start again |

A gamepad works too: stick, triggers, shoulder button to drift, X for the bag, Y for the item.
Press the throttle just before the flag drops for a clean start.

## Ways to play

- **Race**: three laps against seven rivals on any field.
- **Cup**: First Cut, High Summer or Last Load, four fields each on one table of points.
- **Time trial**: alone, and the lanes of your last run are still cut when you start the next. Each run is quicker because of the one before. The village show gives a yellow, blue or red rosette for the time. Every field has its own times, worked out from its length and its crop; the red one is meant for a second run on your own swath (`node tools/rosette-times.mjs` tries all eight mowers; on each of the 1,000 fields at least one of them is fast enough for red).
- **See what you drew**: after any race the camera climbs over the whole field and shows every lane in the colour of whoever cut it.
- **Your gap book**: every hidden gap you cut open yourself is written down, and the field card says how many you have found.
- **Today's field**: the same numbered field for everybody, a new one every day.

Options set the rivals to easy, fair or hard. On fair, a beginner who holds the throttle, follows the cut lanes and bursts a full bag usually comes home 4th to 6th; opening one hidden gap is worth about half a place more on average, and drifting wins the rest. `node tools/plain-driver.mjs fair` measures it with four plain drivers on all twelve fields.

## Twelve fields, twelve crops

The crop changes how the rule plays.

| Field | Crop | Cut / tall, km/h | What is different |
| --- | --- | --- | --- |
| Long Acre | meadow hay | 64 / 39 | The far half climbs a hill, so from the valley you can read everybody's lanes. The first gap comes out just ahead of the pack |
| Goldenhall | wheat | 63 / 34 | Slow to cut, but the bag fills twice as fast |
| Sunny Side | sunflowers | 62 / 36 | Over your head: you race blind until somebody has cut |
| Clover Down | red clover | 66 / 45 | Hardly slows you and hardly fills the bag |
| Red Letter | poppies | 65 / 41 | Long bends, fast lanes and a balloon in the middle |
| Stalk Street | maize | 62 / 29 | Every lane needs two passes to open |
| Heron Flats | reeds | 60 / 35 | Wet ground: every bend is a drift |
| Blue Monday | blue flax | 65 / 42 | The longest lap, below a lighthouse |
| Purple Ley | lavender | 64 / 42 | The course goes round a castle, the gaps go through |
| Barley Mow | barley | 64 / 37 | Quick bags, tight bends, a very large scarecrow |
| Fern Hollow | bracken | 62 / 33 | Two passes to open a lane, and no kind bends |
| Frost Furlong | frost rye | 61 / 36 | A fresh lane is slick with frost |

Beyond them are **988 numbered fields**. A number makes a course, its land, crop, gaps and landmark, always the same for the same number. The game only offers numbers that have been proven: eight mowers raced each one for three laps, all eight finished, and at least one hidden gap was opened and beat the long way round. Of the first 995 numbers, 7 failed and are left out. The twelve hand-made fields and these have 2,707 hidden gaps between them, one to three each: that is the number of shortcuts on the first picture, and `game/src/play/true-counts.js` counts it. `node tools/prove-numbers.mjs 1 250` repeats that proof.

## Eight mowers

| No. | Mower | What it is |
| --- | --- | --- |
| 1 | Rusty Nell | Farmyard lawn tractor. Even speed, honest grip |
| 2 | Twin Duke | Two decks out front: the widest road on the field and the biggest bag to fill |
| 3 | Rattlereel | A sprinter behind a chrome reel. Quickest on a cut lane, fussy in the tall |
| 4 | Unit Four | A robot mower with a passenger |
| 5 | Puffin | A hover mower. Tall grass slows it least, corners surprise it most |
| 6 | Lady Roller | A steam roller. She presses a lane once and it counts twice |
| 7 | Quickstep | A zero-turn with two levers and no wheel |
| 8 | Big Damson | A vintage tractor with the strongest boost |

## Eight items

They hang in seed packets over the course. The further back you are, the stronger the packet tends to be. A hit spins you exactly once, and a short grace follows.

| Item | What it does |
| --- | --- |
| Beehive | Chases the mower ahead and spins it once |
| Hay bale | Drops behind you: hit it and spin |
| Seed bomb | Tall grass springs back across the lane ahead |
| Mole | Digs a run of hills up the lane |
| Sprinkler | A wet stretch behind you that slides |
| Scarecrow | Stands in for you when the bees come |
| Wide deck | Cuts double width at full speed for a few seconds |
| Rain cloud | Regrows the leader's lane |

## How it is built

- One 1024 by 1024 map holds the height of the crop, who cut it and how often. The physics, the blades, the ground, the rivals and the minimap all read that one map.
- The race runs in fixed steps with seeded chance, so the same seed gives the same race. It knows nothing about drawing, which is why a thousand races can be run from the command line.
- Everything you see and hear is made in code: no image, model or sound files.
- `game/src/` has one file for each job: `driving`, `grass`, `fields`, `items`, `rivals`, `mowers`, `camera`, `hud`, `screens`, `effects`, `lighting`, `scenery`, `audio`, `input`, `race`, `progress`, `play`.

## Tools

The ones that need a browser take its path from `CHROME`.

```sh
node tools/prove.mjs                         # 8 mowers race on all twelve fields, no drawing
node tools/prove-numbers.mjs 1 250           # the same on numbered fields
CHROME=/path/to/chrome node tools/shoot.mjs --final        # takes the four pictures in screenshots/
CHROME=/path/to/chrome node tools/play-test.mjs race       # plays the game by its own buttons: menus, race, trial or cup
```

## Libraries and fonts

- [three.js](https://threejs.org) 0.185.0, MIT, in `game/vendor/`
- [Alfa Slab One](https://fonts.google.com/specimen/Alfa+Slab+One) and [Barlow Condensed](https://fonts.google.com/specimen/Barlow+Condensed), SIL Open Font License 1.1, in `game/vendor/fonts/`

The licences are beside the files.
