import { GAME_CONFIG } from '../data/gameConfig';

export function createPlayer(canvas) {
  const groundY = canvas.height - 60;
  const p = {
    x: 80,
    y: groundY - GAME_CONFIG.playerH,
    w: GAME_CONFIG.playerW,
    h: GAME_CONFIG.playerH,
    vy: 0,
    grounded: true,
    jumpsLeft: 2,
    sliding: false,
    hasShield: false,
    slideTimer: 0,
    groundY,
    trailPositions: [],
  };

  p.jump = () => {
    if (p.jumpsLeft > 0) {
      p.vy = GAME_CONFIG.jumpForce * (p.jumpsLeft === 2 ? 1 : 0.85);
      p.jumpsLeft--;
      p.grounded = false;
      p.sliding = false;
    }
  };

  p.slide = (active) => {
    if (active && p.grounded) {
      p.sliding = true;
      p.slideTimer = 40;
    } else if (!active) {
      p.sliding = false;
    }
  };

  return p;
}

export function updatePlayer(p, canvas, dt) {
  const groundY = canvas.height - 60;
  p.groundY = groundY;

  // Record trail
  p.trailPositions.unshift({ x: p.x, y: p.y, sliding: p.sliding });
  if (p.trailPositions.length > 6) p.trailPositions.pop();

  // Gravity
  p.vy += GAME_CONFIG.gravity * dt;
  p.y += p.vy * dt;

  const standH = p.h;
  const floorY = groundY - standH;

  if (p.y >= floorY) {
    p.y = floorY;
    p.vy = 0;
    p.grounded = true;
    p.jumpsLeft = 2;
  } else {
    p.grounded = false;
  }

  if (p.sliding) {
    p.slideTimer -= dt;
    if (p.slideTimer <= 0) p.sliding = false;
  }
}

export function drawPlayer(ctx, p, frame, invincible) {
  const { x, y, w, h, sliding, hasShield, trailPositions } = p;
  const drawH = sliding ? h * 0.55 : h;
  const drawY = sliding ? y + h * 0.45 : y;

  // Draw trail
  trailPositions.forEach((t, i) => {
    const alpha = (1 - i / 6) * 0.3;
    const th = t.sliding ? h * 0.55 : h;
    const ty = t.sliding ? t.y + h * 0.45 : t.y;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#7c3aed';
    const r = 8;
    roundRect(ctx, t.x - 2, ty, w + 4, th, r);
    ctx.fill();
    ctx.restore();
  });

  if (invincible > 0 && Math.floor(invincible / 4) % 2 === 0) return;

  ctx.save();

  // Glow
  ctx.shadowColor = '#a78bfa';
  ctx.shadowBlur = 12;

  // Body
  const grad = ctx.createLinearGradient(x, drawY, x + w, drawY + drawH);
  grad.addColorStop(0, '#c4b5fd');
  grad.addColorStop(1, '#7c3aed');
  ctx.fillStyle = grad;
  roundRect(ctx, x, drawY, w, drawH, 8);
  ctx.fill();

  // Visor
  ctx.fillStyle = '#1e1b4b';
  if (!sliding) {
    roundRect(ctx, x + 6, drawY + 8, w - 12, 12, 4);
    ctx.fill();
    // Visor glow
    ctx.fillStyle = '#818cf8';
    ctx.globalAlpha = 0.7;
    roundRect(ctx, x + 8, drawY + 10, 6, 6, 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Legs animation
  if (!sliding) {
    const legAnim = Math.sin(frame * 0.3) * 5;
    ctx.fillStyle = '#5b21b6';
    roundRect(ctx, x + 4, drawY + drawH - 12, 10, 12 + legAnim * 0.3, 4);
    ctx.fill();
    roundRect(ctx, x + w - 14, drawY + drawH - 12, 10, 12 - legAnim * 0.3, 4);
    ctx.fill();
  }

  // Shield
  if (hasShield) {
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.6 + Math.sin(frame * 0.1) * 0.3;
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.arc(x + w / 2, drawY + drawH / 2, Math.max(w, drawH) / 2 + 8, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
