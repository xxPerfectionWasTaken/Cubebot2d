import { useEffect, useRef, useState } from 'react';
import { GAME_CONFIG } from '../data/gameConfig';
import { drawBackground, drawGround } from '../utils/drawHelpers';
import { createObstacle, drawObstacle } from '../utils/obstacles';
import { createPowerUp, drawPowerUp } from '../utils/powerups';
import { createPlayer, drawPlayer, updatePlayer } from '../utils/player';

export default function Game({ onGameOver }) {
  const canvasRef = useRef(null);
  const stateRef = useRef(null);
  const rafRef = useRef(null);
  const [uiScore, setUiScore] = useState(0);
  const [activePowerUp, setActivePowerUp] = useState(null);
  const [lives, setLives] = useState(GAME_CONFIG.startLives);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      canvas.width = Math.min(window.innerWidth, 900);
      canvas.height = 320;
    };
    resize();
    window.addEventListener('resize', resize);

    // Init game state
    const gs = {
      player: createPlayer(canvas),
      obstacles: [],
      powerUps: [],
      score: 0,
      speed: GAME_CONFIG.initialSpeed,
      frame: 0,
      obstacleTimer: 0,
      powerUpTimer: 0,
      lives: GAME_CONFIG.startLives,
      invincible: 0,
      activePowerUp: null,
      powerUpTimer2: 0,
      bgOffset: 0,
      particles: [],
      running: true,
      lastTime: performance.now(),
    };
    stateRef.current = gs;

    const handleKey = (e) => {
      if (['Space','ArrowUp','KeyW'].includes(e.code)) { e.preventDefault(); gs.player.jump(); }
      if (['ArrowDown','KeyS'].includes(e.code)) { e.preventDefault(); gs.player.slide(true); }
    };
    const handleKeyUp = (e) => {
      if (['ArrowDown','KeyS'].includes(e.code)) gs.player.slide(false);
    };
    const handleTouch = (e) => { e.preventDefault(); gs.player.jump(); };
    window.addEventListener('keydown', handleKey);
    window.addEventListener('keyup', handleKeyUp);
    canvas.addEventListener('touchstart', handleTouch, { passive: false });

    const loop = (now) => {
      if (!gs.running) return;
      const dt = Math.min((now - gs.lastTime) / 16.67, 3);
      gs.lastTime = now;

      // Speed increase
      gs.speed = GAME_CONFIG.initialSpeed + gs.score * 0.004;
      if (gs.speed > GAME_CONFIG.maxSpeed) gs.speed = GAME_CONFIG.maxSpeed;

      // Update player
      updatePlayer(gs.player, canvas, dt);

      // Spawn obstacles
      gs.obstacleTimer += dt;
      const spawnRate = Math.max(60, 120 - gs.score * 0.05);
      if (gs.obstacleTimer > spawnRate) {
        gs.obstacles.push(createObstacle(canvas, gs.score));
        gs.obstacleTimer = 0;
      }

      // Spawn power-ups
      gs.powerUpTimer += dt;
      if (gs.powerUpTimer > 300) {
        gs.powerUps.push(createPowerUp(canvas));
        gs.powerUpTimer = 0;
      }

      // Move obstacles
      gs.obstacles = gs.obstacles.filter(o => {
        o.x -= gs.speed * dt;
        return o.x + o.w > -10;
      });

      // Move power-ups
      gs.powerUps = gs.powerUps.filter(p => {
        p.x -= gs.speed * dt;
        return p.x + 30 > -10;
      });

      // Update particles
      gs.particles = gs.particles.filter(p => {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 0.2 * dt;
        p.life -= dt; p.alpha = Math.max(0, p.life / p.maxLife);
        return p.life > 0;
      });

      // Collision - obstacles
      const px = gs.player.x, py = gs.player.y;
      const pw = gs.player.sliding ? gs.player.w : gs.player.w;
      const ph = gs.player.sliding ? gs.player.h * 0.55 : gs.player.h;
      const py2 = gs.player.sliding ? py + gs.player.h * 0.45 : py;

      if (gs.invincible <= 0) {
        for (const o of gs.obstacles) {
          if (px + 6 < o.x + o.w - 4 && px + pw - 6 > o.x + 4 && py2 + 4 < o.y + o.h - 4 && py2 + ph - 4 > o.y + 4) {
            // Hit!
            gs.lives -= 1;
            setLives(gs.lives);
            gs.invincible = 90;
            spawnParticles(gs, px + pw / 2, py2 + ph / 2, '#f87171', 12);
            if (gs.lives <= 0) {
              gs.running = false;
              onGameOver(Math.floor(gs.score));
              return;
            }
            break;
          }
        }
      } else {
        gs.invincible -= dt;
      }

      // Collision - power-ups
      gs.powerUps = gs.powerUps.filter(p => {
        const hit = px + 6 < p.x + 28 && px + pw - 6 > p.x && py + 4 < p.y + 28 && py + ph - 4 > p.y;
        if (hit) {
          applyPowerUp(gs, p.type, setActivePowerUp);
          spawnParticles(gs, p.x + 15, p.y + 15, p.color, 10);
          return false;
        }
        return true;
      });

      // Score
      gs.score += 0.08 * dt * (gs.activePowerUp === 'x2' ? 2 : 1);
      setUiScore(Math.floor(gs.score));

      // Power-up timer
      if (gs.activePowerUp) {
        gs.powerUpTimer2 -= dt;
        if (gs.powerUpTimer2 <= 0) {
          gs.activePowerUp = null;
          setActivePowerUp(null);
          gs.player.hasShield = false;
        }
      }

      gs.bgOffset += gs.speed * 0.3 * dt;
      gs.frame++;

      // Draw
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawBackground(ctx, canvas, gs.bgOffset);
      drawGround(ctx, canvas);

      // Draw power-ups
      gs.powerUps.forEach(p => drawPowerUp(ctx, p, gs.frame));

      // Draw obstacles
      gs.obstacles.forEach(o => drawObstacle(ctx, o, gs.frame));

      // Draw particles
      gs.particles.forEach(p => {
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Draw player
      drawPlayer(ctx, gs.player, gs.frame, gs.invincible);

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      gs.running = false;
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('keyup', handleKeyUp);
      canvas.removeEventListener('touchstart', handleTouch);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="relative w-full flex flex-col items-center select-none px-2">
      {/* HUD */}
      <div className="w-full max-w-[900px] flex items-center justify-between mb-3 px-1">
        <div className="flex gap-1">
          {Array.from({ length: GAME_CONFIG.startLives }).map((_, i) => (
            <span key={i} className={`text-2xl transition-all duration-300 ${i < lives ? 'opacity-100' : 'opacity-20 grayscale'}`}>❤️</span>
          ))}
        </div>
        <div className="text-center">
          <p className="text-gray-500 text-xs uppercase tracking-widest">Score</p>
          <p className="text-white font-black text-3xl leading-none">{uiScore}</p>
        </div>
        <div className="w-24 text-right">
          {activePowerUp && (
            <div className="inline-flex items-center gap-1.5 bg-gray-800/80 border border-gray-700 rounded-xl px-3 py-1.5 animate-pulse">
              <span className="text-lg">{activePowerUp === 'shield' ? '🛡️' : activePowerUp === 'x2' ? '✖️2' : activePowerUp === 'slow' ? '🐢' : '⚡'}</span>
              <span className="text-xs text-gray-300 font-medium capitalize">{activePowerUp}</span>
            </div>
          )}
        </div>
      </div>

      {/* Canvas */}
      <div className="relative w-full max-w-[900px] rounded-2xl overflow-hidden shadow-2xl shadow-violet-900/40 border border-gray-700/50">
        <canvas ref={canvasRef} className="block w-full" style={{ imageRendering: 'pixelated' }} />
      </div>

      <p className="text-gray-600 text-xs mt-3">SPACE/TAP to jump · ↓ to slide · Double jump available!</p>
    </div>
  );
}

function spawnParticles(gs, x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const speed = 2 + Math.random() * 3;
    gs.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2,
      color,
      size: 2 + Math.random() * 3,
      life: 30 + Math.random() * 20,
      maxLife: 50,
      alpha: 1,
    });
  }
}

function applyPowerUp(gs, type, setActivePowerUp) {
  gs.activePowerUp = type;
  gs.powerUpTimer2 = 180;
  setActivePowerUp(type);
  if (type === 'shield') {
    gs.player.hasShield = true;
    gs.lives = Math.min(gs.lives + 1, GAME_CONFIG.startLives);
  }
  if (type === 'slow') {
    gs.speed = Math.max(gs.speed * 0.6, GAME_CONFIG.initialSpeed);
  }
}
