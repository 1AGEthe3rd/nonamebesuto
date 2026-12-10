// Original procedural meshes and materials for Besuto’s wearable modules.
export function createBesutoWearables(THREE) {
  const group = name => {
    const node = new THREE.Group();
    node.name = name;
    return node;
  };
  const material = (color, roughness, extra = {}) => new THREE.MeshStandardMaterial({
    color, roughness, ...extra,
  });
  const olive = material(0x687352, .82);
  const oliveLight = material(0x89926b, .74);
  const oliveDark = material(0x485339, .88);
  const black = material(0x282d31, .88);
  const rubber = material(0x171b18, .96);
  const shell = material(0xf4f3ed, .34);
  const glass = material(0x3af78f, .27, { emissive: 0x0bc35e, emissiveIntensity: .34 });
  const leather = material(0x596446, .40);
  const leatherTrim = material(0x919875, .55);
  const hardware = material(0x919b83, .39, { metalness: .46 });
  const webbing = material(0x30392c, .92);
  const sole = material(0x1a201e, .88);
  const weaveCanvas = document.createElement('canvas');
  weaveCanvas.width = weaveCanvas.height = 64;
  const weave = weaveCanvas.getContext('2d');
  weave.fillStyle = '#777';
  weave.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 64; i += 4) {
    weave.fillStyle = '#aaa';
    weave.fillRect(i, 0, 1, 64);
    weave.fillStyle = '#535353';
    weave.fillRect(0, i + 2, 64, 1);
  }
  const fabricBump = new THREE.CanvasTexture(weaveCanvas);
  fabricBump.wrapS = fabricBump.wrapT = THREE.RepeatWrapping;
  fabricBump.repeat.set(3, 3);
  for (const finish of [olive, oliveDark, oliveLight, black, webbing]) {
    finish.bumpMap = fabricBump;
    finish.bumpScale = .013;
  }
  const sphere = new THREE.SphereGeometry(1, 32, 22);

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
  outline.moveTo(-.25, -.4);
  outline.lineTo(.25, -.4);
  outline.quadraticCurveTo(.4, -.4, .4, -.25);
  outline.lineTo(.4, .25);
  outline.quadraticCurveTo(.4, .4, .25, .4);
  outline.lineTo(-.25, .4);
  outline.quadraticCurveTo(-.4, .4, -.4, .25);
  outline.lineTo(-.4, -.25);
  outline.quadraticCurveTo(-.4, -.4, -.25, -.4);
  const rounded = new THREE.ExtrudeGeometry(outline, {
    depth: .8, bevelEnabled: true, bevelThickness: .1, bevelSize: .1,
    bevelSegments: 3, steps: 1, curveSegments: 4,
  });
  rounded.translate(0, 0, -.4);
  function panel(parent, finish, x, y, z, width, height, depth) {
    return shape(parent, rounded, finish, x, y, z, width, height, depth);
  }

  function piping(parent, finish, points, radius = .014) {
    const path = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)));
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(path, 14, radius, 5, false), finish);
    parent.add(mesh);
  }

  function tapered(parent, finish, profile, depth) {
    const points = profile.map(point => new THREE.Vector2(...point));
    const mesh = new THREE.Mesh(new THREE.LatheGeometry(points, 20), finish);
    mesh.scale.z = depth;
    parent.add(mesh);
  }

  const headwear = group('Besuto | white shell and green visor');
  oval(headwear, shell, 0, .19, .01, .52, .575, .48);
  const surround = new THREE.SphereGeometry(1, 24, 8, Math.PI * .20, Math.PI * .60,
    Math.PI * .372, Math.PI * .203);
  shape(headwear, surround, black, 0, .20, .026, .532, .58, .49);
  const lens = new THREE.SphereGeometry(1, 24, 8, Math.PI * .225, Math.PI * .55,
    Math.PI * .398, Math.PI * .149);
  shape(headwear, lens, glass, 0, .20, .029, .539, .585, .502);
  piping(headwear, material(0x868e81, .62), [
    [-.451, .04, -.22], [-.34, -.14, -.30], [0, -.225, -.347], [.34, -.14, -.30], [.451, .04, -.22],
  ], .009);
  const neck = group('Besuto | mask collar');
  oval(neck, black, 0, 1.49, 0, .28, .23, .27);

  const shirt = group('Besuto | olive utility shirt');
  const profile = [[.04, -.20], [.62, -.20], [.69, -.10], [.68, .31],
    [.75, .78], [.86, 1.15], [.77, 1.31], [.33, 1.46], [.24, 1.46]];
  shape(shirt, new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), 24),
    olive, 0, 0, 0, 1, 1, .47);
  const vest = group('Besuto | modular utility vest');
  oval(vest, oliveDark, 0, .62, -.285, .68, .61, .23);
  for (const side of [-1, 1]) {
    const body = oval(vest, oliveDark, side * .33, .68, .287, .41, .60, .23);
    body.rotation.z = side * .11;
    panel(vest, black, side * .45, 1.23, .07, .22, .43, .64);
    panel(vest, oliveLight, side * .34, .39, .472, .5, .46, .17);
    panel(vest, oliveDark, side * .34, .55, .565, .5, .11, .07);
    panel(vest, webbing, side * .34, .29, .566, .10, .28, .042);
    panel(vest, hardware, side * .34, .39, .593, .15, .093, .054);
    piping(vest, leatherTrim, [[side * .17, .51, .555], [side * .16, .29, .558],
      [side * .22, .203, .551], [side * .46, .203, .551], [side * .53, .29, .558]], .008);
    panel(vest, olive, side * .30, .63, -.495, .44, .53, .22);
  }
  panel(vest, black, 0, .65, .437, .073, .96, .05);
  panel(vest, oliveLight, 0, 1.046, -.497, .60, .14, .08);

  const logo = new THREE.TextureLoader().load(new URL('./favicon-brand.svg', import.meta.url).href);
  logo.colorSpace = THREE.SRGBColorSpace;
  const badge = new THREE.MeshBasicMaterial({ map: logo, transparent: true });
  const badgePlane = new THREE.PlaneGeometry(.33, .33);
  const chestBadge = new THREE.Mesh(badgePlane, badge);
  chestBadge.position.set(-.39, .88, .528);
  vest.add(chestBadge);
  const backBadge = new THREE.Mesh(badgePlane, badge);
  backBadge.scale.setScalar(1.25);
  backBadge.position.set(0, .94, -.502);
  backBadge.rotation.y = Math.PI;
  vest.add(backBadge);

  const sling = group('Besuto | removable cross-body sling kit');
  const frontStrap = panel(sling, webbing, -.06, .75, .57, .145, 1.37, .069);
  frontStrap.rotation.z = .50;
  const buckle = panel(sling, hardware, -.18, .98, .632, .205, .135, .068);
  buckle.rotation.z = .50;
  const inset = panel(sling, webbing, -.18, .98, .673, .123, .069, .028);
  inset.rotation.z = .50;
  const backStrap = panel(sling, webbing, .025, .82, -.504, .16, 1.17, .076);
  backStrap.rotation.z = .55;
  const shoulderBridge = panel(sling, webbing, -.35, 1.33, .03, .16, .13, .88);
  shoulderBridge.rotation.z = -.15;
  const pouch = group('Besuto | sprung sling pouch');
  pouch.position.set(.36, .70, -.55);
  sling.add(pouch);
  panel(pouch, oliveDark, 0, -.25, -.145, .86, .69, .34);
  panel(pouch, olive, 0, -.26, -.30, .79, .56, .21);
  panel(pouch, webbing, 0, -.08, -.412, .67, .052, .039);
  panel(pouch, hardware, .27, -.102, -.44, .044, .13, .045);
  piping(pouch, leatherTrim, [[-.34,-.16,-.401], [-.34,-.44,-.399],
    [-.25,-.50,-.394], [.25,-.50,-.394], [.34,-.43,-.399]], .009);
  const pouchBadge = new THREE.Mesh(badgePlane, badge);
  pouchBadge.position.set(0, -.28, -.416);
  pouchBadge.scale.setScalar(.74);
  pouchBadge.rotation.y = Math.PI;
  pouch.add(pouchBadge);
  const strapTail = group('Besuto | sprung adjustment tab');
  strapTail.position.set(.28, .25, .58);
  panel(strapTail, webbing, 0, -.08, .015, .125, .23, .045);
  sling.add(strapTail);

  const waist = group('Besuto | cargo waistband');
  oval(waist, black, 0, -.14, 0, .65, .38, .385);
  panel(waist, rubber, 0, .01, .33, 1.05, .14, .16);
  panel(waist, oliveLight, 0, .01, .445, .24, .14, .06);

  function sleeves() {
    const upper = group('Besuto | upper sleeve');
    tapered(upper, olive, [[.08,-1.04],[.185,-.94],[.222,-.67],[.264,-.36],
      [.291,-.14],[.263,.034],[.150,.13],[.03,.15]], .98);
    const fore = group('Besuto | forearm sleeve');
    tapered(fore, olive, [[.05,-.81],[.154,-.735],[.173,-.47],[.198,-.18],
      [.194,-.015],[.128,.106],[.045,.12]], .98);
    panel(fore, oliveDark, 0, -.67, 0, .34, .18, .35);
    return { upper, fore };
  }

  function gloves(side) {
    const glove = group('Besuto | olive boxing glove');
    oval(glove, leather, 0, -.16, .062, .258, .308, .251);
    oval(glove, leather, -side * .155, -.215, .126, .113, .18, .134);
    piping(glove, leatherTrim, [[-.22,-.19,.17], [-.17,-.31,.22], [0,-.366,.252], [.17,-.31,.22], [.22,-.19,.17]], .010);
    panel(glove, oliveDark, 0, .02, 0, .41, .23, .39);
    panel(glove, black, 0, .08, .21, .29, .09, .04);
    return glove;
  }

  function pants(side) {
    const upper = group('Besuto | cargo thigh');
    tapered(upper, black, [[.08,-1.47],[.212,-1.34],[.252,-1.10],[.30,-.71],
      [.335,-.30],[.312,-.005],[.19,.08]], .99);
    panel(upper, black, side * .264, -.65, .03, .245, .58, .46);
    panel(upper, rubber, side * .344, -.39, .04, .10, .14, .43);
    const lower = group('Besuto | cargo shin');
    tapered(lower, black, [[.08,-1.19],[.18,-1.13],[.227,-.71],[.252,-.42],[.227,-.11],[.18,.07]], 1.02);
    return { upper, lower };
  }

  function boots() {
    const boot = group('Besuto | olive utility boot');
    panel(boot, oliveDark, 0, -1.00, -.02, .45, .59, .46);
    oval(boot, leather, 0, -1.238, .145, .266, .187, .39);
    panel(boot, sole, 0, -1.365, .14, .56, .12, .81);
    panel(boot, oliveLight, 0, -1.318, .14, .551, .047, .79);
    for (const y of [-1.02, -1.09, -1.16]) {
      panel(boot, oliveLight, 0, y, .228, .24, .031, .035);
    }
    return boot;
  }

  return { headwear, neck, shirt, vest, waist, sleeves, gloves, pants, boots, sling, pouch, strapTail };
}
