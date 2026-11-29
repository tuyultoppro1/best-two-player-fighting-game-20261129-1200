// ai.js — a simple CPU opponent for player two, for solo play and hands-free
// playtesting. It approaches, attacks in range, blocks sometimes and spends
// its special meter. It never touches player one's controls.

export class CpuBrain {
  constructor() {
    this.thinkTimer = 0;
    this.plan = 'approach';
    this.planTime = 0;
  }

  // Returns an input-shaped object {left,right,jump,block,punch,kick,special}.
  decide(self, opponent, rng) {
    this.thinkTimer--;
    this.planTime++;
    const dist = Math.abs(opponent.x - self.x);
    const dirTo = opponent.x > self.x ? 1 : -1;
    const out = { left: false, right: false, jump: false, block: false, punch: false, kick: false, special: false };

    if (this.thinkTimer <= 0) {
      this.thinkTimer = 14 + Math.floor(rng() * 22);
      const roll = rng();
      if (self.meter >= 50 && dist > 260 && roll < 0.55) this.plan = 'special';
      else if (dist < 100 && roll < 0.5) this.plan = 'punch';
      else if (dist < 150 && roll < 0.7) this.plan = 'kick';
      else if (roll < 0.16) this.plan = 'block';
      else if (roll < 0.24) this.plan = 'jump';
      else this.plan = 'approach';
      this.planTime = 0;
    }

    if (this.plan === 'approach' || this.plan === 'jump') {
      if (dirTo > 0) out.right = true;
      else out.left = true;
      if (this.plan === 'jump' && self.onGround && this.planTime < 6) out.jump = true;
    } else if (this.plan === 'block') {
      out.block = true;
    } else if (this.plan === 'punch') {
      if (dist > 95) {
        if (dirTo > 0) out.right = true;
        else out.left = true;
      } else if (this.planTime < 4) out.punch = true;
    } else if (this.plan === 'kick') {
      if (dist > 130) {
        if (dirTo > 0) out.right = true;
        else out.left = true;
      } else if (this.planTime < 4) out.kick = true;
    } else if (this.plan === 'special') {
      if (this.planTime < 4) out.special = true;
    }
    return out;
  }
}
