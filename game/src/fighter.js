// fighter.js — one duelist: physics, attacks, blocking, damage and drawing.
// Fighters are drawn entirely in code: distinct silhouettes, colours and weapons
// (Ignis, ember swordsman; Glacia, frost spearwoman) with procedural poses.

import {
  ARENA_LEFT, ARENA_RIGHT, GRAVITY, GROUND_Y, JUMP_SPEED, MOVES, VIEW_H, WALK_SPEED,
} from './config.js';

const BODY_H = 132;
const BODY_W = 46;

export class Fighter {
  constructor(def, index, x, facing) {
    this.def = def;
    this.index = index;
    this.x = x;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    this.hp = 100;
    this.maxHp = 100;
    this.meter = 0;
    this.wins = 0;
    this.state = 'idle';
    this.stateTime = 0;
    this.attack = null;
    this.attackHitDone = false;
    this.attackId = 0;
    this.onGround = true;
    this.walkPhase = 0;
    this.blocking = false;
    this.ko = false;
    this.flash = 0;
  }

  get width() { return BODY_W; }
  get height() { return BODY_H; }
  get feetY() { return this.y; }
  get centerX() { return this.x; }
  get chestY() { return this.y - BODY_H * 0.62; }

  reset(x, facing) {
    this.x = x;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    this.hp = this.maxHp;
    this.meter = 0;
    this.state = 'idle';
    this.stateTime = 0;
    this.attack = null;
    this.attackHitDone = false;
    this.blocking = false;
    this.ko = false;
    this.flash = 0;
  }

  startAttack(kind) {
    const move = MOVES[kind];
    if (!move) return false;
    if (kind === 'special' && this.meter < move.cost) return false;
    if (kind === 'special') this.meter -= move.cost;
    this.attack = kind;
    this.attackId++;
    this.attackHitDone = false;
    this.state = kind === 'special' ? 'special' : kind;
    this.stateTime = 0;
    this.vx = 0;
    return true;
  }

  takeHit(move, fromX, blocked) {
    let damage = move.damage;
    let knockback = move.knockback;
    if (blocked) {
      damage = 1;
      knockback = 2;
      this.meter = Math.min(100, this.meter + 4);
      this.state = 'block';
      this.stateTime = 0;
      this.flash = 4;
      return { damage, blocked: true, ko: false };
    }
    this.hp = Math.max(0, this.hp - damage);
    this.meter = Math.min(100, this.meter + 6);
    this.vx = (this.x < fromX ? -1 : 1) * knockback;
    this.vy = -2.2;
    this.onGround = false;
    this.flash = 6;
    if (this.hp <= 0) {
      this.ko = true;
      this.state = 'ko';
      this.stateTime = 0;
      this.vx = (this.x < fromX ? -1 : 1) * 7;
      return { damage, blocked: false, ko: true };
    }
    this.state = 'hit';
    this.stateTime = 0;
    return { damage, blocked: false, ko: false };
  }

  update(input, opponent, events) {
    this.stateTime++;
    if (this.flash > 0) this.flash--;
    const move = this.attack ? MOVES[this.attack] : null;

    if (this.ko) {
      this.x += this.vx;
      this.vx *= 0.86;
      this.x = Math.max(ARENA_LEFT, Math.min(ARENA_RIGHT, this.x));
      return;
    }

    if (this.state === 'hit' && this.stateTime >= 12) {
      this.state = 'idle';
      this.stateTime = 0;
    }
    if (this.state === 'block' && this.stateTime >= 8) {
      this.state = 'idle';
      this.stateTime = 0;
    }

    if (move) {
      const total = move.startup + move.active + move.recover;
      if (this.stateTime >= total) {
        this.attack = null;
        this.state = 'idle';
        this.stateTime = 0;
      } else if (this.attack === 'special' && this.stateTime === move.startup) {
        events.spawnProjectile(this);
      }
    }

    const busy = !!move || this.state === 'hit' || this.state === 'block';
    this.blocking = false;
    if (!busy) {
      const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      if (dir !== 0) {
        this.vx = dir * WALK_SPEED;
        this.state = 'walk';
        this.walkPhase += 0.22;
      } else {
        this.vx = 0;
        if (this.state === 'walk') { this.state = 'idle'; this.stateTime = 0; }
      }
      if (input.jump && this.onGround) {
        this.vy = JUMP_SPEED;
        this.onGround = false;
        this.state = 'jump';
        this.stateTime = 0;
        events.sound('jump');
      }
      if (input.block && this.onGround) {
        this.blocking = true;
        this.state = 'block';
        this.stateTime = 0;
        this.vx = 0;
      }
      if (this.onGround) {
        if (input.punch) { if (this.startAttack('punch')) events.sound('whoosh', 0.5); }
        else if (input.kick) { if (this.startAttack('kick')) events.sound('whoosh', 0.8); }
        else if (input.special) { if (this.startAttack('special')) events.sound('special'); }
      }
    }

    // Face the opponent, always.
    this.facing = opponent.x >= this.x ? 1 : -1;

    this.vy += GRAVITY;
    this.x += this.vx;
    this.y += this.vy;
    if (this.y >= GROUND_Y) {
      this.y = GROUND_Y;
      this.vy = 0;
      this.onGround = true;
      if (this.state === 'jump') { this.state = 'idle'; this.stateTime = 0; }
    }
    if (this.y > VIEW_H) { this.y = GROUND_Y; this.vy = 0; this.onGround = true; }
    this.x = Math.max(ARENA_LEFT, Math.min(ARENA_RIGHT, this.x));
  }

