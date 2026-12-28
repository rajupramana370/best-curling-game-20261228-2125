# Button & Broom Curling Club

![Competition](https://make.fun/badge/best-curling-game-20261228-2125.svg)
![Rank](https://make.fun/badge/best-curling-game-20261228-2125/rajupramana370/best-curling-game-20261228-2125/rank.svg)
![Reward](https://make.fun/badge/best-curling-game-20261228-2125/rajupramana370/best-curling-game-20261228-2125/reward.svg)

A complete curling match in the browser: you skip the red Ember rink
against the yellow Harvest skip over 4 ends, 8 stones each per end, with
the hammer (last stone) passing to whichever team did not score.

The whole sheet is seen from above — hack, hog line, house and back line —
and every stone slides, curls and collides on a simple friction model.
Aim with the mouse, hold and release to set the weight, choose your curl
direction with Q/E, then sweep with the brooms (hold mouse or SPACE) to
stretch the stone and straighten its line, leaving a frosty brush trail.
Draw to the button, hide behind a guard, or throw take-out weight and
blast the shot stone out of the house. Only the team closest to the button
scores, one point per stone inside the opponent's best.

The Harvest skip reads the house and calls draws, guards and take-outs,
with Rookie / Club / Skip difficulty (D). Sound is synthesised live with
WebAudio — granite rumble, collision clack and broom swish — and the game
loads nothing from the network: plain static files, no build step.

## Run it

Serve the `game/` folder with any static file server and open it in a
desktop browser, for example:

```sh
cd game
python3 -m http.server 8080
# then open http://localhost:8080
```

Opening `game/index.html` directly in Chrome also works.

Controls: mouse aims, hold + release mouse (or SPACE) sets weight and
delivers, hold again while the stone slides to sweep, Q/E curl direction,
arrow keys fine-aim, R restart end, N new match, D difficulty, M mute.

## Competition

Entered in [Make the best curling game](https://make.fun/c/best-curling-game-20261228-2125)
on make.fun. `node main.ts` (Node 22) copies `game/` and `screenshots/`
to the output directory and writes `dossier.json`.

---

Built for [make.fun](https://make.fun/?ref=raju-pramana)
