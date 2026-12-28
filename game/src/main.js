// Button & Broom Curling Club — match flow: ends, alternating delivery,
// hammer and last-stone advantage, scoring, and the deterministic
// screenshot scenes (?scene=cover|aim|house|score).

const HELP_AIM = [
  'Mouse aims · hold + release sets weight · Q/E curl direction',
  'Hold mouse / SPACE while it slides to sweep · R restart end · N new match',
];
const HELP_SLIDE = [
  'SWEEP! Hold mouse / SPACE — brooms stretch the stone and straighten it',
  'Q/E curl · arrows fine aim · D difficulty · M mute',
];

class CurlingMatch {
  constructor() {
    this.rng = makeRng((Math.random() * 1e9) >>> 0);
    this.difficultyIndex = 1;
    this.mouse = { x: SHEET.teeX, y: SHEET.centerY };
    this.newMatch();
  }

  newMatch() {
    this.totalEnds = DEFAULT_ENDS;
    this.end = 1;
    this.hammerTeam = 'red'; // you hold the hammer first; earn it back after
    this.totalScore = { red: 0, yellow: 0 };
    this.endScores = [];
    this.banner = null;
    this.startEnd();
    this.message = 'End 1 — you have the hammer. Draw one to the button!';
  }

  startEnd() {
    this.stones = [];
    this.stonesLeft = { red: STONES_PER_END, yellow: STONES_PER_END };
    this.turnTeam = otherTeam(this.hammerTeam); // non-hammer throws first
    this.currentStone = null;
    this.runningStone = null;
    this.brushTrail = [];
    this.sweeping = false;
    this.sweepHeld = false;
    this.banner = null;
    this.beginTurn();
  }

  restartEnd() {
    if (this.phase === 'matchOver') { this.newMatch(); return; }
    this.startEnd();
    this.message = 'End ' + this.end + ' restarted. ' + TEAMS[this.hammerTeam].name + ' holds the hammer.';
  }

  beginTurn() {
    this.aimAngle = 0;
    this.aimNudge = 0;
    this.curlDir = 1;
    this.charge = 0;
    this.chargeDir = 1;
    this.aiPlan = null;
    this.aiTimer = 0;
    if (this.stonesLeft.red === 0 && this.stonesLeft.yellow === 0) {
      this.finishEnd();
      return;
    }
    this.currentStone = makeStone(this.turnTeam, SHEET.hackX, SHEET.centerY);
    if (this.turnTeam === 'red') {
      this.phase = 'aim';
      const left = this.stonesLeft.red;
      this.message = left === 1 && this.hammerTeam === 'red'
        ? 'Hammer stone! Last rock of the end — make it count.'
        : 'Your stone (' + (STONES_PER_END - left + 1) + ' of ' + STONES_PER_END + '). Aim, then hold + release.';
      this.helpLines = HELP_AIM;
    } else {
      this.phase = 'aiAim';
      this.aiPlan = planAiShot(this.stones, this.stonesLeft.yellow, this.hammerTeam, this.rng);
      const delivery = aiDelivery(this.aiPlan, DIFFICULTIES[this.difficultyIndex], this.rng);
      this.aimAngle = delivery.angle;
      this.aiPlanWeight = delivery.weight;
      this.curlDir = delivery.curlDir;
      this.message = 'Harvest skip: "' + this.aiPlan.call + '"';
      this.helpLines = HELP_SLIDE;
    }
  }

  previewWeight() {
    return weightForDistance(SHEET.teeX - SHEET.hackX, 0) + this.aimNudge;
  }

  displayWeight() {
    if (this.phase === 'charging') {
      return PHYSICS.minWeight + this.charge * (PHYSICS.maxWeight - PHYSICS.minWeight);
    }
    if (this.phase === 'aiAim') return this.aiPlanWeight || PHYSICS.minWeight;
    if (this.runningStone) return stoneSpeed(this.runningStone);
    return this.previewWeight();
  }

  beginCharge() {
    this.phase = 'charging';
    this.charge = 0;
    this.chargeDir = 1;
  }

  releaseDelivery() {
    const weight = PHYSICS.minWeight + this.charge * (PHYSICS.maxWeight - PHYSICS.minWeight);
    this.deliver(weight);
  }

