// main.js — Ember & Frost: game loop, match state machine, combat resolution
// and the canvas entry point. Two fighters, best of three rounds, 60-second
// rounds, keyboard controls for both players on one keyboard.

import { Arena } from './arena.js';
import { CpuBrain } from './ai.js';
import { SoundEngine } from './audio.js';
import { FIGHTER_DEFS, GROUND_Y, MOVES, ROUND_TIME, ROUNDS_TO_WIN, VIEW_H, VIEW_W } from './config.js';
import { Effects } from './effects.js';
import { Fighter } from './fighter.js';
import { drawBanner, drawHud, drawKo, drawPause, drawTitle } from './hud.js';
import { Input, P1_KEYS, P2_KEYS } from './input.js';
import { Projectile } from './projectile.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = Math.floor(VIEW_W * scale) + 'px';
  canvas.style.height = Math.floor(VIEW_H * scale) + 'px';
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

class Game {
  constructor() {
    this.input = new Input();
    this.sound = new SoundEngine();
    this.arena = new Arena();
    this.effects = new Effects();
    this.fighters = [
      new Fighter(FIGHTER_DEFS[0], 0, 310, 1),
      new Fighter(FIGHTER_DEFS[1], 1, 970, -1),
    ];
    this.projectiles = [];
    this.cpu = new CpuBrain();
    this.cpuMode = false;
    this.phase = 'title'; // title | intro | fight | roundEnd | matchEnd
    this.phaseTime = 0;
    this.round = 1;
    this.timer = ROUND_TIME;
    this.matchWinner = null;
    this.roundWinner = null;
    this.paused = false;
    this.frozen = false;
    this.shot = null;
    this.t = 0;
    this.rngState = 1234567;
    this.events = {
      spawnProjectile: (fighter) => this.spawnProjectile(fighter),
      sound: (name, arg) => {
        if (name === 'whoosh') this.sound.whoosh(arg);
        else if (name === 'jump') this.sound.jump();
        else if (name === 'special') this.sound.special();
      },
    };
  }

  rng() {
    this.rngState = (this.rngState * 1664525 + 1013904223) >>> 0;
    return this.rngState / 4294967296;
  }

  spawnProjectile(fighter) {
    const x = fighter.x + fighter.facing * 60;
    const y = fighter.chestY - 6;
    this.projectiles.push(new Projectile(fighter.index, x, y, fighter.facing, fighter.def));
  }

  startMatch() {
    this.fighters[0].wins = 0;
    this.fighters[1].wins = 0;
    this.round = 1;
    this.matchWinner = null;
    this.startRound();
  }

  startRound() {
    this.fighters[0].reset(430, 1);
    this.fighters[1].reset(850, -1);
    this.projectiles = [];
    this.timer = ROUND_TIME;
    this.phase = 'intro';
    this.phaseTime = 0;
    this.roundWinner = null;
    this.sound.round();
  }

  endRound(winner) {
    this.roundWinner = winner;
    winner.wins++;
    this.phase = 'roundEnd';
    this.phaseTime = 0;
    this.projectiles = [];
    const loser = this.fighters[1 - winner.index];
    if (winner.wins >= ROUNDS_TO_WIN) {
      this.matchWinner = winner;
      this.phase = 'matchEnd';
      this.sound.ko();
      this.announce(winner.def.name + ' wins the duel');
    } else {
      this.announce(winner.def.name + ' takes round ' + this.round);
      this.sound.ko();
    }
  }

  announce(text) {
    if (statusEl) statusEl.textContent = text;
  }

  readPlayerInput(index) {
    const mapping = index === 0 ? P1_KEYS : P2_KEYS;
    const input = this.input;
    return {
      left: input.held(mapping, 'left'),
      right: input.held(mapping, 'right'),
      jump: input.wasPressed(mapping, 'jump'),
      block: input.held(mapping, 'block'),
      punch: input.wasPressed(mapping, 'punch'),
      kick: input.wasPressed(mapping, 'kick'),
      special: input.wasPressed(mapping, 'special'),
    };
  }

  resolveHits() {
    const [p1, p2] = this.fighters;
    for (const attacker of this.fighters) {
      const defender = attacker === p1 ? p2 : p1;
      if (attacker.attackHitDone) continue;
      const box = attacker.attackBox();
      if (!box) continue;
      const inX = defender.x + 24 >= box.x0 && defender.x - 24 <= box.x1;
      const inY = defender.chestY >= box.y0 && defender.chestY <= box.y1;
      if (!inX || !inY) continue;
      attacker.attackHitDone = true;
      const move = MOVES[attacker.attack];
      const blocked = defender.blocking || defender.state === 'block';
      const result = defender.takeHit(move, attacker.x, blocked);
      attacker.meter = Math.min(100, attacker.meter + move.meter);
      const hx = defender.x - attacker.facing * 20;
      const hy = defender.chestY;
      if (result.blocked) {
        this.sound.block();
        this.effects.spark(hx, hy, '#bff3ff', 8);
        this.effects.damageNumber(hx, hy - 30, 'BLOCK', '#bff3ff');
      } else {
        if (attacker.attack === 'kick') this.sound.kick();
        else this.sound.punch();
        this.sound.hit();
        this.effects.spark(hx, hy, attacker.def.specialColor2, 16);
        this.effects.addShake(6);
        this.effects.addHitstop(4);
        this.effects.damageNumber(hx, hy - 30, String(result.damage), '#ffe08a');
        if (result.ko) this.endRound(attacker);
      }
    }
  }

