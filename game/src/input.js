// input.js — keyboard state for two players on one keyboard.
// P1: A/D move, W jump, S block, F punch, G kick, H special.
// P2: Arrows move/jump/block, Numpad1/2/3 or K/L/; punch/kick/special.

export const P1_KEYS = {
  left: ['KeyA'],
  right: ['KeyD'],
  jump: ['KeyW'],
  block: ['KeyS'],
  punch: ['KeyF'],
  kick: ['KeyG'],
  special: ['KeyH'],
};

export const P2_KEYS = {
  left: ['ArrowLeft'],
  right: ['ArrowRight'],
  jump: ['ArrowUp'],
  block: ['ArrowDown'],
  punch: ['Numpad1', 'KeyK'],
  kick: ['Numpad2', 'KeyL'],
  special: ['Numpad3', 'Semicolon'],
};

const BLOCKED_CODES = new Set([
  'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space',
]);

export class Input {
  constructor() {
    this.down = new Set();
    this.pressed = new Set();
    this.onKey = (event) => {
      if (BLOCKED_CODES.has(event.code)) event.preventDefault();
      if (!event.repeat) this.pressed.add(event.code);
      this.down.add(event.code);
    };
    this.onKeyUp = (event) => {
      this.down.delete(event.code);
    };
    this.onBlur = () => {
      this.down.clear();
    };
    window.addEventListener('keydown', this.onKey);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
  }

  held(mapping, action) {
    return mapping[action].some((code) => this.down.has(code));
  }

  wasPressed(mapping, action) {
    return mapping[action].some((code) => this.pressed.has(code));
  }

  anyPressed(codes) {
    return codes.some((code) => this.pressed.has(code));
  }

  endFrame() {
    this.pressed.clear();
  }
}
