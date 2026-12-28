// The Harvest (yellow) skip: reads the house and picks a draw, a guard or
// a take-out, then delivers with an error scaled by the difficulty level.
// It plans around curl by aiming off the target line, like a real skip.

const DIFFICULTIES = [
  { name: 'Rookie', aimError: 0.016, weightError: 26 },
  { name: 'Club', aimError: 0.0085, weightError: 15 },
  { name: 'Skip', aimError: 0.0042, weightError: 8 },
];

function stonesInHouse(stones, team) {
  return stones.filter((s) => !s.out && (!team || s.team === team) &&
    Math.hypot(s.x - SHEET.teeX, s.y - SHEET.centerY) <= SHEET.houseR + STONE_R);
}

function closestStone(stones, team) {
  const list = stonesInHouse(stones, team)
    .sort((a, b) => dist2(a.x, a.y, SHEET.teeX, SHEET.centerY) - dist2(b.x, b.y, SHEET.teeX, SHEET.centerY));
  return list[0] || null;
}

// Decide the shot. Returns {kind, targetX, targetY, arrivalSpeed, curlDir,
// call} where `call` is the skip's shouted instruction shown on screen.
function planAiShot(stones, stonesLeft, hammerTeam, rng) {
  const myBest = closestStone(stones, 'yellow');
  const foeBest = closestStone(stones, 'red');
  const foeCount = foeBest ? scoreEnd(stones) : null;
  const lastStone = stonesLeft === 1;

  // Take-out: red is counting and the stone is hittable — remove it.
  if (foeBest && (!myBest || dist2(foeBest.x, foeBest.y, SHEET.teeX, SHEET.centerY) <
      dist2(myBest.x, myBest.y, SHEET.teeX, SHEET.centerY))) {
    const guarded = stones.some((s) => !s.out && s.team === 'red' && s !== foeBest &&
      Math.abs(s.y - foeBest.y) < STONE_R * 2 && s.x < foeBest.x - STONE_R && s.x > SHEET.hogX);
    if (!guarded || lastStone) {
      return {
        kind: 'takeout', targetX: foeBest.x, targetY: foeBest.y,
        arrivalSpeed: 215, curlDir: foeBest.y > SHEET.centerY ? -1 : 1,
        call: 'Take-out weight — clear the house!',
      };
    }
  }
  // Guard: we are counting, protect the shot stone with a centre guard.
  if (myBest && stonesLeft > 2 && (!foeBest ||
      dist2(myBest.x, myBest.y, SHEET.teeX, SHEET.centerY) < dist2(foeBest.x, foeBest.y, SHEET.teeX, SHEET.centerY))) {
    return {
      kind: 'guard', targetX: SHEET.hogX + 118, targetY: myBest.y + (rng() - 0.5) * 30,
      arrivalSpeed: 0, curlDir: rng() < 0.5 ? -1 : 1,
      call: 'Guard up — protect the shot stone.',
    };
  }
  // Draw: come to the button, or freeze onto our own counting stone.
  if (myBest && foeCount && foeCount.team === 'yellow' && foeCount.points >= 2 && !lastStone) {
    return {
      kind: 'draw', targetX: SHEET.teeX - 26, targetY: SHEET.centerY + (rng() - 0.5) * 70,
      arrivalSpeed: 0, curlDir: rng() < 0.5 ? -1 : 1,
      call: 'Draw for another one.',
    };
  }
  const spread = hammerTeam === 'yellow' && lastStone ? 6 : 34;
  return {
    kind: 'draw',
    targetX: SHEET.teeX + (rng() - 0.5) * spread,
    targetY: SHEET.centerY + (rng() - 0.5) * spread * 1.6,
    arrivalSpeed: 0, curlDir: rng() < 0.5 ? -1 : 1,
    call: lastStone && hammerTeam === 'yellow' ? 'Hammer stone — draw to the button!' : 'Draw weight, come to the house.',
  };
}

// Turn a plan into a delivery: aim off-line so curl brings the stone back,
// add difficulty error, and pick the weight from the friction model.
function aiDelivery(plan, difficulty, rng) {
  const dx = plan.targetX - SHEET.hackX;
  const dy = plan.targetY - SHEET.centerY;
  const distance = Math.hypot(dx, dy);
  // Expected curl drift over the run; aim the other way to compensate.
  const drift = plan.kind === 'takeout' ? 12 : 36;
  const aimY = plan.targetY - plan.curlDir * drift;
  let angle = Math.atan2(aimY - SHEET.centerY, dx);
  angle += (rng() * 2 - 1) * difficulty.aimError;
  let weight = weightForDistance(distance, plan.arrivalSpeed);
  weight += (rng() * 2 - 1) * difficulty.weightError;
  return { angle, weight: clamp(weight, PHYSICS.minWeight, PHYSICS.maxWeight), curlDir: plan.curlDir };
}

// The AI sweepers work when the stone is a touch light or curling away.
function aiShouldSweep(stone, plan) {
  if (!stone || !plan) return false;
  const speed = stoneSpeed(stone);
  const remaining = Math.max(0, plan.targetX - stone.x);
  const needed = weightForDistance(remaining, plan.arrivalSpeed);
  return speed < needed * 1.04 && stone.x < plan.targetX - 30;
}
