import { createBesutoWearables } from './besuto-wearables.mjs';

export function createCharacter(THREE) {
  const root = new THREE.Group();
  root.name = 'Besuto';
  const sockets = new Map();
  const equipped = new Map();
  const wardrobe = createBesutoWearables(THREE);

  function joint(parent, name, x, y, z) {
    const group = new THREE.Group();
    group.name = name;
    group.position.set(x, y, z);
    parent.add(group);
    return group;
  }

  function mount(slot, parent, asset) {
    sockets.set(slot, parent);
    equip(slot, asset);
  }

  function equip(slot, asset) {
    const socket = sockets.get(slot);
    if (!socket) throw new RangeError(`Unknown Besuto socket: ${slot}`);
    equipped.get(slot)?.removeFromParent();
    if (asset) {
      socket.add(asset);
      equipped.set(slot, asset);
    } else equipped.delete(slot);
  }

  const pelvis = joint(root, 'pelvis', 0, 2.98, 0);
  const chest = joint(pelvis, 'chest', 0, .03, 0);
  const head = joint(chest, 'head', 0, 1.81, .01);
  mount('waist', pelvis, wardrobe.waist);
  mount('shirt', chest, wardrobe.shirt);
  mount('vest', chest, wardrobe.vest);
  mount('collar', chest, wardrobe.neck);
  mount('headwear', head, wardrobe.headwear);
  const arms = [];
  const legs = [];
  for (const [name, side] of [['left', -1], ['right', 1]]) {
    const shoulder = joint(chest, `${name}.shoulder`, side * .79, 1.10, 0);
    const elbow = joint(shoulder, `${name}.elbow`, 0, -.91, 0);
    const hand = joint(elbow, `${name}.hand`, 0, -.79, 0);
    const { upper, fore } = wardrobe.sleeves();
    mount(`${name}.sleeve`, shoulder, upper);
    mount(`${name}.forearm`, elbow, fore);
    mount(`${name}.glove`, hand, wardrobe.gloves(side));
    const glove = joint(hand, `${name}.gloveContact`, 0, -.14, .045);
    arms.push({ shoulder, elbow, glove, hand });

    const hip = joint(pelvis, `${name}.hip`, side * .35, -.15, 0);
    const knee = joint(hip, `${name}.knee`, 0, -1.37, 0);
    const { upper: thigh, lower: shin } = wardrobe.pants(side);
    mount(`${name}.thigh`, hip, thigh);
    mount(`${name}.shin`, knee, shin);
    mount(`${name}.boot`, knee, wardrobe.boots());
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
      const { shoulder, elbow } = arms[index];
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
    }
  }

  return { root, arms, equip, animate };
}