  deliver(weight) {
    const stone = this.currentStone;
    this.stones.push(stone);
    this.stonesLeft[this.turnTeam]--;
    deliverStone(stone, this.aimAngle, weight, this.curlDir);
    this.runningStone = stone;
    this.currentStone = null;
    this.brushTrail = [];
    this.phase = 'sliding';
    this.message = this.turnTeam === 'red'
      ? 'Away she goes — sweep to stretch it!'
      : 'Yellow is away — watch the curl…';
    this.helpLines = HELP_SLIDE;
  }

  flashCurl() {
    if (this.phase === 'aim') {
      this.message = this.curlDir > 0
        ? 'Curl set: stone bends DOWN-sheet (E). Q bends it up.'
        : 'Curl set: stone bends UP-sheet (Q). E bends it down.';
    }
  }

  cycleDifficulty() {
    this.difficultyIndex = (this.difficultyIndex + 1) % DIFFICULTIES.length;
    this.message = 'Harvest skip difficulty: ' + DIFFICULTIES[this.difficultyIndex].name + '.';
  }

  advance() {
    if (this.phase === 'endScore') {
      this.end++;
      this.startEnd();
      this.message = 'End ' + this.end + ' — ' + TEAMS[this.hammerTeam].name + ' has the hammer.';
    } else if (this.phase === 'matchOver') {
      this.newMatch();
    }
  }

  finishEnd() {
    const result = scoreEnd(this.stones);
    this.endScores[this.end - 1] = { team: result.team, points: result.points };
    if (result.team) {
      this.totalScore[result.team] += result.points;
      // Hammer passes to the team that did not score.
      this.hammerTeam = otherTeam(result.team);
    }
    // A blank end keeps the hammer where it is.
    this.runningStone = null;
    this.sweeping = false;
    rinkAudio.setSlide(0, false);
    if (this.end >= this.totalEnds) {
      this.phase = 'matchOver';
      const winner = this.totalScore.red === this.totalScore.yellow ? null
        : (this.totalScore.red > this.totalScore.yellow ? 'red' : 'yellow');
      this.banner = winner
        ? { title: TEAMS[winner].name + ' WINS ' + this.totalScore[winner] + '–' + this.totalScore[otherTeam(winner)],
            subtitle: winner === 'red' ? 'The Ember rink takes the club trophy! Click or press N for a rematch.'
              : 'The Harvest skip takes it. Click or press N for a rematch.',
            color: TEAMS[winner].main }
        : { title: 'TIED ' + this.totalScore.red + '–' + this.totalScore.yellow,
            subtitle: 'Honours even at the Button & Broom. Click or press N to play again.', color: '#f2b705' };
      this.message = 'Match over.';
      rinkAudio.chime(winner === 'red');
    } else {
      this.phase = 'endScore';
      this.banner = result.team
        ? { title: TEAMS[result.team].name + ' SCORES ' + result.points,
            subtitle: 'End ' + this.end + ' done · hammer to ' + TEAMS[this.hammerTeam].name +
              ' · click / SPACE for end ' + (this.end + 1), color: TEAMS[result.team].main }
        : { title: 'BLANK END',
            subtitle: 'Nobody counts — ' + TEAMS[this.hammerTeam].name + ' keeps the hammer · click / SPACE to continue',
            color: '#8fb6dd' };
      this.message = 'End ' + this.end + ' scored.';
      rinkAudio.chime(result.team === 'red');
    }
    this.helpLines = HELP_AIM;
  }

