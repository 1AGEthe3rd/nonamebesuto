import { mergeInput, PadReader } from './gamepad-model.mjs';

export class PlayerControls {
  keys = new Set();
  pressed = new Set();
  pad = new PadReader();

  constructor(target = window) {
    target.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (!event.repeat) this.pressed.add(event.code);
      this.keys.add(event.code);
    });
    target.addEventListener('keyup', event => this.keys.delete(event.code));
    target.addEventListener('blur', () => {
      this.keys.clear();
      this.pressed.clear();
      this.pad.reset();
    });
  }

  clear() {
    this.keys.clear();
    this.pressed.clear();
    this.pad.reset();
  }

  sample(touch, pads, boxing = false) {
    const gamepad = this.pad.sample(pads);
    const punching = boxing && !gamepad.buttons[7];
    const input = mergeInput(touch, punching ? { ...gamepad, look: null } : gamepad);
    input.strike = punching ? gamepad.look : { x: 0, y: 0 };
    const held = code => Number(this.keys.has(code));
    input.move.x += held('KeyD') - held('KeyA');
    input.move.y += held('KeyS') - held('KeyW');
    const length = Math.max(1, Math.hypot(input.move.x, input.move.y));
    input.move.x /= length;
    input.move.y /= length;
    input.pressed = this.pressed;
    this.pressed = new Set();
    input.edges = gamepad.edges;
    return input;
  }
}
