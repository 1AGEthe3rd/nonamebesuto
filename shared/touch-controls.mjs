import { stick } from './gamepad-model.mjs';

export function directionPunch(x, y) {
  if (Math.abs(x) > Math.abs(y) * 1.2) return 'hook';
  if (y > 0) return 'uppercut';
  return x > Math.abs(y) * .24 ? 'cross' : 'jab';
}

export class TouchControls {
  move = { x: 0, y: 0 };
  look = { x: 0, y: 0 };
  held = new Set();
  punches = [];

  constructor(root) {
    this.root = root;
    this.sticks = [...root.querySelectorAll('[data-stick]')];
    this.releases = [];
    for (const node of this.sticks) this.bindStick(node);
    for (const node of root.querySelectorAll('[data-touch-hold]')) {
      this.capture(node, () => {
        this.held.add(node.dataset.touchHold);
        node.dataset.active = 'true';
      }, null, () => {
        this.held.delete(node.dataset.touchHold);
        delete node.dataset.active;
      });
    }
    window.addEventListener('blur', () => this.clear());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.clear();
    });
  }

  capture(node, start, move, end) {
    let owner = null;
    const release = (event) => {
      if (owner === null || (event && event.pointerId !== owner)) return;
      const id = owner;
      owner = null;
      end();
      if (node.hasPointerCapture(id)) node.releasePointerCapture(id);
    };
    node.addEventListener('pointerdown', event => {
      if (owner !== null || (event.pointerType === 'mouse' && event.button !== 0)) return;
      event.preventDefault();
      owner = event.pointerId;
      node.setPointerCapture(owner);
      start(event);
    });
    if (move) node.addEventListener('pointermove', event => {
      if (event.pointerId === owner) move(event);
    });
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      node.addEventListener(name, release);
    }
    this.releases.push(release);
  }

  bindStick(node) {
    const axis = node.dataset.stick;
    const thumb = node.querySelector('span');
    let startX, startY, radius, armed;
    const set = event => {
      const x = (event.clientX - startX) / radius;
      const y = (event.clientY - startY) / radius;
      const value = stick(x, y, .1);
      if (axis === 'strike') {
        const length = Math.hypot(x, y);
        if (length < .26) armed = true;
        if (armed && length >= .56) {
          this.punches.push(directionPunch(x, y));
          armed = false;
        }
      } else this[axis] = value;
      thumb.style.translate = `${value.x * radius * .66}px ${value.y * radius * .66}px`;
    };
    this.capture(node, event => {
      startX = event.clientX;
      startY = event.clientY;
      radius = node.clientWidth * .38;
      armed = true;
      node.dataset.active = 'true';
    }, set, () => {
      if (axis !== 'strike') this[axis] = { x: 0, y: 0 };
      thumb.style.translate = '';
      delete node.dataset.active;
    });
  }

  clear() {
    for (const release of this.releases) release();
    this.punches.length = 0;
  }

  takePunches() {
    return this.punches.splice(0);
  }
}
