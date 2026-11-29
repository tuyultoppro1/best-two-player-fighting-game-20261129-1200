// config.js — every tunable number and the two fighters' identities.
// Ember & Frost is an original game: no borrowed characters, names or art.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 622;
export const GRAVITY = 0.9;
export const WALK_SPEED = 4.6;
export const JUMP_SPEED = -15.5;
export const ROUND_TIME = 60;
export const ROUNDS_TO_WIN = 2;
export const ARENA_LEFT = 70;
export const ARENA_RIGHT = 1210;

export const MOVES = {
  punch: { damage: 6, range: 92, startup: 4, active: 4, recover: 9, knockback: 4, hitstun: 12, meter: 9, whoosh: 0.5 },
  kick: { damage: 13, range: 128, startup: 9, active: 5, recover: 16, knockback: 10, hitstun: 20, meter: 14, whoosh: 0.8 },
  special: { damage: 11, range: 9999, startup: 10, active: 3, recover: 18, knockback: 8, hitstun: 18, meter: 0, cost: 50, whoosh: 1 },
};

export const FIGHTER_DEFS = [
  {
    id: 'ignis',
    name: 'IGNIS',
    title: 'Blade of the Ember Peak',
    body: '#e8491d',
    bodyDark: '#8f1f0b',
    accent: '#ffb347',
    glow: '#ff6a00',
    skin: '#f2c184',
    specialName: 'Ember Bolt',
    specialColor: '#ff7a1a',
    specialColor2: '#ffd23e',
  },
  {
    id: 'glacia',
    name: 'GLACIA',
    title: 'Spear of the Frost Peak',
    body: '#2fa8d8',
    bodyDark: '#0f5e86',
    accent: '#bff3ff',
    glow: '#37c8f5',
    skin: '#d9ecf5',
    specialName: 'Glacier Shard',
    specialColor: '#4fd2ff',
    specialColor2: '#e8fbff',
  },
];