  update(dt) {
    if (this.scene) return; // screenshot scenes hold a composed still
    if (this.phase === 'charging') {
      this.charge += this.chargeDir * dt * 0.85;
      if (this.charge >= 1) { this.charge = 1; this.chargeDir = -1; }
      if (this.charge <= 0) { this.charge = 0; this.chargeDir = 1; }
    } else if (this.phase === 'aiAim') {
      this.aiTimer += dt;
      if (this.aiTimer > 1.15) this.deliver(this.aiPlanWeight);
    } else if (this.phase === 'sliding') {
      const stone = this.runningStone;
      this.sweeping = stone && this.turnTeam === 'red'
        ? this.sweepHeld
        : aiShouldSweep(stone, this.aiPlan);
      if (this.sweeping && stone) {
        const last = this.brushTrail[this.brushTrail.length - 1];
        if (!last || dist2(last.x, last.y, stone.x, stone.y) > 120) {
          this.brushTrail.push({ x: stone.x + 26, y: stone.y });
        }
      }
      // Sub-step so fast take-outs cannot tunnel through a stone.
      const steps = 4;
      for (let i = 0; i < steps; i++) {
        const clacks = stepPhysics(this.stones, stone, this.sweeping, dt / steps);
        for (const c of clacks) rinkAudio.clack(c.strength);
      }
      rinkAudio.setSlide(stone ? stoneSpeed(stone) : 0, this.sweeping);
      if (!anyStoneMoving(this.stones)) {
        const removed = settleStones(this.stones, stone);
        if (removed.length > 0) {
          this.message = TEAMS[removed[0].stone.team].name + ' stone ' + removed[0].reason + ' — removed.';
        }
        this.runningStone = null;
        this.sweeping = false;
        rinkAudio.setSlide(0, false);
        this.turnTeam = otherTeam(this.turnTeam);
        this.beginTurn();
      }
    }
  }
}

// --- Deterministic screenshot scenes -------------------------------------
// Each composes a rich, readable still: full sheet from above, house with
// red and yellow stones, a visible brush trail, end + hammer + score.

function sceneStone(game, team, x, y, angle) {
  const stone = makeStone(team, x, y);
  stone.delivered = true;
  stone.angle = angle || 0;
  game.stones.push(stone);
  return stone;
}

function brushArc(game, x0, y0, x1, y1, bend) {
  game.brushTrail = [];
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    game.brushTrail.push({
      x: x0 + (x1 - x0) * t,
      y: y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * bend,
    });
  }
}