  // The attack's active hit window, in world space, or null.
  attackBox() {
    if (!this.attack) return null;
    const move = MOVES[this.attack];
    if (this.attack === 'special') return null;
    const inWindow = this.stateTime >= move.startup && this.stateTime < move.startup + move.active;
    if (!inWindow) return null;
    const reach = move.range;
    return {
      x0: this.facing === 1 ? this.x : this.x - reach,
      x1: this.facing === 1 ? this.x + reach : this.x,
      y0: this.y - BODY_H - 8,
      y1: this.y - 20,
    };
  }

  draw(ctx, t) {
    const d = this.def;
    const f = this.facing;
    const bob = this.state === 'idle' ? Math.sin(t * 0.09 + this.index * 2.4) * 2 : 0;
    const walkSwing = this.state === 'walk' ? Math.sin(this.walkPhase) * 14 : 0;
    const crouch = this.blocking || this.state === 'block' ? 12 : 0;
    const koTilt = this.state === 'ko' ? 1.35 * f : 0;
    const hitLean = this.state === 'hit' ? -0.28 * f : 0;
    const lean = koTilt + hitLean;
    const topY = this.y - BODY_H + bob * 0.4 - crouch;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(lean * 0.35);

    // Aura glow under the fighter.
    const aura = ctx.createRadialGradient(0, -6, 4, 0, -6, 74);
    aura.addColorStop(0, d.glow + '55');
    aura.addColorStop(1, d.glow + '00');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.ellipse(0, -4, 74, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 46, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    const flashOn = this.flash > 0 && this.flash % 2 === 0;
    const bodyColor = flashOn ? '#ffffff' : d.body;
    const darkColor = flashOn ? '#ffffff' : d.bodyDark;

    // Back leg / front leg.
    ctx.strokeStyle = darkColor;
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    const legSwing = this.state === 'walk' ? walkSwing : (this.state === 'jump' ? 10 : 4);
    ctx.beginPath();
    ctx.moveTo(0, -58 + crouch * 0.4);
    ctx.lineTo(-14 - legSwing * 0.4, -2);
    ctx.stroke();
    ctx.strokeStyle = bodyColor;
    ctx.beginPath();
    ctx.moveTo(2, -58 + crouch * 0.4);
    ctx.lineTo(16 + legSwing * 0.4, -2);
    ctx.stroke();

    // Torso (belted gi / armor).
    ctx.fillStyle = bodyColor;
    roundRect(ctx, -23, topY - this.y + 0, 46, 66 - crouch * 0.5, 10);
    ctx.fill();
    ctx.fillStyle = darkColor;
    ctx.fillRect(-23, topY - this.y + 34, 46, 9);
    // Chest emblem: flame for Ignis, snowflake for Glacia.
    ctx.fillStyle = d.accent;
    if (this.def.id === 'ignis') {
      ctx.beginPath();
      ctx.moveTo(0, topY - this.y + 12);
      ctx.quadraticCurveTo(10, topY - this.y + 22, 0, topY - this.y + 30);
      ctx.quadraticCurveTo(-10, topY - this.y + 22, 0, topY - this.y + 12);
      ctx.fill();
    } else {
      ctx.save();
      ctx.translate(0, topY - this.y + 21);
      for (let i = 0; i < 3; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.fillRect(-1.5, -9, 3, 18);
      }
      ctx.restore();
    }

    // Head + hair/crest.
    const headY = topY - this.y - 14;
    ctx.fillStyle = this.def.skin;
    ctx.beginPath();
    ctx.arc(2 * f, headY, 15, 0, Math.PI * 2);
    ctx.fill();
    // Headband.
    ctx.fillStyle = d.accent;
    ctx.fillRect(2 * f - 15, headY - 8, 30, 5);
    ctx.fillRect(2 * f - 15 - (f > 0 ? 0 : 12), headY - 6, 12, 3);
    // Eyes (angry, facing forward).
    ctx.fillStyle = '#14100c';
    ctx.fillRect(2 * f + f * 4 - 2, headY - 2, 4, 3);
    // Hair: flame spikes for Ignis, ice crest for Glacia.
    ctx.fillStyle = this.def.id === 'ignis' ? d.glow : d.accent;
    ctx.beginPath();
    if (this.def.id === 'ignis') {
      ctx.moveTo(-13, headY - 8);
      ctx.lineTo(-8, headY - 26);
      ctx.lineTo(-2, headY - 12);
      ctx.lineTo(4, headY - 28);
      ctx.lineTo(9, headY - 12);
      ctx.lineTo(15, headY - 20);
      ctx.lineTo(14, headY - 6);
      ctx.closePath();
    } else {
      ctx.moveTo(-14, headY - 6);
      ctx.lineTo(0, headY - 30);
      ctx.lineTo(14, headY - 6);
      ctx.closePath();
    }
    ctx.fill();

    // Arms + weapon, posed by state.
    const shoulderY = topY + 16;
    const armReach = this.attackPose();
    ctx.strokeStyle = bodyColor;
    ctx.lineWidth = 11;
    // Rear arm.
    ctx.beginPath();
    ctx.moveTo(-4 * f, shoulderY - this.y + 0);
    ctx.lineTo(-20 * f, shoulderY - this.y + 26 - armReach.back * 0.4);
    ctx.stroke();
    // Front arm (extended on punch/kick wind-up).
    ctx.beginPath();
    ctx.moveTo(4 * f, shoulderY - this.y + 0);
    ctx.lineTo((22 + armReach.front) * f, shoulderY - this.y + 8 - armReach.lift);
    ctx.stroke();
    // Fist.
    ctx.fillStyle = this.def.skin;
    ctx.beginPath();
    ctx.arc((26 + armReach.front) * f, shoulderY - this.y + 8 - armReach.lift, 8, 0, Math.PI * 2);
    ctx.fill();

    // Weapon arc on attacks: ember blade slash / frost spear thrust.
    if (this.attack === 'punch' || this.attack === 'kick' || this.attack === 'special') {
      const mv = MOVES[this.attack];
      const prog = Math.min(1, this.stateTime / (mv.startup + mv.active));
      const sweep = (1 - prog) * 1.5;
      ctx.save();
      ctx.translate((26 + armReach.front) * f, shoulderY - this.y + 8 - armReach.lift);
      ctx.rotate(f * (this.attack === 'kick' ? -0.4 : -0.9 + sweep));
      const grad = ctx.createLinearGradient(0, 0, 70 * f, 0);
      grad.addColorStop(0, d.specialColor2);
      grad.addColorStop(1, d.specialColor);
      ctx.strokeStyle = grad;
      ctx.lineWidth = this.attack === 'kick' ? 7 : 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(64 * f, this.attack === 'kick' ? 18 : -6);
      ctx.stroke();
      ctx.restore();
      // Slash arc trail.
      ctx.strokeStyle = d.specialColor + '88';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc((20) * f, shoulderY - this.y - 10, 52, f > 0 ? -1.2 + sweep * 0.5 : Math.PI - 1.2, f > 0 ? 0.5 : Math.PI + 0.5);
      ctx.stroke();
    }

    // Blocking guard shimmer.
    if (this.blocking || this.state === 'block') {
      ctx.strokeStyle = d.accent;
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(30 * f, this.chestY - this.y + 6, 34, -1.1, 1.1);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  attackPose() {
    if (!this.attack) return { front: 0, back: 0, lift: 0 };
    const mv = MOVES[this.attack];
    const total = mv.startup + mv.active + mv.recover;
    const p = this.stateTime / total;
    if (this.attack === 'punch') {
      return { front: p < 0.5 ? 46 * Math.sin(p * Math.PI * 1.4) : 46 * (1 - p), back: 6, lift: 10 };
    }
    if (this.attack === 'kick') {
      return { front: 30 * Math.sin(p * Math.PI), back: 10, lift: 26 };
    }
    return { front: 34 * Math.sin(p * Math.PI), back: 4, lift: 16 };
  }
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
