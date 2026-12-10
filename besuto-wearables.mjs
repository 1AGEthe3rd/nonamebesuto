// Original procedural wearables for the Phase 001 review rig.
export function createBesutoWearables(THREE) {
  const group = name => {
    const node = new THREE.Group();
    node.name = name;
    return node;
  };
  const material = (color, roughness, extra = {}) => new THREE.MeshStandardMaterial({
    color, roughness, ...extra,
  });
  const olive = material(0x596346, .85);
  const oliveLight = material(0x78805c, .78);
  const oliveDark = material(0x3c4631, .88);
  const black = material(0x242729, .9);
  const rubber = material(0x171b18, .96);
  const shell = material(0xf0efe8, .36);
  const glass = material(0x3af78f, .27, { emissive: 0x0bc35e, emissiveIntensity: .34 });
  const sphere = new THREE.SphereGeometry(1, 24, 16);

  function shape(parent, geometry, finish, x, y, z, width, height, depth) {
    const mesh = new THREE.Mesh(geometry, finish);
    mesh.position.set(x, y, z);
    mesh.scale.set(width, height, depth);
    parent.add(mesh);
    return mesh;
  }

  function oval(parent, finish, x, y, z, width, height, depth) {
    return shape(parent, sphere, finish, x, y, z, width, height, depth);
  }

  const outline = new THREE.Shape();
  outline.moveTo(-.4, -.4);
  outline.lineTo(.4, -.4);
  outline.lineTo(.4, .4);
  outline.lineTo(-.4, .4);
  outline.closePath();
  const rounded = new THREE.ExtrudeGeometry(outline, {
    depth: .8, bevelEnabled: true, bevelThickness: .1, bevelSize: .1,
    bevelSegments: 3, steps: 1,
  });
  rounded.translate(0, 0, -.4);
  function panel(parent, finish, x, y, z, width, height, depth) {
    return shape(parent, rounded, finish, x, y, z, width, height, depth);
  }

  const headwear = group('Besuto | white shell and green visor');
  oval(headwear, shell, 0, .19, .01, .52, .57, .48);
  const surround = new THREE.SphereGeometry(1, 24, 8, Math.PI * .20, Math.PI * .60,
    Math.PI * .36, Math.PI * .23);
  shape(headwear, surround, black, 0, .20, .026, .532, .58, .49);
  const lens = new THREE.SphereGeometry(1, 24, 8, Math.PI * .225, Math.PI * .55,
    Math.PI * .398, Math.PI * .16);
  shape(headwear, lens, glass, 0, .20, .029, .539, .585, .502);
  const neck = group('Besuto | mask collar');
  oval(neck, black, 0, 1.49, 0, .28, .23, .27);

  const shirt = group('Besuto | olive utility shirt');
  const profile = [[.04, -.20], [.62, -.20], [.69, -.10], [.68, .31],
    [.75, .78], [.86, 1.15], [.77, 1.31], [.33, 1.46], [.24, 1.46]];
  shape(shirt, new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), 24),
    olive, 0, 0, 0, 1, 1, .47);
  const vest = group('Besuto | modular utility vest');
  panel(vest, oliveDark, 0, .64, -.31, 1.32, 1.08, .31);
  for (const side of [-1, 1]) {
    panel(vest, oliveDark, side * .34, .65, .28, .70, 1.05, .33);
    panel(vest, black, side * .45, 1.23, .07, .22, .43, .64);
    panel(vest, oliveLight, side * .34, .39, .472, .5, .46, .17);
    panel(vest, oliveDark, side * .34, .55, .565, .5, .11, .055);
    panel(vest, olive, side * .30, .63, -.495, .44, .53, .22);
  }
  panel(vest, black, 0, .65, .437, .073, .96, .05);
  panel(vest, oliveLight, 0, 1.046, -.497, .60, .14, .08);

  const logo = new THREE.TextureLoader().load(new URL('./favicon-brand.svg', import.meta.url).href);
  logo.colorSpace = THREE.SRGBColorSpace;
  const badge = new THREE.MeshBasicMaterial({ map: logo, transparent: true });
  const badgePlane = new THREE.PlaneGeometry(.33, .33);
  const chestBadge = new THREE.Mesh(badgePlane, badge);
  chestBadge.position.set(-.34, .88, .456);
  vest.add(chestBadge);
  const backBadge = new THREE.Mesh(badgePlane, badge);
  backBadge.scale.setScalar(1.25);
  backBadge.position.set(0, .94, -.502);
  backBadge.rotation.y = Math.PI;
  vest.add(backBadge);

  const waist = group('Besuto | cargo waistband');
  oval(waist, black, 0, -.14, 0, .65, .38, .385);
  panel(waist, rubber, 0, .01, .33, 1.05, .14, .16);
  panel(waist, oliveLight, 0, .01, .445, .24, .14, .06);

  function sleeves() {
    const upper = group('Besuto | upper sleeve');
    oval(upper, olive, 0, -.22, 0, .30, .45, .30);
    oval(upper, olive, 0, -.60, 0, .234, .50, .22);
    const fore = group('Besuto | forearm sleeve');
    oval(fore, olive, 0, -.34, 0, .183, .49, .18);
    panel(fore, oliveDark, 0, -.67, 0, .34, .18, .35);
    return { upper, fore };
  }

  function gloves(side) {
    const glove = group('Besuto | olive boxing glove');
    oval(glove, olive, 0, -.14, .045, .255, .325, .24);
    oval(glove, oliveLight, -side * .145, -.19, .115, .112, .20, .13);
    panel(glove, oliveDark, 0, .02, 0, .41, .23, .39);
    panel(glove, black, 0, .08, .21, .29, .09, .04);
    return glove;
  }

  function pants(side) {
    const upper = group('Besuto | cargo thigh');
    oval(upper, black, 0, -.64, 0, .34, .83, .33);
    panel(upper, black, side * .264, -.65, .03, .245, .58, .46);
    panel(upper, rubber, side * .344, -.39, .04, .10, .14, .43);
    const lower = group('Besuto | cargo shin');
    oval(lower, black, 0, -.51, 0, .248, .71, .257);
    return { upper, lower };
  }

  function boots() {
    const boot = group('Besuto | olive utility boot');
    panel(boot, oliveDark, 0, -1.00, -.02, .45, .59, .46);
    panel(boot, olive, 0, -1.22, .15, .53, .32, .77);
    panel(boot, rubber, 0, -1.375, .14, .55, .12, .81);
    for (const y of [-1.02, -1.09, -1.16]) {
      panel(boot, oliveLight, 0, y, .228, .24, .031, .035);
    }
    return boot;
  }

  return { headwear, neck, shirt, vest, waist, sleeves, gloves, pants, boots };
}
