# SWATHBUCKLE: tall grass is slow, so mow your own shortcut

A kart racer on ride-on mowers, played in the browser. The grass is the track.

**The one rule: tall grass is slow, cut grass is road, and it stays cut.** Wherever anyone drives, a lane is cut into the standing crop and stays there for the whole race: in the field you see, on the minimap, and in the speed under your wheels.

- On lap 1 everybody cuts through standing crop. On lap 2 you drive on what lap 1 left you.
- **Cutting fills your clippings bag, and the bag is your boost.** Follow a rival's lane and you are fast with an empty bag. Cut your own and you are slow now and quick later.
- **Hidden gaps are overgrown until somebody cuts them.** Open one on lap 1 and it is your shortcut on lap 3. Everybody else's, too.
- Drifting cuts a wider lane and charges a boost. A lane driven twice is rolled into stripes, and is a little faster still.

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