function setupScene(game, scene) {
  game.scene = scene;
  game.stones = [];
  game.banner = null;
  if (scene === 'cover') {
    game.end = 3; game.hammerTeam = 'yellow';
    game.totalScore = { red: 4, yellow: 3 };
    game.endScores = [{ team: 'red', points: 2 }, { team: 'yellow', points: 3 }, null, null];
    game.stonesLeft = { red: 3, yellow: 4 };
    sceneStone(game, 'red', SHEET.teeX - 14, SHEET.centerY - 30, 0.4);
    sceneStone(game, 'yellow', SHEET.teeX + 34, SHEET.centerY + 26, -0.7);
    sceneStone(game, 'red', SHEET.teeX + 66, SHEET.centerY - 58, 1.2);
    sceneStone(game, 'yellow', SHEET.teeX - 88, SHEET.centerY + 64, 0.2);
    sceneStone(game, 'red', SHEET.teeX - 128, SHEET.centerY - 96, -0.4);
    sceneStone(game, 'yellow', SHEET.hogX + 128, SHEET.centerY - 8, 0.9); // centre guard
    const running = sceneStone(game, 'red', 560, SHEET.centerY + 58, 0.8);
    running.vx = 210; running.vy = -26; running.moving = true; running.spin = 1;
    running.trail = [];
    for (let i = 0; i <= 16; i++) running.trail.push({ x: 210 + i * 22, y: SHEET.centerY + 96 - i * 2.4 });
    game.runningStone = running;
    game.sweeping = true;
    brushArc(game, 300, SHEET.centerY + 88, 596, SHEET.centerY + 52, -18);
    game.phase = 'sliding';
    game.message = 'SWEEP! Red drawing around the guard…';
    game.helpLines = HELP_SLIDE;
  } else if (scene === 'aim') {
    game.end = 2; game.hammerTeam = 'red';
    game.totalScore = { red: 2, yellow: 1 };
    game.endScores = [{ team: 'red', points: 2 }, null, null, null];
    game.stonesLeft = { red: 5, yellow: 5 };
    sceneStone(game, 'yellow', SHEET.teeX - 20, SHEET.centerY + 18, 0.5);
    sceneStone(game, 'red', SHEET.teeX + 52, SHEET.centerY - 44, -0.9);
    sceneStone(game, 'yellow', SHEET.hogX + 150, SHEET.centerY + 40, 0.1);
    sceneStone(game, 'red', SHEET.teeX - 104, SHEET.centerY - 78, 1.4);
    game.currentStone = makeStone('red', SHEET.hackX, SHEET.centerY);
    game.turnTeam = 'red';
    game.phase = 'charging';
    game.charge = 0.43;
    game.aimAngle = -0.045;
    game.curlDir = 1;
    brushArc(game, 330, SHEET.centerY - 120, 700, SHEET.centerY - 62, 22);
    game.message = 'Set the weight — draw weight bends to the button.';
    game.helpLines = HELP_AIM;
  } else if (scene === 'house') {
    game.end = 4; game.hammerTeam = 'red';
    game.totalScore = { red: 4, yellow: 5 };
    game.endScores = [{ team: 'red', points: 2 }, { team: 'yellow', points: 3 },
      { team: 'yellow', points: 2 }, null];
    game.stonesLeft = { red: 2, yellow: 2 };
    sceneStone(game, 'red', SHEET.teeX - 8, SHEET.centerY + 12, 0.3);
    sceneStone(game, 'red', SHEET.teeX + 38, SHEET.centerY - 34, -1.1);
    sceneStone(game, 'yellow', SHEET.teeX - 58, SHEET.centerY - 52, 0.8);
    sceneStone(game, 'yellow', SHEET.teeX + 84, SHEET.centerY + 58, -0.2);
    sceneStone(game, 'red', SHEET.teeX - 118, SHEET.centerY + 88, 1.7);
    const flying = sceneStone(game, 'yellow', SHEET.teeX + 150, SHEET.centerY - 118, 2.2);
    flying.trail = [];
    for (let i = 0; i <= 8; i++) flying.trail.push({ x: SHEET.teeX + 30 + i * 15, y: SHEET.centerY - 40 - i * 10 });
    const shooter = sceneStone(game, 'red', SHEET.teeX + 16, SHEET.centerY - 66, 0.6);
    shooter.trail = [];
    for (let i = 0; i <= 18; i++) shooter.trail.push({ x: 240 + i * 36, y: SHEET.centerY - 30 - i * 2 });
    game.runningStone = shooter;
    shooter.vx = 90; shooter.vy = -12; shooter.moving = true;
    game.sweeping = true;
    brushArc(game, 380, SHEET.centerY - 44, 830, SHEET.centerY - 70, -14);
    game.phase = 'sliding';
    game.message = 'TAKE-OUT! Yellow blasted out of the house!';
    game.helpLines = HELP_SLIDE;
  } else if (scene === 'score') {
    game.end = 3; game.hammerTeam = 'yellow';
    game.totalScore = { red: 6, yellow: 3 };
    game.endScores = [{ team: 'red', points: 2 }, { team: 'yellow', points: 3 },
      { team: 'red', points: 4 }, null];
    game.stonesLeft = { red: 0, yellow: 0 };
    sceneStone(game, 'red', SHEET.teeX - 10, SHEET.centerY - 16, 0.4);
    sceneStone(game, 'red', SHEET.teeX + 30, SHEET.centerY + 30, -0.6);
    sceneStone(game, 'red', SHEET.teeX - 52, SHEET.centerY + 44, 1.1);
    sceneStone(game, 'yellow', SHEET.teeX + 78, SHEET.centerY - 62, 0.2);
    sceneStone(game, 'yellow', SHEET.teeX - 96, SHEET.centerY - 84, -1.4);
    sceneStone(game, 'red', SHEET.hogX + 140, SHEET.centerY + 6, 0.7);
    brushArc(game, 300, SHEET.centerY + 168, 830, SHEET.centerY + 118, -26);
    game.phase = 'endScore';
    game.banner = { title: 'RED SCORES 4', color: TEAMS.red.main,
      subtitle: 'End 3 done · hammer to YELLOW · click / SPACE for end 4' };
    game.message = 'End 3 scored — red counts four!';
    game.helpLines = HELP_AIM;
  }
}

// --- Boot -----------------------------------------------------------------

function bootCurling() {
  const canvas = document.getElementById('rink');
  const ctx = canvas.getContext('2d');
  const game = new CurlingMatch();
  const params = new URLSearchParams(window.location.search);
  const scene = params.get('scene');
  if (scene && ['cover', 'aim', 'house', 'score'].includes(scene)) setupScene(game, scene);
  attachInput(canvas, game);
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    game.update(dt);
    renderGame(ctx, game, now);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

window.addEventListener('DOMContentLoaded', bootCurling);
