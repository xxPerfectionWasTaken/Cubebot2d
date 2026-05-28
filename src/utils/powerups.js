import { GAME_CONFIG } from '../data/gameConfig';

export function createPowerUp(canvas) {
  const types = GAME_CONFIG.powerUpTypes;
  const t = types[Math.floor(Math.random() * types.length)];
  const groundY = canvas.height - 60;
  const yOptions = [groundY - 80, groundY - 120, groundY - 50];
  return {
    ...t,
    x: canvas.width + 20,
    y: yOptions[Math.floor(Math.random() * yOptions.length)],
  };
}

export function drawPowerUp(ctx, p, frame) {
  const { x, y, color } = p;
  const bob = Math.sin(frame * 0.07) * 4;
  const scale = 1 + Math.sin(frame * 0.1) * 0.06;
  const size = 28;

  ctx.save();
  ctx.translate(x + size / 2, y + size / 2 + bob);
  ctx.scale(scale, scale);

  // Glow
  ctx.shadowColor = color;
  ctx.shadowBlur = 20;

  // Outer ring
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.globalAlpha = 0.6 + Math.sin(frame * 0.08) * 0.3;
  ctx.beginPath();
  ctx.arc(0, 0, size / 2 + 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Inner circle
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, size / 2);
  grad.addColorStop(0, color + 'ff');
  grad.addColorStop(1, color + '44');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
  ctx.fill();

  // Icon
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const icons = { shield: '🛡', x2: '×2', slow: '❄' };
  ctx.fillText(icons[p.type] || '?', 0, 1);

  ctx.restore();
}
