const PROBE_OFFSETS = [[0, 0], [-.16, 0], [.16, 0], [0, -.15], [0, .15]];

export class ThirdPersonCamera {
  constructor(THREE, camera, obstacles, distance, height) {
    this.camera = camera;
    this.obstacles = obstacles;
    this.distance = distance;
    this.height = height;
    this.target = new THREE.Vector3();
    this.direction = new THREE.Vector3();
    this.origin = new THREE.Vector3();
    this.right = new THREE.Vector3();
    this.ray = new THREE.Raycaster();
    this.hits = [];
  }

  follow(position, yaw, pitch, dt, distance, height) {
    this.height += (height - this.height) * (1 - Math.exp(-9 * dt));
    this.target.copy(position);
    this.target.y += this.height;
    this.direction.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch),
      Math.cos(yaw) * Math.cos(pitch));
    this.right.set(Math.cos(yaw), 0, -Math.sin(yaw));

    let allowed = distance;
    this.ray.far = distance + .25;
    for (const [x, y] of PROBE_OFFSETS) {
      this.origin.copy(this.target).addScaledVector(this.right, x);
      this.origin.y += y;
      this.ray.set(this.origin, this.direction);
      this.hits.length = 0;
      this.ray.intersectObjects(this.obstacles, false, this.hits);
      if (this.hits.length) allowed = Math.min(allowed, Math.max(.12, this.hits[0].distance - .24));
    }

    this.distance = Math.min(allowed, distance + (this.distance - distance) * Math.exp(-8 * dt));
    this.camera.up.set(0, 1, 0);
    this.camera.position.copy(this.target).addScaledVector(this.direction, this.distance);
    this.camera.lookAt(this.target);
  }
}