  resolveProjectiles() {
    for (const proj of this.projectiles) {
      if (proj.dead) continue;
      proj.update();
      const target = this.fighters[1 - proj.owner];
      const dx = Math.abs(proj.x - target.x);
      const dy = Math.abs(proj.y - target.chestY);
      if (dx < 44 && dy < 70 && !target.ko) {
        proj.dead = true;
        const blocked = target.blocking || target.state === 'block';
        const result = target.takeHit({ damage: proj.damage, knockback: 8 }, proj.x - proj.vx, blocked);
        this.effects.spark(proj.x, proj.y, proj.def.specialColor2, 14);
        this.effects.addShake(5);
        if (result.blocked) {
          this.sound.block();
          this.effects.damageNumber(proj.x, proj.y - 30, 'BLOCK', '#bff3ff');
        } else {
          this.sound.hit();
          this.effects.damageNumber(proj.x, proj.y - 30, String(result.damage), '#ffe08a');
          if (result.ko) this.endRound(this.fighters[proj.owner]);
        }
      }
    }
    this.projectiles = this.projectiles.filter((p) => !p.dead);
  }

  separateFighters() {
    const [p1, p2] = this.fighters;
    const minDist = 52;
    const overlap = minDist - Math.abs(p2.x - p1.x);
    if (overlap > 0 && Math.abs(p1.y - p2.y) < 120) {
      const push = overlap / 2;
      if (p1.x < p2.x) { p1.x -= push; p2.x += push; }
      else { p1.x += push; p2.x -= push; }
      p1.x = Math.max(70, Math.min(1210, p1.x));
      p2.x = Math.max(70, Math.min(1210, p2.x));
    }
  }

  update() {
    this.t++;
    this.phaseTime++;
    this.arena.update(this.t);
    this.effects.update();

    if (this.phase === 'title') {
      if (this.input.anyPressed(['Enter', 'Space']) || this.clicked) {
        this.clicked = false;
        this.sound.ensure();
        this.sound.startMusic();
        this.startMatch();
      }
      return;
    }

    if (this.phase === 'intro') {
      if (this.phaseTime > 90) {
        this.phase = 'fight';
        this.phaseTime = 0;
        this.announce('Fight! Round ' + this.round);
      }
      return;
    }

    if (this.phase === 'roundEnd') {
      if (this.phaseTime > 120) {
        this.round++;
        this.startRound();
      }
      return;
    }

    if (this.phase === 'matchEnd') {
      if (this.input.anyPressed(['KeyR'])) {
        this.sound.ensure();
        this.startMatch();
      }
      return;
    }

    if (this.phase !== 'fight') return;
    if (this.effects.hitstop > 0) {
      this.effects.hitstop--;
      return;
    }

    this.timer -= 1 / 60;
    if (this.timer <= 0) {
      this.timer = 0;
      const [p1, p2] = this.fighters;
      const winner = p1.hp === p2.hp ? (p1.meter >= p2.meter ? p1 : p2) : (p1.hp > p2.hp ? p1 : p2);
      const loser = winner === p1 ? p2 : p1;
      loser.hp = Math.max(0, loser.hp);
      this.endRound(winner);
      return;
    }

    const p1Input = this.readPlayerInput(0);
    const p2Input = this.cpuMode
      ? this.cpu.decide(this.fighters[1], this.fighters[0], () => this.rng())
      : this.readPlayerInput(1);
    this.fighters[0].update(p1Input, this.fighters[1], this.events);
    this.fighters[1].update(p2Input, this.fighters[0], this.events);
    this.separateFighters();
    this.resolveHits();
    this.resolveProjectiles();
  }

  render() {
    ctx.save();
    const off = this.effects.shakeOffset();
    ctx.translate(off.x, off.y);
    this.arena.draw(ctx, this.t);
    // Fighters: the one further back draws first (higher y = closer).
    const sorted = [...this.fighters].sort((a, b) => a.y - b.y);
    for (const f of sorted) f.draw(ctx, this.t);
    for (const p of this.projectiles) p.draw(ctx, this.t);
    this.effects.draw(ctx);
    ctx.restore();

    if (this.phase === 'title') {
      drawTitle(ctx, this, this.t);
    } else if (this.phase === 'fight' || this.phase === 'intro' || this.phase === 'roundEnd') {
      drawHud(ctx, this);
      if (this.phase === 'intro') {
        drawBanner(ctx, 'ROUND ' + this.round, this.phaseTime > 45 ? 'FIGHT!' : '', this.phaseTime);
      } else if (this.phase === 'roundEnd' && this.roundWinner) {
        const text = this.roundWinner.hp <= 0 || this.fighters[1 - this.roundWinner.index].hp <= 0 ? 'K.O.!' : 'TIME UP!';
        drawBanner(ctx, text, this.roundWinner.def.name + ' takes the round', this.phaseTime);
      }
    } else if (this.phase === 'matchEnd') {
      drawHud(ctx, this);
      drawKo(ctx, this);
    }
    if (this.paused) drawPause(ctx);
  }

  frame() {
    if (!this.paused && !this.frozen) this.update();
    this.render();
    this.input.endFrame();
  }
}

const game = new Game();
window.__game = game;

canvas.addEventListener('click', () => {
  game.clicked = true;
  game.sound.ensure();
});

window.addEventListener('keydown', (event) => {
  if (event.code === 'KeyM') {
    game.sound.ensure();
    game.sound.setMuted(!game.sound.muted);
  }
  if (event.code === 'KeyP' && game.phase !== 'title') {
    game.paused = !game.paused;
  }
  if (event.code === 'KeyC' && game.phase !== 'title') {
    game.cpuMode = !game.cpuMode;
    game.announce(game.cpuMode ? 'CPU controls player two' : 'Two human players');
  }
});

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (params.get('cpu') === '1') game.cpuMode = true;
if (shot) applyShot(game, shot);

let last = performance.now();
function loop(now) {
  const dt = now - last;
  last = now;
  if (dt < 100) game.frame();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
