export function createCharacter(THREE) {
  const root = new THREE.Group();
  const sphere = new THREE.SphereGeometry(1, 16, 12);
  const fabric = new THREE.MeshStandardMaterial({ color: 0x233f45, roughness: .9 });
  const trousers = new THREE.MeshStandardMaterial({ color: 0x20232b, roughness: .92 });
  const shoe = new THREE.MeshStandardMaterial({ color: 0xd3d0bd, roughness: .85 });
  const skin = new THREE.MeshStandardMaterial({ color: 0xa46a48, roughness: .83 });
  const hair = new THREE.MeshStandardMaterial({ color: 0x222021, roughness: 1 });
  const clothTrim = new THREE.MeshStandardMaterial({ color: 0x56767b, roughness: .9 });
  const leather = new THREE.MeshStandardMaterial({ color: 0xaa382f, roughness: .56 });

  function sculpt(parent, material, x, y, z, width, height, depth) {
    const mesh = new THREE.Mesh(sphere, material);
    mesh.position.set(x, y, z);
    mesh.scale.set(width, height, depth);
    parent.add(mesh);
    return mesh;
  }

  function joint(parent, x, y, z) {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    parent.add(group);
    return group;
  }

  const pelvis = joint(root, 0, 2.98, 0);
  sculpt(pelvis, trousers, 0, -.14, 0, .64, .40, .385);
  const chest = joint(pelvis, 0, .03, 0);
  const shirtProfile = [
    [.04, -.22], [.62, -.20], [.70, -.12], [.69, .26], [.73, .55],
    [.87, .94], [.91, 1.17], [.80, 1.31], [.41, 1.46], [.26, 1.47],
  ].map(([width, height]) => new THREE.Vector2(width, height));
  const shirt = new THREE.Mesh(new THREE.LatheGeometry(shirtProfile, 24), fabric);
  shirt.scale.z = .47;
  chest.add(shirt);
  sculpt(chest, skin, 0, 1.49, 0, .25, .31, .23);
  sculpt(chest, clothTrim, 0, 1.46, 0, .28, .052, .24);
  const head = joint(chest, 0, 1.81, .01);
  sculpt(head, skin, 0, .15, 0, .38, .51, .37);
  sculpt(head, skin, 0, .02, .10, .31, .31, .30);
  sculpt(head, skin, 0, .11, .35, .09, .09, .09);
  sculpt(head, hair, 0, .42, -.04, .384, .27, .38);
  const arms = [];
  const legs = [];
  for (const side of [-1, 1]) {
    sculpt(head, skin, side * .37, .12, -.015, .072, .14, .080);
    sculpt(head, hair, side * .14, .22, .34, .056, .026, .022);
    const shoulder = joint(chest, side * .79, 1.10, 0);
    sculpt(shoulder, fabric, 0, -.17, 0, .30, .40, .30);
    sculpt(shoulder, skin, 0, -.60, 0, .205, .50, .20);
    const elbow = joint(shoulder, 0, -.91, 0);
    sculpt(elbow, skin, 0, -.33, 0, .173, .49, .17);
    const hand = joint(elbow, 0, -.79, 0);
    sculpt(hand, skin, 0, -.08, 0, .15, .24, .13);
    const glove = sculpt(hand, leather, 0, -.14, .045, .255, .325, .24);
    arms.push({ shoulder, elbow, glove, hand });
    const hip = joint(pelvis, side * .35, -.15, 0);
    sculpt(hip, trousers, 0, -.64, 0, .34, .83, .33);
    const knee = joint(hip, 0, -1.37, 0);
    sculpt(knee, trousers, 0, -.55, 0, .248, .76, .257);
    sculpt(knee, shoe, 0, -1.28, .14, .253, .16, .41);
    legs.push({ hip, knee });
  }

  let gait = 0;
  let blend = 0;
  let gaitSpeed = 0;
  let slipBlend = 0;
  function animate(dt, speed, boxing, strike, guard, slip, stance, stairs, retreat) {
    gaitSpeed += (speed - gaitSpeed) * (1 - Math.exp(-15 * dt));
    slipBlend += (slip - slipBlend) * (1 - Math.exp(-20 * dt));
    const intensity = Math.min(gaitSpeed / 7.25, 1);
    const run = boxing ? 0 : Math.min(1, Math.max(0, (gaitSpeed - 8) / 6));
    blend += ((boxing ? 1 : 0) - blend) * (1 - Math.exp(-13 * dt));
    gait += dt * gaitSpeed * (1.30 - .32 * run);
    const wave = Math.sin(gait) * (retreat ? -1 : 1);
    const extension = strike ? Math.sin(Math.PI / 2 * Math.min(1,
      strike.time <= strike.peak ? strike.time / strike.peak :
        Math.max(0, (strike.duration - strike.time) / (strike.duration - strike.peak)))) : 0;
    const turn = strike ? strike.turn * extension * (strike.side ? -1 : 1) : 0;
    const lead = stance === 'orthodox' ? -1 : 1;
    pelvis.position.y = 2.98 + Math.abs(wave) * intensity * .07 - blend * .16;
    pelvis.rotation.y = blend * lead * .13 + turn * .34;
    chest.rotation.y = blend * lead * .16 + turn * .66;
    chest.rotation.z = slipBlend * .23 + (1 - blend) * wave * intensity * .024;
    chest.rotation.x = intensity * .08 + blend * .08 + run * .12;
    head.rotation.y = -chest.rotation.y * .55;
    for (let index = 0; index < 2; index++) {
      const side = index ? 1 : -1;
      const { shoulder, elbow, glove } = arms[index];
      const isLead = side === lead;
      const reach = strike?.side === index ? extension : 0;
      const windup = strike?.side === index ? Math.sin(Math.PI * reach) : 0;
      const { hip, knee } = legs[index];
      hip.rotation.x = wave * side * intensity * (.52 - blend * .24 + run * .22) +
        blend * (isLead ? -.16 : .13);
      hip.rotation.z = side * blend * .10;
      knee.rotation.x = Math.max(0, -wave * side) * intensity * (stairs ? .89 : .58 + run * .48) + blend * .13;
      shoulder.rotation.x = (1 - blend) * -wave * side * intensity * (.42 + run * .23) -
        blend * (guard ? .84 : isLead ? .72 : .50) -
        reach * (strike?.rise ? .60 : .77) + windup * (strike?.rise ? .55 : 0);
      shoulder.rotation.z = side * (.14 + blend * .035 +
        windup * (strike?.arc ? .82 : .02) - reach * (strike?.tuck ?? 0));
      shoulder.rotation.y = -side * (blend * .14 + reach * (strike?.aim ?? (strike?.arc ? .78 : .22)));
      elbow.rotation.x = -.13 - blend * (guard ? 1.37 : 1.18) + reach * (strike?.arc ? .40 : 1.17);
      glove.visible = boxing || blend > .50;
    }
  }

  return { root, arms, animate };
}
