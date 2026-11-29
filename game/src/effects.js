// effects.js — hit sparks, floating damage numbers and screen shake.
// Small, short-lived visuals that sell every landed hit.

export class Effects {
  constructor() {
    this.sparks = [];
    this.numbers = [];
    this.shake = 0;
    this.hitstop = 0;
  }

  addShake(amount) {
    this.shake = Math.min(14, this.shake + amount);
  }

  addHitstop(frames) {
    this.hitstop = Math.max(this.hitstop, frames);
  }

  spark(x, y, color, count = 14) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 2 + Math.random() * 6;
      this.sparks.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 1,
        life: 10 + Math.random() * 10,
        maxLife: 20,
        size: 2 + Math.random() * 4,
        color,
      });
    }
  }

  damageNumber(x, y, text, color) {
    this.numbers.push({ x, y, text, color, life: 42 });
  }

  update() {
    if (this.shake > 0) this.shake *= 0.82;
    if (this.shake < 0.3) this.shake = 0;
    for (const s of this.sparks) {
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.25;
      s.life--;
    }
    this.sparks = this.sparks.filter((s) => s.life > 0);
    for (const n of this.numbers) {
      n.y -= 1.4;
      n.life--;
    }
    this.numbers = this.numbers.filter((n) => n.life > 0);
  }

  shakeOffset() {
    if (this.shake <= 0) return { x: 0, y: 0 };
    return {
      x: (Math.random() - 0.5) * this.shake,
      y: (Math.random() - 0.5) * this.shake * 0.7,
    };
  }

  draw(ctx) {
    for (const s of this.sparks) {
      ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    ctx.font = 'bold 26px system-ui, sans-serif';
    for (const n of this.numbers) {
      ctx.globalAlpha = Math.min(1, n.life / 18);
      ctx.fillStyle = n.color;
      ctx.strokeStyle = 'rgba(0,0,0,0.7)';
      ctx.lineWidth = 4;
      ctx.strokeText(n.text, n.x, n.y);
      ctx.fillText(n.text, n.x, n.y);
    }
    ctx.globalAlpha = 1;
  }
}
