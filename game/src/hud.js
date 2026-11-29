// hud.js — health bars, timer, round pips and every full-screen state:
// title, round banner, K.O. and match-winner screens.

import { VIEW_W } from './config.js';

function bar(ctx, x, y, w, h, frac, fill, flip) {
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  ctx.fillStyle = '#3a0d0d';
  ctx.fillRect(x, y, w, h);
  const fw = Math.max(0, w * frac);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, fill);
  grad.addColorStop(1, '#ffe08a');
  ctx.fillStyle = grad;
  if (flip) ctx.fillRect(x + w - fw, y, fw, h);
  else ctx.fillRect(x, y, fw, h);
  ctx.strokeStyle = '#f5e9c8';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 3, y - 3, w + 6, h + 6);
}

export function drawHud(ctx, game) {
  const { fighters } = game;
  const p1 = fighters[0];
  const p2 = fighters[1];
  const barW = 470;
  const barY = 34;

  // Names + titles.
  ctx.textAlign = 'left';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillStyle = '#ffd9a0';
  ctx.fillText(p1.def.name, 40, 26);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#bfeaff';
  ctx.fillText(p2.def.name, VIEW_W - 40, 26);

  // Health bars (P1 drains right-to-left visually from the right edge).
  bar(ctx, 40, barY, barW, 26, p1.hp / p1.maxHp, '#ff5a2a', false);
  bar(ctx, VIEW_W - 40 - barW, barY, barW, 26, p2.hp / p2.maxHp, '#2fa8d8', true);

  // Special meters.
  bar(ctx, 40, barY + 34, barW, 10, p1.meter / 100, '#ffb347', false);
  bar(ctx, VIEW_W - 40 - barW, barY + 34, barW, 10, p2.meter / 100, '#4fd2ff', true);
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd9a0';
  ctx.fillText(p1.def.specialName + (p1.meter >= 50 ? ' — READY (H)' : ''), 40, barY + 58);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#bfeaff';
  ctx.fillText(p2.def.specialName + (p2.meter >= 50 ? ' — READY (;)' : ''), VIEW_W - 40, barY + 58);

  // Timer.
  const t = Math.max(0, Math.ceil(game.timer));
  ctx.fillStyle = '#1d1426';
  ctx.beginPath();
  ctx.arc(VIEW_W / 2, 56, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f5e9c8';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = t <= 10 ? '#ff5a4a' : '#fff3d6';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(t), VIEW_W / 2, 68);

  // Round pips.
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < p1.wins ? '#ffb347' : 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.arc(560 + i * 24, 104, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i < p2.wins ? '#4fd2ff' : 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.arc(696 + i * 24, 104, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillStyle = '#f5e9c8';
  ctx.fillText('ROUND ' + game.round, VIEW_W / 2, 128);
}

export function drawTitle(ctx, game, t) {
  ctx.fillStyle = 'rgba(10, 6, 20, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, 720);
  ctx.textAlign = 'center';
  const bob = Math.sin(t * 0.05) * 6;
  ctx.font = 'bold 92px system-ui, sans-serif';
  const grad = ctx.createLinearGradient(300, 150, 980, 260);
  grad.addColorStop(0, '#ffb347');
  grad.addColorStop(0.5, '#fff3d6');
  grad.addColorStop(1, '#4fd2ff');
  ctx.fillStyle = grad;
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.lineWidth = 8;
  ctx.strokeText('EMBER & FROST', 640, 200 + bob);
  ctx.fillText('EMBER & FROST', 640, 200 + bob);
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillStyle = '#ffd9a0';
  ctx.fillText('— Duel of the Twin Peaks —', 640, 250 + bob);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillStyle = '#f5e9c8';
  ctx.fillText('Two warriors. One arena. Best of three rounds.', 640, 292 + bob);

  // Versus panel.
  ctx.fillStyle = 'rgba(20, 12, 32, 0.8)';
  ctx.fillRect(340, 330, 600, 150);
  ctx.strokeStyle = '#f5e9c8';
  ctx.lineWidth = 2;
  ctx.strokeRect(340, 330, 600, 150);
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillStyle = '#ff8a3d';
  ctx.textAlign = 'left';
  ctx.fillText('IGNIS', 370, 388);
  ctx.fillStyle = '#4fd2ff';
  ctx.textAlign = 'right';
  ctx.fillText('GLACIA', 910, 388);
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillStyle = '#fff3d6';
  ctx.textAlign = 'center';
  ctx.fillText('VS', 640, 392);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#d8c9a8';
  ctx.textAlign = 'center';
  ctx.fillText('Blade of the Ember Peak', 490, 420);
  ctx.fillText('Spear of the Frost Peak', 790, 420);
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillText('P1: A/D move · W jump · S block · F punch · G kick · H special', 640, 452);

  ctx.font = '17px system-ui, sans-serif';
  ctx.fillText('P2: ←/→ move · ↑ jump · ↓ block · K punch · L kick · ; special', 640, 512);
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillStyle = Math.floor(t / 30) % 2 === 0 ? '#fff3d6' : '#ffb347';
  ctx.fillText('Press ENTER or click to FIGHT', 640, 566);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#b8a888';
  ctx.fillText('M mute · P pause · R rematch after a match · C toggle CPU vs P2', 640, 600);
  ctx.fillText('First to win 2 rounds takes the duel. 60-second rounds.', 640, 626);
}

export function drawBanner(ctx, text, sub, t) {
  ctx.fillStyle = 'rgba(10, 6, 20, 0.45)';
  ctx.fillRect(0, 250, VIEW_W, 150);
  ctx.textAlign = 'center';
  ctx.font = 'bold 84px system-ui, sans-serif';
  const scale = 1 + Math.max(0, 0.25 - t / 240);
  ctx.save();
  ctx.translate(640, 330);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#fff3d6';
  ctx.strokeStyle = 'rgba(0,0,0,0.65)';
  ctx.lineWidth = 10;
  ctx.strokeText(text, 0, 0);
  ctx.fillText(text, 0, 0);
  ctx.restore();
  if (sub) {
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillStyle = '#ffd9a0';
    ctx.fillText(sub, 640, 372);
  }
}

export function drawKo(ctx, game) {
  const winner = game.matchWinner;
  ctx.fillStyle = 'rgba(10, 6, 20, 0.5)';
  ctx.fillRect(0, 0, VIEW_W, 720);
  ctx.textAlign = 'center';
  ctx.font = 'bold 110px system-ui, sans-serif';
  ctx.fillStyle = winner.def.id === 'ignis' ? '#ff8a3d' : '#4fd2ff';
  ctx.strokeStyle = 'rgba(0,0,0,0.7)';
  ctx.lineWidth = 12;
  ctx.strokeText('K.O.!', 640, 300);
  ctx.fillText('K.O.!', 640, 300);
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillStyle = '#fff3d6';
  ctx.fillText(winner.def.name + ' WINS THE DUEL', 640, 380);
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillStyle = '#ffd9a0';
  ctx.fillText(winner.def.title + ' stands on the Twin Peaks.', 640, 424);
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillStyle = '#f5e9c8';
  ctx.fillText('Press R for a rematch', 640, 500);
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillStyle = '#b8a888';
  ctx.fillText('Final score — IGNIS ' + game.fighters[0].wins + ' : ' + game.fighters[1].wins + ' GLACIA', 640, 540);
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(10, 6, 20, 0.65)';
  ctx.fillRect(0, 0, VIEW_W, 720);
  ctx.textAlign = 'center';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('PAUSED', 640, 330);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillStyle = '#ffd9a0';
  ctx.fillText('P1: A/D move · W jump · S block · F punch · G kick · H special', 640, 390);
  ctx.fillText('P2: Arrows move/jump/block · K punch · L kick · ; special', 640, 420);
  ctx.fillText('Press P to resume · M mute', 640, 460);
}
