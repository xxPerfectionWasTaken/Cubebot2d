import { GAME_CONFIG } from '../data/gameConfig';

export function createObstacle(canvas, score) {
  const types = GAME_CONFIG.obstacleTypes;
  // More variety as score increases
  const available = score > 200 ? types : score > 80 ? types.slice(0, 5) : types.slice(0, 4);
  const t = available[Math.floor(Math.random() * available.length)];
  const groundY = canvas.height - 60;

  const flyH = t.flying ? groundY - t.h - (60 + Math.random() * 50) : groundY - t.h;

  return {
    ...t,
    x: canvas.width + 20,
    y: flyH,
    wobble: 0,
  };
}

export function drawObstacle(ctx, o, frame) {
  ctx.save();
  ctx.shadowColor = o.color;
  ctx.shadowBlur = 8;

  if (o.type === 'cactus') {
    drawCactus(ctx, o);
  } else if (o.type === 'rock') {
    drawRock(ctx, o);
  } else if (o.type === 'spike') {
    drawSpike(ctx, o);
  } else if (o.type === 'tall') {
    drawTall(ctx, o);
  } else if (o.type === 'wide') {
    drawWide(ctx, o);
  } else if (o.type === 'flying') {
    const yOff = Math.sin(frame * 0.05) * 8;
    drawFlying(ctx, { ...o, y: o.y + yOff });
  }

  ctx.restore();
}

function drawCactus(ctx, o) {
  const { x, y, w, h, color, accent } = o;
  ctx.fillStyle = color;
  // Main trunk
  roundRect(ctx, x + w * 0.3, y, w * 0.4, h, 6);
  ctx.fill();
  // Arms
  ctx.fillStyle = accent;
  roundRect(ctx, x, y + h * 0.3, w * 0.35, h * 0.25, 4);
  ctx.fill();
  roundRect(ctx, x + w * 0.65, y + h * 0.45, w * 0.35, h * 0.2, 4);
  ctx.fill();
  // Tips
  ctx.fillStyle = color;
  roundRect(ctx, x, y + h * 0.15, w * 0.14, h * 0.2, 3);
  ctx.fill();
  roundRect(ctx, x + w * 0.86, y + h * 0.3, w * 0.14, h * 0.18, 3);
  ctx.fill();
}

function drawRock(ctx, o) {
  const { x, y, w, h, color } = o;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.5, y);
  ctx.lineTo(x + w, y + h * 0.4);
  ctx.lineTo(x + w * 0.9, y + h);
  ctx.lineTo(x + w * 0.1, y + h);
  ctx.lineTo(x, y + h * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.3, y + h * 0.15);
  ctx.lineTo(x + w * 0.6, y + h * 0.1);
  ctx.lineTo(x + w * 0.5, y + h * 0.4);
  ctx.closePath();
  ctx.fill();
}

function drawSpike(ctx, o) {
  const { x, y, w, h, color, accent } = o;
  const count = 3;
  const sw = w / count;
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = i % 2 === 0 ? color : accent;
    ctx.beginPath();
    ctx.moveTo(x + i * sw, y + h);
    ctx.lineTo(x + (i + 0.5) * sw, y);
    ctx.lineTo(x + (i + 1) * sw, y + h);
    ctx.closePath();
    ctx.fill();
  }
}

function drawTall(ctx, o) {
  const { x, y, w, h, color, accent } = o;
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, color);
  g.addColorStop(1, accent);
  ctx.fillStyle = g;
  roundRect(ctx, x, y, w, h, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  roundRect(ctx, x + 4, y + 6, w - 8, 8, 3);
  ctx.fill();
}

function drawWide(ctx, o) {
  const { x, y, w, h, color, accent } = o;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, color);
  g.addColorStop(1, accent);
  ctx.fillStyle = g;
  roundRect(ctx, x, y, w, h, 6);
  ctx.fill();
  for (let i = 1; i < 4; i++) {
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    roundRect(ctx, x + (w / 4) * i - 1, y + 4, 2, h - 8, 1);
    ctx.fill();
  }
}

function drawFlying(ctx, o) {
  const { x, y, w, h, color, accent } = o;
  // UFO shape
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h * 0.7, w / 2, h * 0.35, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h * 0.45, w * 0.35, h * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.4, y + h * 0.38, w * 0.1, h * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Glow lights
  const lights = ['#f87171', '#fbbf24', '#34d399'];
  lights.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(x + w * 0.25 + i * (w * 0.25), y + h * 0.75, 3, 0, Math.PI * 2);
    ctx.fill();
  });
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
