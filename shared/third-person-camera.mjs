const PROBE_OFFSETS = [[0, 0], [-.24, 0], [.24, 0], [0, -.22], [0, .22]];
const SIDE_ANGLES = [.56, -.56, 1.08, -1.08];

export class ThirdPersonCamera {
  constructor(THREE, camera, obstacles, distance, height) {
    this.camera = camera;
    this.obstacles = obstacles;
    this.height = height;
    this.target = new THREE.Vector3();
    this.direction = new THREE.Vector3();
    this.origin = new THREE.Vector3();
    this.right = new THREE.Vector3();
    this.ray = new THREE.Raycaster();
    this.hits = [];
    this.reset(distance);
  }

  reset(distance) {
    this.distance = distance;
    this.trackY = null;
    this.orbitOffset = 0;
  }

  clearance(yaw, pitch, distance, shoulder) {
    this.direction.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch),
      Math.cos(yaw) * Math.cos(pitch));
    this.right.set(Math.cos(yaw), 0, -Math.sin(yaw));
    this.direction.multiplyScalar(distance).addScaledVector(this.right, shoulder).normalize();
    this.ray.far = distance + .25;
    let allowed = distance;

    for (const [x, y] of PROBE_OFFSETS) {
      this.origin.copy(this.target).addScaledVector(this.right, x);
      this.origin.y += y;
      this.ray.set(this.origin, this.direction);
      this.hits.length = 0;
      this.ray.intersectObjects(this.obstacles, false, this.hits);
      if (this.hits.length) allowed = Math.min(allowed, Math.max(.12, this.hits[0].distance - .24));
    }
    return allowed;
  }

  follow(position, yaw, pitch, dt, distance, height, shoulder = 0) {
    this.height += (height - this.height) * (1 - Math.exp(-9 * dt));
    this.target.copy(position);
    if (this.trackY === null || Math.abs(this.trackY - position.y) > 2) this.trackY = position.y;
    this.trackY += (position.y - this.trackY) * (1 - Math.exp(-16 * dt));
    this.target.y = this.trackY + this.height;

    let desiredOffset = 0;
    const direct = this.clearance(yaw, pitch, distance, shoulder);
    const checkSides = direct < (this.orbitOffset ? 4.7 : 3.4);
    if (checkSides) {
      // Look for room on the same side first so small obstructions do not flip the view.
      let best = direct;
      const preferred = this.orbitOffset;
      const angles = preferred ? [preferred, ...SIDE_ANGLES] : SIDE_ANGLES;
      for (const angle of angles) {
        const allowed = this.clearance(yaw + angle, pitch, distance, shoulder);
        const score = allowed - Math.abs(angle) * .8 - (preferred * angle < 0 ? .8 : 0);
        if (score > best + .1) {
          best = score;
          desiredOffset = angle;
        }
        if (allowed >= distance && desiredOffset === angle) break;
      }
    }
    this.orbitOffset += (desiredOffset - this.orbitOffset) * (1 - Math.exp(-8 * dt));
    if (Math.abs(this.orbitOffset) < .004) this.orbitOffset = 0;

    const allowed = checkSides || this.orbitOffset
      ? this.clearance(yaw + this.orbitOffset, pitch, distance, shoulder) : direct;
    this.distance = Math.min(allowed, distance + (this.distance - distance) * Math.exp(-8 * dt));
    this.camera.up.set(0, 1, 0);
    this.camera.position.copy(this.target).addScaledVector(this.direction, this.distance);
    this.target.addScaledVector(this.right, shoulder * .4 * this.distance / distance);
    this.camera.lookAt(this.target);
  }
}
