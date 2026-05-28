export function drawBackground(ctx, canvas, bgOffset) {
  const { width, height } = canvas;

  // Deep space gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
  skyGrad.addColorStop(0, '#020011');
  skyGrad.addColorStop(0.6, '#0d0628');
  skyGrad.addColorStop(1, '#1a0a3a');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // Stars - static layer
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  const stars = [
    [20, 20], [80, 45], [150, 15], [230, 60], [310, 25], [400, 40],
    [470, 10], [550, 55], [620, 20], [700, 48], [780, 30], [850, 15],
    [50, 80], [160, 90], [270, 75], [380, 95], [490, 70], [600, 88],
    [710, 78], [820, 65], [130, 110], [260, 105], [390, 115], [520, 100],
  ];
  stars.forEach(([sx, sy]) => {
    ctx.beginPath();
    ctx.arc(((sx - bgOffset * 0.2) % width + width) % width, sy, 1.2, 0, Math.PI * 2);
    ctx.fill();
  });

  // Twinkling stars layer
  for (let i = 0; i < 15; i++) {
    const sx = ((i * 67 + 30 - bgOffset * 0.15) % width + width) % width;
    const sy = 20 + (i * 53) % (height * 0.55);
    const alpha = 0.3 + Math.abs(Math.sin(Date.now() * 0.001 + i)) * 0.5;
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Nebula blobs
  const nebulas = [
    { x: 100, y: 60, r: 80, color: 'rgba(124,58,237,0.06)' },
    { x: 400, y: 40, r: 100, color: 'rgba(217,70,239,0.05)' },
    { x: 700, y: 70, r: 90, color: 'rgba(99,102,241,0.06)' },
  ];
  nebulas.forEach(n => {
    const nx = ((n.x - bgOffset * 0.1) % width + width) % width;
    const g = ctx.createRadialGradient(nx, n.y, 0, nx, n.y, n.r);
    g.addColorStop(0, n.color);
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(nx, n.y, n.r, 0, Math.PI * 2);
    ctx.fill();
  });

  // Distant mountains / city silhouette
  const mOffset = (bgOffset * 0.4) % width;
  ctx.fillStyle = 'rgba(30,10,60,0.7)';
  const mountains = [
    [0, 180, 60, 140, 120, 180],
    [90, 180, 160, 115, 220, 180],
    [190, 180, 260, 130, 320, 180],
    [290, 180, 350, 105, 420, 180],
    [380, 180, 450, 125, 510, 180],
    [480, 180, 550, 118, 610, 180],
    [570, 180, 640, 138, 700, 180],
    [660, 180, 730, 110, 790, 180],
    [750, 180, 820, 130, 880, 180],
    [840, 180, 910, 150, 960, 180],
  ];
  mountains.forEach(([x1, y1, x2, y2, x3, y3]) => {
    const ox = x1 - mOffset;
    ctx.beginPath();
    ctx.moveTo(((ox % width) + width) % width, y1);
    ctx.lineTo(((ox + (x2 - x1)) % width + width) % width, y2);
    ctx.lineTo(((ox + (x3 - x1)) % width + width) % width, y3);
    ctx.closePath();
    ctx.fill();
  });

  // Grid lines on ground area
  ctx.strokeStyle = 'rgba(139,92,246,0.08)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < width; gx += 60) {
    const lineX = ((gx - bgOffset * 1.5) % width + width) % width;
    ctx.beginPath();
    ctx.moveTo(lineX, height * 0.6);
    ctx.lineTo(lineX - 20, height);
    ctx.stroke();
  }
}

export function drawGround(ctx, canvas) {
  const { width, height } = canvas;
  const groundY = height - 60;

  // Ground gradient
  const gg = ctx.createLinearGradient(0, groundY, 0, height);
  gg.addColorStop(0, '#2e1065');
  gg.addColorStop(0.3, '#1e1b4b');
  gg.addColorStop(1, '#0f0a1a');
  ctx.fillStyle = gg;
  ctx.fillRect(0, groundY, width, height - groundY);

  // Ground top glow line
  const lineGrad = ctx.createLinearGradient(0, groundY, width, groundY);
  lineGrad.addColorStop(0, 'transparent');
  lineGrad.addColorStop(0.3, '#a78bfa');
  lineGrad.addColorStop(0.7, '#7c3aed');
  lineGrad.addColorStop(1, 'transparent');
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth = 2;
  ctx.shadowColor = '#a78bfa';
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(width, groundY);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Secondary glow line
  ctx.strokeStyle = 'rgba(167,139,250,0.2)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, groundY + 3);
  ctx.lineTo(width, groundY + 3);
  ctx.stroke();
}
