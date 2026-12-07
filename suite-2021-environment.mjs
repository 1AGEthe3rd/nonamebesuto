/**
 * NNB Suite 2021 playable-space pass.
 *
 * Game-space proportions are schematic, not surveyed dimensions. The real-world
 * target is the advertised 5,750 sq ft first-floor Suite 2021 at 2021–2033 NE MLK.
 * Existing game controls, ring, bag training, and HQ1 return behavior are retained.
 */
export function addSuite2021Environment(THREE, scene, { box, cyl, text, light, marker }) {
  const metal = 0x343c3d;
  const warm = 0xc58b61;
  const cream = 0xe9ddc8;
  const neon = 0x8cff32;

  // Arrival identity: warehouse-style entrance and a dedicated NNB welcome point.
  box(5.4, .18, 1.0, 8.4, .20, 11.8, 0x202829);
  box(4.9, .10, .72, 8.4, .36, 11.8, 0x4a514d);
  text('NNB  /  SUITE 2021', 8.4, 2.72, 10.1, .78, '#f4ead7');
  text('WELCOME · CHECK IN · BEGIN', 8.4, 2.12, 10.1, .30, '#9de8b7');
  box(.08, 2.7, .08, 5.75, 1.35, 11.1, warm);
  box(.08, 2.7, .08, 11.05, 1.35, 11.1, warm);
  marker('NNB reception', 8.4, 1.25, 9.6,
    'Welcome to NNB. Check in, choose a training session, and begin your fighter journey.');

  // Reception counter and waiting bench are kept outside the central training lane.
  box(3.5, .92, .82, 8.4, .52, 8.3, 0x343b39);
  box(3.56, .08, .88, 8.4, 1.02, 8.3, warm);
  text('CHECK IN', 8.4, 1.48, 7.86, .42, '#f4ead7');
  box(3.0, .16, .62, 11.1, .32, 12.6, 0x725b48);
  for (const x of [9.9, 12.3]) box(.12, .32, .12, x, .16, 12.6, metal);

  // Training floor lanes: thin, low-profile markings distinguish activities.
  // These are game-design zones, not architectural walls or measured partitions.
  const lane = (x, z, w, d, color) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .065, side: THREE.DoubleSide })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, .018, z);
    scene.add(m);
    return m;
  };
  lane(-9.3, 8.0, 8.5, 8.0, 0x4a9f82);
  lane(8.5, -10.8, 9.0, 6.5, 0xb98968);
  lane(-8.5, -9.8, 8.5, 6.0, 0x8d83aa);
  lane(0, 5.2, 8.5, 5.8, 0x79a987);

  // Dedicated movement / mobility corner inspired by the property's studio history.
  box(7.5, .10, .08, -9.2, .12, 12.0, 0x52625c);
  for (let x = -12.0; x <= -6.0; x += 1.5) {
    box(.07, .07, 4.0, x, .08, 8.5, 0x52625c);
  }
  text('MOVEMENT + MOBILITY', -9.2, 3.85, -15.55, .62, '#c8e7d8');
  marker('Mobility studio', -9.2, 1.0, 8.2,
    'Movement, stretching, balance and recovery drills. This is a proposed NNB training zone.');

  // Strength and conditioning station: low-profile racks and storage, not blocking circulation.
  for (const x of [6.2, 8.2, 10.2]) {
    box(.12, 2.3, .12, x, 1.15, -11.6, metal);
    box(1.35, .12, .62, x, 2.25, -11.6, 0x59615d);
    for (const z of [-12.0, -11.2]) cyl(.20, .20, .12, x, .34, z, 0x9a8b78, 16);
  }
  text('STRENGTH + CONDITIONING', 8.2, 3.85, -15.55, .58, '#f1c5a4');
  marker('Conditioning station', 8.2, 1.0, -9.2,
    'Strength, stamina and athletic conditioning challenges.');

  // Footwork and technique practice zone.
  for (let i = 0; i < 5; i++) {
    const x = -11.2 + i * 1.15;
    box(.055, .025, 3.8, x, .035, -7.7, 0x8a75c8);
  }
  text('FOOTWORK + TECHNIQUE', -8.8, 3.78, -15.55, .58, '#d6cafa');
  marker('Footwork drills', -8.7, 1.0, -5.9,
    'Practice footwork patterns, movement and technique challenges.');

  // Mezzanine-inspired viewing deck: intentionally a visual concept pending real
  // dimensions, structural load, stair/guardrail and occupancy verification.
  box(9.0, .22, 5.2, -9.6, 3.75, -12.2, 0x4a4a43);
  box(9.0, .12, .16, -9.6, 4.25, -9.55, metal);
  box(.12, .62, 5.2, -14.0, 4.15, -12.2, metal);
  box(.12, .62, 5.2, -5.2, 4.15, -12.2, metal);
  for (let x = -13.2; x <= -6.0; x += 1.2) {
    box(.045, .55, .045, x, 4.12, -9.62, warm);
  }
  text('NNB VIEWING DECK · CONCEPT', -9.6, 4.82, -15.35, .40, '#f0d9b7');
  marker('Viewing deck concept', -9.5, 4.45, -11.2,
    'Conceptual mezzanine use. Real access, structure, guardrails and occupancy must be verified before any landlord or construction plan relies on it.');

  // Overhead wayfinding: a second, larger sign layer makes the training
  // destinations legible while approaching from the center of the room.
  const wayfinding = (label, x, z, color) => {
    box(5.8, .10, .42, x, 5.45, z, 0x202a29);
    box(5.55, .035, .035, x, 5.51, z + .22, color);
    text(label, x, 5.72, z + .205, .42, color === 0xb98968 ? '#f1c5a4' : color === 0x8d83aa ? '#d6cafa' : '#c8e7d8');
  };
  wayfinding('MOVEMENT  /  MOBILITY', -9.2, 5.1, 0x79a987);
  wayfinding('STRENGTH  /  CONDITIONING', 8.2, -10.8, 0xb98968);
  wayfinding('FOOTWORK  /  TECHNIQUE', -8.5, -9.8, 0x8d83aa);

  // Equipment storage and original brand treatment.
  box(3.8, .12, .72, 12.4, .68, 3.2, 0x3b4140);
  for (let x = 10.9; x <= 13.9; x += 1.0) {
    box(.12, .9, .48, x, .48, 3.2, metal);
  }
  text('BESUTO FIGHTER PROGRAM', 0, 5.55, -15.42, .58, '#f4ead7');
  light(0x8cff32, 12, 0, 5.7, -2.5, 18);
  light(0xe6a46f, 10, -9.4, 5.1, 8.0, 14);
}
