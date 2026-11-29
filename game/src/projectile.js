// projectile.js — the special-move fireball / ice shard that flies across the arena.

export class Projectile {
  constructor(owner, x, y, facing, def) {
    this.owner = owner;
    this.x = x;
    this.y = y;
    this.facing = facing;
    this.def = def;
    this.vx = facing * 9.5;
    this.damage = 11;
    this.radius = 22;
    this.dead = false;
    this.age = 0;
    this.trail = [];
  }

  update() {
    this.age++;
    this.x += this.vx;
    this.trail.push({ x: this.x, y: this.y });
    if (this.trail.length > 10) this.trail.shift();
    if (this.x < 20 || this.x > 1260) this.dead = true;
  }

  draw(ctx, t) {
    const pulse = 1 + Math.sin(t * 0.5 + this.age) * 0.12;
    // Trail.
    for (let i = 0; i < this.trail.length; i++) {
      const p = this.trail[i];
      const a = (i / this.trail.length) * 0.45;
      ctx.fillStyle = this.def.specialColor + Math.round(a * 255).toString(16).padStart(2, '0');
      ctx.beginPath();
      ctx.arc(p.x, p.y, this.radius * 0.55 * (i / this.trail.length), 0, Math.PI * 2);
      ctx.fill();
    }
    // Core + glow.
    const glow = ctx.createRadialGradient(this.x, this.y, 2, this.x, this.y, this.radius * 2.1 * pulse);
    glow.addColorStop(0, this.def.specialColor2);
    glow.addColorStop(0.45, this.def.specialColor);
    glow.addColorStop(1, this.def.specialColor + '00');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius * 2.1 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius * 0.45 * pulse, 0, Math.PI * 2);
    ctx.fill();
    // Spikes for the ice shard, flame licks for the ember bolt.
    ctx.fillStyle = this.def.specialColor;
    ctx.save();
    ctx.translate(this.x, this.y);
    if (this.def.id === 'glacia') {
      ctx.rotate(this.facing > 0 ? 0 : Math.PI);
      ctx.beginPath();
      ctx.moveTo(20, 0);
      ctx.lineTo(-12, -9);
      ctx.lineTo(-12, 9);
      ctx.closePath();
      ctx.fill();
    } else {
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + this.age * 0.2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 14, Math.sin(a) * 14, 7, 4, a, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}
