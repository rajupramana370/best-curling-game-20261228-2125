// Mouse and keyboard controls: move to aim, hold and release to set the
// weight and deliver, hold again (or SPACE) to sweep the running stone.
// Q / E choose the curl direction, arrows fine-aim, R restarts the end,
// N starts a new match, D cycles difficulty, M mutes.

function attachInput(canvas, game) {
  function toStage(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (STAGE_W / rect.width),
      y: (event.clientY - rect.top) * (STAGE_H / rect.height),
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toStage(event);
    game.mouse.x = p.x; game.mouse.y = p.y;
    if (game.phase === 'aim') {
      game.aimAngle = clamp(Math.atan2(p.y - SHEET.centerY, Math.max(60, p.x - SHEET.hackX)), -0.32, 0.32);
    }
  });

  canvas.addEventListener('mousedown', (event) => {
    rinkAudio.ensure();
    if (game.phase === 'aim') game.beginCharge();
    else if (game.phase === 'sliding') game.sweepHeld = true;
    else game.advance();
    event.preventDefault();
  });
  window.addEventListener('mouseup', () => {
    if (game.phase === 'charging') game.releaseDelivery();
    game.sweepHeld = false;
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    rinkAudio.ensure();
    if (key === ' ') {
      event.preventDefault();
      if (event.repeat) return;
      if (game.phase === 'aim') game.beginCharge();
      else if (game.phase === 'sliding') game.sweepHeld = true;
      else game.advance();
    } else if (key === 'q' || key === 'a') {
      game.curlDir = -1;
      game.flashCurl();
    } else if (key === 'e' || key === 'd' && event.shiftKey) {
      game.curlDir = 1;
      game.flashCurl();
    } else if (key === 'arrowup') {
      event.preventDefault();
      if (game.phase === 'aim') game.aimAngle = clamp(game.aimAngle - 0.0035, -0.32, 0.32);
    } else if (key === 'arrowdown') {
      event.preventDefault();
      if (game.phase === 'aim') game.aimAngle = clamp(game.aimAngle + 0.0035, -0.32, 0.32);
    } else if (key === 'arrowleft' || key === 'arrowright') {
      event.preventDefault();
      if (game.phase === 'aim') {
        game.aimNudge = clamp(game.aimNudge + (key === 'arrowright' ? 4 : -4), -60, 60);
      }
    } else if (key === 'r') {
      game.restartEnd();
    } else if (key === 'n') {
      game.newMatch();
    } else if (key === 'd') {
      game.cycleDifficulty();
    } else if (key === 'm') {
      game.message = rinkAudio.toggleMute() ? 'Sound off.' : 'Sound on.';
    }
  });

  window.addEventListener('keyup', (event) => {
    if (event.key === ' ') {
      if (game.phase === 'charging') game.releaseDelivery();
      game.sweepHeld = false;
    }
  });
}
