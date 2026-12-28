// All drawing: the arena, pebbled ice sheet from above, painted house,
// granite stones with team handles, broom and brush trail, aim guide,
// weight meter and the scoreboard with end, hammer and score.

const pebbles = (() => {
  const rng = makeRng(20261228);
  const dots = [];
  for (let i = 0; i < 700; i++) {
    dots.push({
      x: SHEET.left + rng() * (SHEET.right - SHEET.left),
      y: SHEET.top + rng() * (SHEET.bottom - SHEET.top),
      r: 0.8 + rng() * 1.9, a: 0.05 + rng() * 0.16,
    });
  }
  return dots;
})();

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawArena(ctx, game) {
  const grad = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  grad.addColorStop(0, '#14263f');
  grad.addColorStop(0.55, '#0d1a2e');
  grad.addColorStop(1, '#081222');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  // Club banners along the top of the rink.
  const banners = [
    { text: 'BUTTON & BROOM', color: '#d7263d' },
    { text: 'CURLING CLUB', color: '#f2b705' },
    { text: 'EST. ON ICE', color: '#2e86de' },
  ];
  banners.forEach((b, i) => {
    const x = 1086, y = 150 + i * 118;
    ctx.fillStyle = '#10233c';
    roundRectPath(ctx, x, y, 158, 96, 10); ctx.fill();
    ctx.strokeStyle = b.color; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = b.color;
    ctx.font = '800 19px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const words = b.text.split(' ');
    words.forEach((w, j) => ctx.fillText(w, x + 79, y + 38 + j * 24));
  });
  // Right rail: stones still to throw this end.
  drawStoneRail(ctx, game);
}

