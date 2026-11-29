// shots.js — deterministic staging for screenshots (?shot=title|fight|special|ko).
// This only arranges a frozen scene for the maker's screenshots; normal play
// without a query parameter is unaffected.

export function applyShot(game, shot) {
  const p1 = game.fighters[0];
  const p2 = game.fighters[1];
  game.cpuMode = false;
  game.frozen = true;
  game.shot = shot;

  if (shot === 'title') {
    game.phase = 'title';
    p1.reset(310, 1);
    p2.reset(970, -1);
    p1.state = 'idle';
    p2.state = 'idle';
    return;
  }

  if (shot === 'fight') {
    game.phase = 'fight';
    game.round = 1;
    game.timer = 47;
    p1.reset(560, 1);
    p2.reset(700, -1);
    p1.hp = 62;
    p2.hp = 78;
    p1.meter = 64;
    p2.meter = 38;
    p1.wins = 0;
    p2.wins = 0;
    p1.startAttack('punch');
    p1.stateTime = 5;
    p2.state = 'hit';
    p2.stateTime = 4;
    p2.flash = 5;
    game.effects.spark(648, 470, '#ffd23e', 16);
    game.effects.damageNumber(648, 430, '6', '#ffe08a');
    return;
  }

  if (shot === 'special') {
    game.phase = 'fight';
    game.round = 2;
    game.timer = 33;
    p1.reset(420, 1);
    p2.reset(880, -1);
    p1.hp = 84;
    p2.hp = 55;
    p1.meter = 62; // startAttack('special') below spends 50, leaving 12
    p2.meter = 71;
    p1.wins = 1;
    p2.wins = 1;
    p1.startAttack('special');
    p1.stateTime = 11;
    p2.startAttack('kick');
    p2.stateTime = 10;
    game.spawnProjectile(p1);
    const bolt = game.projectiles[0];
    if (bolt) { bolt.x = 630; bolt.y = 470; }
    game.effects.spark(630, 470, '#ff7a1a', 16);
    game.effects.spark(630, 470, '#ffd23e', 10);
    return;
  }

  if (shot === 'ko') {
    game.phase = 'matchEnd';
    game.round = 3;
    game.timer = 0;
    p1.reset(380, 1);
    p2.reset(900, -1);
    p1.hp = 34;
    p2.hp = 0;
    p1.meter = 80;
    p2.meter = 20;
    p1.wins = 2;
    p2.wins = 1;
    p2.ko = true;
    p2.state = 'ko';
    p2.stateTime = 30;
    game.matchWinner = p1;
    game.effects.spark(720, 520, '#4fd2ff', 18);
    return;
  }

  game.frozen = false;
}
