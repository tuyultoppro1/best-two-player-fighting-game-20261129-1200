// arena.js — the Twin Peaks stage: sunset sky, ember volcano and frost glacier,
// stone floor, banners and drifting embers/snow. All drawn in code.

import { GROUND_Y, VIEW_H, VIEW_W } from './config.js';

export class Arena {
  constructor() {
    this.embers = [];
    for (let i = 0; i < 46; i++) {
      this.embers.push({
        x: Math.random() * VIEW_W,
        y: Math.random() * VIEW_H,
        s: 1 + Math.random() * 2.6,
        v: 0.3 + Math.random() * 0.9,
        drift: (Math.random() - 0.5) * 0.5,
        fire: Math.random() < 0.5,
        phase: Math.random() * Math.PI * 2,
      });
    }
    this.torchFlicker = 0;
  }

  update(t) {
    this.torchFlicker = t;
    for (const e of this.embers) {
      e.y -= e.v;
      e.x += e.drift + Math.sin(t * 0.02 + e.phase) * 0.25;
      if (e.y < -10) { e.y = VIEW_H + 10; e.x = Math.random() * VIEW_W; }
      if (e.x < -10) e.x = VIEW_W + 10;
      if (e.x > VIEW_W + 10) e.x = -10;
    }
  }

  draw(ctx, t) {
    // Sunset sky.
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, '#1b1035');
    sky.addColorStop(0.45, '#5b2350');
    sky.addColorStop(0.75, '#c65a2e');
    sky.addColorStop(1, '#f2a541');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 4);

    // Sun.
    const sun = ctx.createRadialGradient(640, 300, 10, 640, 300, 150);
    sun.addColorStop(0, 'rgba(255, 236, 180, 0.95)');
    sun.addColorStop(0.35, 'rgba(255, 190, 90, 0.55)');
    sun.addColorStop(1, 'rgba(255, 150, 60, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(440, 100, 400, 400);
    ctx.fillStyle = '#ffedbe';
    ctx.beginPath();
    ctx.arc(640, 300, 52, 0, Math.PI * 2);
    ctx.fill();

    // Distant peaks: ember volcano left, frost glacier right.
    ctx.fillStyle = '#3a1c40';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.lineTo(150, 330);
    ctx.lineTo(330, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2c4a6b';
    ctx.beginPath();
    ctx.moveTo(950, GROUND_Y);
    ctx.lineTo(1130, 300);
    ctx.lineTo(1280, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    // Volcano lava cap + smoke.
    ctx.fillStyle = '#ff6a1a';
    ctx.beginPath();
    ctx.moveTo(132, 356);
    ctx.lineTo(150, 330);
    ctx.lineTo(168, 356);
    ctx.lineTo(158, 372);
    ctx.lineTo(142, 372);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(90, 70, 90, 0.5)';
    ctx.beginPath();
    ctx.ellipse(150 + Math.sin(t * 0.03) * 8, 296, 26, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    // Glacier snow cap.
    ctx.fillStyle = '#eaf7ff';
    ctx.beginPath();
    ctx.moveTo(1108, 330);
    ctx.lineTo(1130, 300);
    ctx.lineTo(1152, 330);
    ctx.lineTo(1140, 348);
    ctx.lineTo(1120, 348);
    ctx.closePath();
    ctx.fill();

    // Mid hills.
    ctx.fillStyle = '#241633';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.quadraticCurveTo(320, 470, 640, GROUND_Y);
    ctx.quadraticCurveTo(960, 470, 1280, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    // Stone floor.
    const floor = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW_H);
    floor.addColorStop(0, '#5c4a68');
    floor.addColorStop(0.25, '#4a3a55');
    floor.addColorStop(1, '#241a2e');
    ctx.fillStyle = floor;
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      const x = i * 150 + 40;
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y + 8);
      ctx.lineTo(x - 24, VIEW_H);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y + 34);
    ctx.lineTo(VIEW_W, GROUND_Y + 34);
    ctx.stroke();
    // Center emblem on the floor.
    ctx.strokeStyle = 'rgba(255, 200, 120, 0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(640, GROUND_Y + 52, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(640 - 24, GROUND_Y + 52);
    ctx.lineTo(640 + 24, GROUND_Y + 52);
    ctx.stroke();

    // Braziers at both edges.
    this.drawBrazier(ctx, 62, GROUND_Y, '#ff7a1a', t);
    this.drawBrazier(ctx, 1218, GROUND_Y, '#4fd2ff', t);

    // Drifting embers and snowflakes.
    for (const e of this.embers) {
      const tw = 0.45 + Math.abs(Math.sin(t * 0.05 + e.phase)) * 0.55;
      ctx.globalAlpha = tw;
      ctx.fillStyle = e.fire ? '#ffb347' : '#dff4ff';
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawBrazier(ctx, x, y, flameColor, t) {
    ctx.fillStyle = '#33262f';
    ctx.beginPath();
    ctx.moveTo(x - 26, y);
    ctx.lineTo(x - 16, y - 34);
    ctx.lineTo(x + 16, y - 34);
    ctx.lineTo(x + 26, y);
    ctx.closePath();
    ctx.fill();
    const flick = Math.sin(t * 0.35 + x) * 5;
    const flame = ctx.createRadialGradient(x, y - 52, 2, x, y - 52, 30);
    flame.addColorStop(0, '#fff3c4');
    flame.addColorStop(0.5, flameColor);
    flame.addColorStop(1, flameColor + '00');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.ellipse(x + flick * 0.4, y - 52, 15, 26 + flick, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
