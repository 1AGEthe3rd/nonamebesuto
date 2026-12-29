export const PUNCHES = {
  jab:      { side: 0, duration: .29, peak: .12, turn: .24, aim: .36, tuck: .25, arc: 0, rise: 0, strength: 6 },
  cross:    { side: 1, duration: .38, peak: .17, turn: .72, arc: 0, rise: 0, strength: 10 },
  hook:     { side: 0, duration: .44, peak: .21, turn: .83, arc: 1, rise: 0, strength: 11 },
  uppercut: { side: 1, duration: .49, peak: .24, turn: .48, arc: 0, rise: 1, strength: 12 },
};

PUNCHES.rearHook={...PUNCHES.hook,side:1};
PUNCHES.leadUpper={...PUNCHES.uppercut,side:0};
export class Boxing {
  stance = 'orthodox';
  strike = null;
  queued = null;

  punch(name) {
    const punch = PUNCHES[name];
    if (!punch) return;
    if (this.strike) {
      if (!this.queued) this.queued = name;
      return;
    }
    this.strike = { ...punch, name, time: 0, checked: false,
      side: this.stance === 'southpaw' ? 1 - punch.side : punch.side };
  }

  reset() {
    this.strike = this.queued = null;
  }

  advance(dt) {
    if (!this.strike) return;
    const elapsed = Number.isFinite(dt) ? Math.max(0, Math.min(.1, dt)) : 0;
    this.strike.time += elapsed;
    if (this.strike.time < this.strike.duration) return;
    const next = this.queued;
    this.reset();
    if (next) this.punch(next); // Preserve frame zero for the next anticipation pose.
  }
}

export function gloveContact(previous, current, bag, radius, halfHeight) {
  const dx = current.x - previous.x;
  const dz = current.z - previous.z;
  const length = dx * dx + dz * dz;
  const projection = (bag.x - previous.x) * dx + (bag.z - previous.z) * dz;
  const time = length ? Math.max(0, Math.min(1, projection / length)) : 1;
  const height = previous.y + time * (current.y - previous.y);
  return Math.abs(height - bag.y) <= halfHeight &&
    Math.hypot(previous.x + time * dx - bag.x, previous.z + time * dz - bag.z) <= radius;
}