function drawStoneRail(ctx, game) {
  const x = 1086, y = 520;
  ctx.fillStyle = 'rgba(10,24,44,0.85)';
  roundRectPath(ctx, x, y, 158, 156, 10); ctx.fill();
  ctx.strokeStyle = '#33517a'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#cfe4ff';
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('STONES LEFT', x + 79, y + 26);
  ['red', 'yellow'].forEach((team, row) => {
    const cy = y + 62 + row * 52;
    ctx.fillStyle = TEAMS[team].main;
    ctx.font = '800 15px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(TEAMS[team].name, x + 14, cy + 5);
    for (let i = 0; i < STONES_PER_END; i++) {
      const cx = x + 20 + i * 16.5;
      ctx.beginPath();
      ctx.arc(cx, cy + 22, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = i < game.stonesLeft[team] ? TEAMS[team].main : 'rgba(255,255,255,0.14)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1; ctx.stroke();
    }
  });
}

function drawSheet(ctx) {
  // Boards and ice.
  ctx.fillStyle = '#5a3d22';
  roundRectPath(ctx, SHEET.left - 14, SHEET.top - 14, SHEET.right - SHEET.left + 28, SHEET.bottom - SHEET.top + 28, 18);
  ctx.fill();
  const ice = ctx.createLinearGradient(SHEET.left, SHEET.top, SHEET.right, SHEET.bottom);
  ice.addColorStop(0, '#eaf4fb');
  ice.addColorStop(0.5, '#dceef9');
  ice.addColorStop(1, '#cfe6f5');
  ctx.fillStyle = ice;
  roundRectPath(ctx, SHEET.left, SHEET.top, SHEET.right - SHEET.left, SHEET.bottom - SHEET.top, 12);
  ctx.fill();
  ctx.save();
  roundRectPath(ctx, SHEET.left, SHEET.top, SHEET.right - SHEET.left, SHEET.bottom - SHEET.top, 12);
  ctx.clip();
  // Pebbled texture sparkle.
  for (const p of pebbles) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,' + p.a + ')';
    ctx.fill();
  }
  // Faint skate/slide sheen down the middle.
  const sheen = ctx.createLinearGradient(0, SHEET.top, 0, SHEET.bottom);
  sheen.addColorStop(0, 'rgba(120,180,230,0)');
  sheen.addColorStop(0.5, 'rgba(120,180,230,0.13)');
  sheen.addColorStop(1, 'rgba(120,180,230,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(SHEET.left, SHEET.top, SHEET.right - SHEET.left, SHEET.bottom - SHEET.top);
  // Painted club crest and lane chevrons frozen under the ice.
  ctx.save();
  ctx.translate(372, SHEET.centerY);
  ctx.beginPath(); ctx.arc(0, 0, 104, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(46,111,216,0.20)'; ctx.lineWidth = 10; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 66, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(215,38,61,0.16)'; ctx.stroke();
  ctx.fillStyle = 'rgba(20,50,90,0.20)';
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BUTTON', 0, -6);
  ctx.fillText('& BROOM', 0, 30);
  ctx.restore();
  ctx.strokeStyle = 'rgba(46,111,216,0.28)';
  ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (const cx of [238, 500, 566]) {
    ctx.beginPath();
    ctx.moveTo(cx - 16, SHEET.centerY - 30);
    ctx.lineTo(cx + 14, SHEET.centerY);
    ctx.lineTo(cx - 16, SHEET.centerY + 30);
    ctx.stroke();
  }

  drawHouse(ctx);
  // Centre line and tee line.
  ctx.strokeStyle = 'rgba(46,134,222,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(SHEET.left, SHEET.centerY); ctx.lineTo(SHEET.right, SHEET.centerY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(SHEET.teeX, SHEET.top); ctx.lineTo(SHEET.teeX, SHEET.bottom); ctx.stroke();
  // Hog line (must cross) and back line.
  ctx.strokeStyle = '#d7263d'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(SHEET.hogX, SHEET.top); ctx.lineTo(SHEET.hogX, SHEET.bottom); ctx.stroke();
  ctx.strokeStyle = 'rgba(20,40,70,0.7)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(SHEET.backX, SHEET.top); ctx.lineTo(SHEET.backX, SHEET.bottom); ctx.stroke();
  ctx.fillStyle = '#d7263d';
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOG LINE', SHEET.hogX, SHEET.top + 22);
  ctx.fillStyle = 'rgba(20,40,70,0.85)';
  ctx.textAlign = 'right';
  ctx.fillText('BACK LINE', SHEET.backX - 10, SHEET.bottom - 12);
  ctx.textAlign = 'center';
  // Hacks: the footholds the delivery pushes from.
  for (const dy of [-26, 26]) {
    ctx.fillStyle = '#24344d';
    roundRectPath(ctx, SHEET.hackX - 34, SHEET.centerY + dy - 9, 44, 18, 5); ctx.fill();
    ctx.fillStyle = '#8fb6dd';
    ctx.fillRect(SHEET.hackX - 28, SHEET.centerY + dy - 3, 32, 6);
  }
  ctx.fillStyle = 'rgba(20,40,70,0.85)';
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillText('HACK', SHEET.hackX - 12, SHEET.centerY + 74);
  ctx.restore();
  ctx.strokeStyle = '#7fb2dd'; ctx.lineWidth = 2;
  roundRectPath(ctx, SHEET.left, SHEET.top, SHEET.right - SHEET.left, SHEET.bottom - SHEET.top, 12);
  ctx.stroke();
}

function drawHouse(ctx) {
  const rings = [
    { r: SHEET.houseR, color: '#2e6fd8' },
    { r: SHEET.ring8R, color: '#f4f9fd' },
    { r: SHEET.ring4R, color: '#d7263d' },
    { r: SHEET.buttonR, color: '#f4f9fd' },
  ];
  for (const ring of rings) {
    ctx.beginPath();
    ctx.arc(SHEET.teeX, SHEET.centerY, ring.r, 0, Math.PI * 2);
    ctx.fillStyle = ring.color;
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,40,70,0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(SHEET.teeX, SHEET.centerY, 4, 0, Math.PI * 2);
  ctx.fillStyle = '#14263f';
  ctx.fill();
  ctx.fillStyle = 'rgba(20,40,70,0.8)';
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE HOUSE', SHEET.teeX, SHEET.centerY - SHEET.houseR - 12);
}

// The frosty streak the brooms leave: wide, pale, with brush stripes.
function drawBrushTrail(ctx, points) {
  if (!points || points.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 1; i < points.length; i++) {
    const p = points[i], q = points[i - 1];
    const fade = i / points.length;
    ctx.strokeStyle = 'rgba(96,168,232,' + (0.28 + fade * 0.42) + ')';
    ctx.lineWidth = 34;
    ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(p.x, p.y); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.35 + fade * 0.55) + ')';
    ctx.lineWidth = 20;
    ctx.setLineDash([3, 7]);
    ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(p.x, p.y); ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

function drawSlideTrail(ctx, stone) {
  if (!stone.trail || stone.trail.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 1; i < stone.trail.length; i++) {
    const p = stone.trail[i], q = stone.trail[i - 1];
    ctx.strokeStyle = 'rgba(70,125,185,' + (0.12 + 0.34 * (i / stone.trail.length)) + ')';
    ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(p.x, p.y); ctx.stroke();
  }
  ctx.restore();
}

function drawStone(ctx, stone, highlight) {
  const team = TEAMS[stone.team];
  ctx.save();
  ctx.translate(stone.x, stone.y);
  // Contact shadow.
  ctx.beginPath();
  ctx.ellipse(3, 6, STONE_R + 2, STONE_R * 0.82, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(15,35,60,0.30)';
  ctx.fill();
  // Granite body.
  const body = ctx.createRadialGradient(-6, -7, 3, 0, 0, STONE_R + 2);
  body.addColorStop(0, '#9fb2c4');
  body.addColorStop(0.55, '#5d7186');
  body.addColorStop(1, '#33465c');
  ctx.beginPath();
  ctx.arc(0, 0, STONE_R, 0, Math.PI * 2);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = '#1d2c3f'; ctx.lineWidth = 2; ctx.stroke();
  // Running band.
  ctx.beginPath();
  ctx.arc(0, 0, STONE_R - 4.5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(220,235,248,0.55)'; ctx.lineWidth = 2.5; ctx.stroke();
  // Team handle, rotated with the stone so curl rotation is visible.
  ctx.rotate(stone.angle);
  ctx.fillStyle = team.main;
  roundRectPath(ctx, -11, -5.5, 22, 11, 5.5); ctx.fill();
  ctx.strokeStyle = team.dark; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = team.light;
  roundRectPath(ctx, -11, -5.5, 22, 4.5, 2.5); ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, 3.4, 0, Math.PI * 2);
  ctx.fillStyle = '#eef6fd'; ctx.fill();
  ctx.strokeStyle = team.dark; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.restore();
  if (highlight) {
    ctx.beginPath();
    ctx.arc(stone.x, stone.y, STONE_R + 6 + Math.sin(performance.now() / 220) * 1.6, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,214,64,0.95)';
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 6]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

// The broom: head sweeping side to side just ahead of the running stone.
function drawBrush(ctx, stone, sweeping, timeMs) {
  if (!stone || !sweeping) return;
  const speed = stoneSpeed(stone) || 1;
  const ux = stone.vx / speed, uy = stone.vy / speed;
  const sway = Math.sin(timeMs / 55) * 15;
  const bx = stone.x + ux * (STONE_R + 17) + -uy * sway;
  const by = stone.y + uy * (STONE_R + 17) + ux * sway;
  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(Math.atan2(uy, ux) + Math.PI / 2);
  // Frost spray.
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 7; i++) {
    const fx = -18 + i * 6, fy = 8 + (i % 3) * 4;
    ctx.beginPath(); ctx.arc(fx, fy, 3.2, 0, Math.PI * 2); ctx.fill();
  }
  // Brush head with bristles.
  ctx.fillStyle = '#f2b705';
  roundRectPath(ctx, -21, -6, 42, 11, 4); ctx.fill();
  ctx.strokeStyle = '#8a6500'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.strokeStyle = 'rgba(90,65,10,0.8)'; ctx.lineWidth = 1.4;
  for (let x = -19; x <= 19; x += 4) {
    ctx.beginPath(); ctx.moveTo(x, -6); ctx.lineTo(x + 1.5, -13); ctx.stroke();
  }
  // Handle trailing back over the stone, toward the sweepers.
  ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(-12, 62); ctx.stroke();
  ctx.restore();
}

function drawAimGuide(ctx, game) {
  if (game.phase !== 'aim' && game.phase !== 'charging' && game.phase !== 'aiAim') return;
  const stone = game.currentStone;
  if (!stone) return;
  // Predicted curling path: simulate the same physics, draw dotted.
  const ghost = makeStone(stone.team, stone.x, stone.y);
  const weight = game.phase === 'aiAim' ? game.aiPlanWeight : game.displayWeight();
  deliverStone(ghost, game.aimAngle, weight, game.curlDir);
  const others = game.stones.filter((s) => s !== stone && !s.out)
    .map((s) => { const c = makeStone(s.team, s.x, s.y); c.delivered = true; return c; });
  const sim = [ghost, ...others];
  const points = [];
  for (let step = 0; step < 420 && ghost.moving; step++) {
    stepPhysics(sim, ghost, false, 1 / 60);
    if (step % 7 === 0) points.push({ x: ghost.x, y: ghost.y });
    if (ghost.x > SHEET.right || ghost.y < SHEET.top || ghost.y > SHEET.bottom) break;
  }
  ctx.save();
  points.forEach((p, i) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 5 - i * 0.03, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(15,55,110,' + clamp(0.9 - i * 0.012, 0.25, 0.9) + ')';
    ctx.fill();
  });
  // Resting ghost where the stone would finish.
  ctx.beginPath();
  ctx.arc(ghost.x, ghost.y, STONE_R, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(20,60,110,0.75)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([6, 5]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function drawWeightMeter(ctx, game) {
  const x = 56, y = 702, w = 560, h = 32;
  ctx.fillStyle = 'rgba(10,24,44,0.88)';
  roundRectPath(ctx, x - 8, y - 30, w + 16, h + 58, 10); ctx.fill();
  ctx.strokeStyle = '#33517a'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#cfe4ff';
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  const label = game.phase === 'aim' || game.phase === 'charging'
    ? 'WEIGHT — hold mouse / SPACE, release to deliver'
    : 'WEIGHT';
  ctx.fillText(label, x, y - 9);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#3fa7d6');
  grad.addColorStop(0.55, '#57cc7a');
  grad.addColorStop(0.8, '#f2b705');
  grad.addColorStop(1, '#d7263d');
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  roundRectPath(ctx, x, y, w, h, 7); ctx.fill();
  const frac = clamp((game.displayWeight() - PHYSICS.minWeight) /
    (PHYSICS.maxWeight - PHYSICS.minWeight), 0, 1);
  ctx.save();
  roundRectPath(ctx, x, y, w, h, 7); ctx.clip();
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w * frac, h);
  ctx.restore();
  // Draw / take-out guide marks.
  const marks = [
    { weight: weightForDistance(SHEET.teeX - SHEET.hackX, 0), text: 'DRAW' },
    { weight: weightForDistance(SHEET.teeX - SHEET.hackX, 215), text: 'TAKE-OUT' },
  ];
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (const mark of marks) {
    const mx = x + w * clamp((mark.weight - PHYSICS.minWeight) /
      (PHYSICS.maxWeight - PHYSICS.minWeight), 0, 1);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(mx, y - 3); ctx.lineTo(mx, y + h + 3); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(mark.text, mx, y + h + 20);
  }
}

function drawHammerIcon(ctx, x, y, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.6);
  ctx.fillStyle = '#a9743c';
  roundRectPath(ctx, -3, -2, 6, 24, 3); ctx.fill();
  ctx.fillStyle = color;
  roundRectPath(ctx, -13, -13, 26, 12, 3); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.restore();
}

function drawScoreboard(ctx, game) {
  ctx.fillStyle = 'rgba(8,20,38,0.92)';
  roundRectPath(ctx, 40, 14, 1200, 104, 14); ctx.fill();
  ctx.strokeStyle = '#33517a'; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillText('BUTTON & BROOM', 62, 52);
  ctx.fillStyle = '#8fb6dd';
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillText('CURLING CLUB — RED (you) vs YELLOW', 62, 78);

  // End + hammer, big and unmissable.
  ctx.fillStyle = '#10233c';
  roundRectPath(ctx, 520, 28, 300, 76, 10); ctx.fill();
  ctx.strokeStyle = '#f2b705'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 27px system-ui, sans-serif';
  ctx.fillText('END ' + game.end + ' / ' + game.totalEnds, 670, 60);
  const hammer = TEAMS[game.hammerTeam];
  ctx.fillStyle = hammer.main;
  ctx.font = '900 21px system-ui, sans-serif';
  ctx.fillText('HAMMER: ' + hammer.name, 684, 90);
  drawHammerIcon(ctx, 556, 76, hammer.main);

  // Per-end score table.
  const tx = 842, ty = 28, cellW = 52, cellH = 24;
  const cols = game.totalEnds + 1;
  ctx.font = '800 15px system-ui, sans-serif';
  for (let c = 0; c < cols; c++) {
    const cx = tx + c * cellW;
    ctx.fillStyle = c === cols - 1 ? '#f2b705' : '#33517a';
    roundRectPath(ctx, cx, ty, cellW - 4, cellH, 5); ctx.fill();
    ctx.fillStyle = c === cols - 1 ? '#14263f' : '#cfe4ff';
    ctx.fillText(c === cols - 1 ? 'TOTAL' : 'E' + (c + 1), cx + (cellW - 4) / 2, ty + 17);
  }
  ['red', 'yellow'].forEach((team, row) => {
    const ry = ty + cellH + 4 + row * (cellH + 4);
    for (let c = 0; c < cols; c++) {
      const cx = tx + c * cellW;
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      roundRectPath(ctx, cx, ry, cellW - 4, cellH, 5); ctx.fill();
      ctx.fillStyle = TEAMS[team].main;
      ctx.font = '900 17px system-ui, sans-serif';
      const value = c === cols - 1 ? game.totalScore[team]
        : (game.endScores[c] && game.endScores[c].team === team ? game.endScores[c].points
          : (game.endScores[c] ? 0 : '·'));
      ctx.fillText(String(value), cx + (cellW - 4) / 2, ry + 18);
    }
    ctx.fillStyle = TEAMS[team].main;
    ctx.beginPath(); ctx.arc(tx - 14, ry + cellH / 2, 8, 0, Math.PI * 2); ctx.fill();
  });
}

function drawMessageBar(ctx, game) {
  const x = 640, y = 706, w = 600, h = 78;
  ctx.fillStyle = 'rgba(10,24,44,0.88)';
  roundRectPath(ctx, x, y - 30, w, h + 22, 10); ctx.fill();
  ctx.strokeStyle = '#33517a'; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe27a';
  ctx.font = '900 21px system-ui, sans-serif';
  ctx.fillText(game.message, x + 18, y + 2);
  ctx.fillStyle = '#cfe4ff';
  ctx.font = '600 15.5px system-ui, sans-serif';
  game.helpLines.forEach((line, i) => ctx.fillText(line, x + 18, y + 28 + i * 21));
}

function drawBanner(ctx, title, subtitle, color) {
  ctx.save();
  ctx.fillStyle = 'rgba(6,16,30,0.34)';
  ctx.fillRect(SHEET.left, SHEET.top, SHEET.right - SHEET.left, SHEET.bottom - SHEET.top);
  const w = 600, h = 150, x = 150, y = SHEET.centerY - h / 2;
  ctx.fillStyle = 'rgba(8,20,38,0.95)';
  roundRectPath(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.font = '900 46px system-ui, sans-serif';
  ctx.fillText(title, x + w / 2, y + 66);
  ctx.fillStyle = '#e8f2fc';
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillText(subtitle, x + w / 2, y + 108);
  ctx.restore();
}

function renderGame(ctx, game, timeMs) {
  drawArena(ctx, game);
  drawSheet(ctx);
  drawBrushTrail(ctx, game.brushTrail);
  for (const stone of game.stones) if (!stone.out) drawSlideTrail(ctx, stone);
  drawAimGuide(ctx, game);
  const counting = game.phase === 'endScore' || game.phase === 'matchOver'
    ? scoreEnd(game.stones).counting : [];
  for (const stone of game.stones) {
    if (!stone.out) drawStone(ctx, stone, counting.includes(stone));
  }
  if (game.currentStone && (game.phase === 'aim' || game.phase === 'charging' || game.phase === 'aiAim')) {
    drawStone(ctx, game.currentStone, false);
  }
  drawBrush(ctx, game.runningStone, game.sweeping, timeMs);
  drawScoreboard(ctx, game);
  drawWeightMeter(ctx, game);
  drawMessageBar(ctx, game);
  if (game.banner) drawBanner(ctx, game.banner.title, game.banner.subtitle, game.banner.color);
}
