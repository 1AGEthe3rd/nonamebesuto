const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

export function movementSpeed(strength, { sprint, walk, stairs, boxing, guard, analogRun }) {
  strength = clamp(strength, 0, 1);
  if (boxing) return strength * (guard ? 2.45 : 4.55);
  if (stairs || walk) return strength * (stairs ? 4.7 : 5);
  if (analogRun) {
    // Inner range walks; the outer range blends continuously into running.
    const walkSpeed = 5.0 * Math.min(1, strength / .62);
    const t = clamp((strength - .62) / .38, 0, 1);
    return walkSpeed + 9.8 * t * t * (3 - 2 * t);
  }
  const jog = 8.6 * strength ** 1.35;
  const runBlend = clamp((strength - .72) / .28, 0, 1);
  return jog + (sprint ? 6.2 * runBlend * runBlend : 0);
}

export function steer(velocity, move, yaw, dt, options) {
  const strength = Math.hypot(move.x, move.y);
  const speed = strength ? movementSpeed(strength, options) / strength : 0;
  const cosine = Math.cos(yaw), sine = Math.sin(yaw);
  const x = (move.x * cosine + move.y * sine) * speed;
  const z = (move.y * cosine - move.x * sine) * speed;
  const turning = x * velocity.x + z * velocity.z < 0;
  const rate = options.boxing ? (!strength ? 19 : turning ? 23 : 12) : !strength ? 12 : turning ? 11 : 8.5;
  const alpha = 1 - Math.exp(-rate * dt);
  velocity.x += (x - velocity.x) * alpha;
  velocity.z += (z - velocity.z) * alpha;
}

export function turnToward(current, target, dt, rate = 13) {
  const delta = Math.atan2(Math.sin(target - current), Math.cos(target - current));
  return current + delta * (1 - Math.exp(-rate * dt));
}
