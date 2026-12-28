// Stone physics: friction slide, rotation curl, sweeping, elastic
// stone-on-stone collisions, and the lines that take a stone out of play.

function makeStone(team, x, y) {
  return {
    team, x, y, vx: 0, vy: 0, angle: 0, spin: 0,
    moving: false, delivered: false, touchedStone: false, out: false,
    trail: [],
  };
}

function stoneSpeed(stone) { return Math.hypot(stone.vx, stone.vy); }

function deliverStone(stone, aimAngle, weight, curlDir) {
  stone.vx = Math.cos(aimAngle) * weight;
  stone.vy = Math.sin(aimAngle) * weight;
  stone.spin = curlDir; // +1 curls one way, -1 the other, set by Q / E
  stone.moving = true;
  stone.delivered = true;
  stone.touchedStone = false;
  stone.trail = [{ x: stone.x, y: stone.y }];
}

// One physics step for every stone. `sweeping` is true while the player (or
// the AI's sweepers) brush in front of the running stone. Returns collision
// events so the caller can play the granite clack.
function stepPhysics(stones, running, sweeping, dt) {
  const clacks = [];
  for (const stone of stones) {
    if (!stone.moving || stone.out) continue;
    const speed = stoneSpeed(stone);
    if (speed <= PHYSICS.stopSpeed) { stone.vx = 0; stone.vy = 0; stone.moving = false; continue; }
    const ux = stone.vx / speed, uy = stone.vy / speed;
    const isSwept = sweeping && stone === running;
    // Curl: lateral acceleration perpendicular to travel. It bites harder
    // as the stone slows, which is why a draw bends late.
    const grip = clamp(1.55 - speed / 330, 0.25, 1.35);
    const curl = stone.spin * PHYSICS.curlAccel * grip * (isSwept ? PHYSICS.sweptCurl : 1);
    stone.vx += -uy * curl * dt;
    stone.vy += ux * curl * dt;
    // Friction always opposes travel; a swept path lets the stone run on.
    const decel = isSwept ? PHYSICS.sweptFriction : PHYSICS.friction;
    const newSpeed = Math.max(0, stoneSpeed(stone) - decel * dt);
    const s2 = stoneSpeed(stone) || 1;
    stone.vx *= newSpeed / s2;
    stone.vy *= newSpeed / s2;
    stone.x += stone.vx * dt;
    stone.y += stone.vy * dt;
    stone.angle += stone.spin * dt * 1.6;
    if (stone === running) {
      const last = stone.trail[stone.trail.length - 1];
      if (!last || dist2(last.x, last.y, stone.x, stone.y) > 64) {
        stone.trail.push({ x: stone.x, y: stone.y, swept: isSwept });
      }
    }
  }
  // Equal-mass elastic collisions with positional separation: a square hit
  // transfers nearly all the weight (take-out), a glancing hit rolls both.
  for (let i = 0; i < stones.length; i++) {
    for (let j = i + 1; j < stones.length; j++) {
      const a = stones[i], b = stones[j];
      if (a.out || b.out) continue;
      const dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.hypot(dx, dy);
      const minD = STONE_R * 2;
      if (d === 0 || d >= minD) continue;
      const nx = dx / d, ny = dy / d;
      const overlap = (minD - d) / 2;
      a.x -= nx * overlap; a.y -= ny * overlap;
      b.x += nx * overlap; b.y += ny * overlap;
      const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (rel <= 0) continue;
      const impulse = rel * PHYSICS.restitution;
      a.vx -= impulse * nx; a.vy -= impulse * ny;
      b.vx += impulse * nx; b.vy += impulse * ny;
      a.moving = stoneSpeed(a) > PHYSICS.stopSpeed;
      b.moving = stoneSpeed(b) > PHYSICS.stopSpeed;
      a.touchedStone = true; b.touchedStone = true;
      if (rel > 26) clacks.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, strength: clamp(rel / 320, 0.15, 1) });
    }
  }
  return clacks;
}

function anyStoneMoving(stones) {
  return stones.some((s) => s.moving && !s.out);
}

// After everything rests: remove stones out of the sheet, past the back
// line, or (for the delivered stone) short of the hog line untouched.
function settleStones(stones, delivered) {
  const removed = [];
  for (const stone of stones) {
    if (stone.out) continue;
    const pastBack = stone.x - STONE_R > SHEET.backX;
    const offSide = stone.y - STONE_R < SHEET.top || stone.y + STONE_R > SHEET.bottom;
    const shortOfHog = stone === delivered && !stone.touchedStone && stone.x + STONE_R < SHEET.hogX;
    if (pastBack || offSide || shortOfHog) {
      stone.out = true; stone.moving = false; stone.vx = 0; stone.vy = 0;
      removed.push({ stone, reason: pastBack ? 'through the house' : offSide ? 'off the sheet' : 'hogged — short of the hog line' });
    }
  }
  return removed;
}

// Curling scoring: only the team with the stone closest to the button
// scores, one point per stone closer than the opponent's best. Stones must
// touch the house to count.
function scoreEnd(stones) {
  const inHouse = stones
    .filter((s) => !s.out && Math.hypot(s.x - SHEET.teeX, s.y - SHEET.centerY) <= SHEET.houseR + STONE_R)
    .map((s) => ({ stone: s, d: Math.hypot(s.x - SHEET.teeX, s.y - SHEET.centerY) }))
    .sort((a, b) => a.d - b.d);
  if (inHouse.length === 0) return { team: null, points: 0, counting: [] };
  const winner = inHouse[0].stone.team;
  const oppBest = inHouse.find((e) => e.stone.team !== winner);
  const counting = inHouse.filter((e) => e.stone.team === winner && (!oppBest || e.d < oppBest.d));
  return { team: winner, points: counting.length, counting: counting.map((e) => e.stone) };
}

// Weight needed to travel `distance` and arrive with `arrivalSpeed` left.
function weightForDistance(distance, arrivalSpeed) {
  return Math.sqrt(Math.max(0, 2 * PHYSICS.friction * distance + arrivalSpeed * arrivalSpeed));
}
