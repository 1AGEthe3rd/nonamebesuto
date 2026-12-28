import {punchMotion,glovePose} from './besuto-boxing-pose.mjs?v=boxing1';
import {armAngles,walkCycle,advanceWalk,footStep,contactSides,upperBodyPose} from './besuto-gait.mjs?v=fighter2';
// The authored model is an optional visual layer over the existing gameplay actor.
export async function loadAuthoredBesuto(THREE, file, { unitsPerMeter = 1 / .3048, loaderUrl =
    'https://cdn.jsdelivr.net/npm/three@0.164.1/examples/jsm/loaders/GLTFLoader.js' } = {}) {
  const bytes = await file.arrayBuffer();
  const header = new DataView(bytes);
  if (header.byteLength < 20 || header.getUint32(0, true) !== 0x46546c67 ||
      header.getUint32(4, true) !== 2 || header.getUint32(16, true) !== 0x4e4f534a ||
      header.getUint32(12, true) > header.byteLength - 20) {
    throw new Error('Choose a binary glTF 2.0 file.');
  }
  const manifest = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 20, header.getUint32(12, true))));
  if ([...(manifest.buffers ?? []), ...(manifest.images ?? [])].some(item => item.uri && !item.uri.startsWith('data:'))) {
    throw new Error('Embed geometry and textures in the GLB for local review.');
  }
  const { GLTFLoader } = await import(loaderUrl);
  const gltf = await new GLTFLoader().parseAsync(bytes, '');
  const meshes = [];
  gltf.scene.traverse(node => {
    if (node.isSkinnedMesh) meshes.push(node);
    if (node.isMesh) node.castShadow = node.receiveShadow = true;
  });
  if (!meshes.some(mesh => mesh.skeleton.bones.length >= 2)) {
    throw new Error('Export a skinned mesh with an armature.');
  }

  const clips = ['Idle', 'Walk', 'Run'].map(name => {
    const clip = THREE.AnimationClip.findByName(gltf.animations, name);
    if (!clip || clip.duration <= 0 || !clip.tracks.length) {
      throw new Error(`Missing animated clip: ${name}`);
    }
    return clip;
  });
  const bounds = new THREE.Box3().setFromObject(gltf.scene);
  const height = bounds.max.y - bounds.min.y;
  if (height < 1.2 || height > 2.5 || Math.abs(bounds.min.y) > .15) {
    throw new Error('Export in meters, with the sole of the boots at Y=0.');
  }

  const gloveMaterials=new Map();
  for(const mesh of meshes)for(const material of [mesh.material].flat())if(material?.color&&/glove.*leather/i.test(material.name))gloveMaterials.set(material,material.color.clone());
  const root = new THREE.Group();
  root.add(gltf.scene);
  root.scale.setScalar(unitsPerMeter);
  // Pose the authored skeleton itself: clothing and headwear stay on the same mesh.
  const bones = new Map();
  const boneKey = name => name.replace(/[^a-z0-9]/gi,'').toLowerCase();
  gltf.scene.traverse(node => { if (node.isBone) bones.set(boneKey(node.name), node); });
  const arms = ['L','R'].map(suffix => ({
    upper: bones.get(boneKey('UpperArm.'+suffix)),
    fore: bones.get(boneKey('Forearm.'+suffix)),
    hand: bones.get(boneKey('Hand.'+suffix)),
  }));
  const boxingReady = arms.every(arm => arm.upper && arm.fore && arm.hand);
  const legs=['L','R'].map(suffix=>({
    upper:bones.get(boneKey('Thigh.'+suffix)),
    fore:bones.get(boneKey('Shin.'+suffix)),
    hand:bones.get(boneKey('Boot.'+suffix)),
  }));
  const hips=bones.get('hips'), chest=bones.get('chest'), head=bones.get('head');
  const gaitReady=!!hips&&legs.every(leg=>leg.upper&&leg.fore&&leg.hand);
  const vec = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z);
  const worldPos = bone => bone.getWorldPosition(vec());
  function aimBone(bone, child, target) {
    const origin = worldPos(bone);
    const from = worldPos(child).sub(origin).normalize();
    const to = target.clone().sub(origin).normalize();
    if (!from.lengthSq() || !to.lengthSq()) return;
    const world = bone.getWorldQuaternion(new THREE.Quaternion());
    const parent = bone.parent.getWorldQuaternion(new THREE.Quaternion());
    const delta = new THREE.Quaternion().setFromUnitVectors(from,to);
    bone.quaternion.copy(parent.invert().multiply(delta.multiply(world)));
    bone.updateMatrixWorld(true);
  }
  function solveLimb(arm, target, pole) {
    const a = worldPos(arm.upper), b = worldPos(arm.fore), c = worldPos(arm.hand);
    const l1 = a.distanceTo(b), l2 = b.distanceTo(c);
    if (l1 < .001 || l2 < .001) return;
    const direction = target.clone().sub(a);
    const distance = Math.max(Math.abs(l1-l2)+.001, Math.min(l1+l2-.001,direction.length()));
    if (!direction.lengthSq()) return;
    direction.normalize();
    const perpendicular = pole.clone().sub(a);
    perpendicular.addScaledVector(direction,-perpendicular.dot(direction)).normalize();
    if (!perpendicular.lengthSq()) return;
    const along = (l1*l1-l2*l2+distance*distance)/(2*distance);
    const height = Math.sqrt(Math.max(0,l1*l1-along*along));
    const elbow = a.clone().addScaledVector(direction,along).addScaledVector(perpendicular,height);
    const wrist = a.clone().addScaledVector(direction,distance);
    aimBone(arm.upper,arm.fore,elbow);
    aimBone(arm.fore,arm.hand,wrist);
  }
  const posedBones=[...new Set([
   ...(boxingReady?arms.flatMap(arm=>[arm.upper,arm.fore]):[]),
   ...(gaitReady?legs.flatMap(leg=>[leg.upper,leg.fore,leg.hand]):[]),
   hips,chest,head
  ].filter(Boolean))];
  const animationQuaternions=posedBones.map(bone=>bone.quaternion.clone());
  root.updateMatrixWorld(true);
  const restFeet=gaitReady?legs.map(leg=>({
    position:root.worldToLocal(worldPos(leg.hand)),
    rotation:root.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(leg.hand.getWorldQuaternion(new THREE.Quaternion()))
  })):[];
  let animationHip=hips?.position.clone();
  let phase=0,walkWeight=0,stepContacts=[],turnLean=0;
  const plants=[null,null];
  const travel=vec(0,0,1);
  let stanceWeight=0,slipWeight=0,rhythm=0;

  function poseWalk(dt,speed,state){
    if(!gaitReady)return;
    const meters=Math.max(0,speed)/unitsPerMeter;
    const tracking=Number.isFinite(state?.travelX)&&Number.isFinite(state?.travelZ);
    const distance=tracking?Math.hypot(state.travelX,state.travelZ)/unitsPerMeter:meters*dt;
    const fighting=!!state?.active;
    const moving=meters>.035;
    const run=THREE.MathUtils.smoothstep(meters,1.55,4.5);
    const blend=1-Math.exp(-dt*20);
    stanceWeight+=((fighting?1:0)-stanceWeight)*blend;
    walkWeight+=((moving?1:0)-walkWeight)*blend;
    if(tracking&&moving&&distance>0){
      travel.set(state.travelX,0,state.travelZ).normalize()
        .applyQuaternion(root.getWorldQuaternion(new THREE.Quaternion()).invert());
    }
    const cycle=walkCycle(meters);
    if(state?.stairs){cycle.length*=.82;cycle.lift+=.075;}
    // Shorter steps keep the feet apart on lateral shuffles and retreats.
    cycle.length*=1-.57*Math.abs(travel.x)-.19*Math.max(0,-travel.z);
    if(fighting)cycle.length*=.81;
    const previous=phase;
    phase=advanceWalk(phase,distance,cycle);
    if(!fighting&&speed>.7&&walkWeight>.35){
      for(const side of contactSides(previous,phase))stepContacts.push({side,speed});
    }
    const upper=upperBodyPose(phase,meters,state?.turnRate??0);
    turnLean+=(upper.turnLean-turnLean)*(1-Math.exp(-dt*10));
    const beat=phase*Math.PI*2;
    const lead=state?.stance==='southpaw'?1:-1;
    slipWeight+=((fighting?state.slip||0:0)-slipWeight)*(1-Math.exp(-dt*15));
    rhythm+=dt*6.7;
    const {turn,drive,load,side:hand}=punchMotion(state?.strike);
    const dip=.145*Math.abs(slipWeight)+(state?.strike?.rise?.085:.026)*load;
    const bounce=.014*Math.sin(rhythm)*stanceWeight*(1-drive);
    const reach=cycle.length*cycle.stance*.5;
    const drop=reach*reach/(2*.8)*(.58+.42*Math.cos(2*beat));
    const shift=vec(-.018*Math.sin(beat)*walkWeight+.065*slipWeight-.035*hand*drive,
      -.014-.078*stanceWeight-drop*walkWeight-dip+bounce,.062*drive);
    hips.position.copy(hips.parent.worldToLocal(worldPos(hips).add(
      root.localToWorld(shift).sub(root.localToWorld(vec())))));
    hips.updateMatrixWorld(true);
    function localOffset(bone,x,y,z,weight){
      if(!bone)return;
      const axes=root.getWorldQuaternion(new THREE.Quaternion());
      const rotation=new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,'YXZ'));
      const worldDelta=axes.clone().multiply(rotation).multiply(axes.invert());
      const parent=bone.parent.getWorldQuaternion(new THREE.Quaternion());
      const relative=parent.clone().invert().multiply(worldDelta).multiply(parent);
      bone.quaternion.premultiply(new THREE.Quaternion().slerp(relative,weight));
      bone.updateMatrixWorld(true);
    }
    localOffset(hips,0,turn*.38,0,1);
    const twist=-lead*.26*stanceWeight;
    const lean=.01+.07*run+.09*stanceWeight;
    localOffset(chest,lean+upper.chestPitch+.17*Math.abs(slipWeight)+.06*drive,twist+upper.chestYaw+turn*.62,upper.chestRoll+turnLean-.23*slipWeight,1);
    localOffset(head,-lean*.72,upper.headYaw-twist*.8-turn*.82,-upper.chestRoll*.7-turnLean*.5,1);
    if(boxingReady){
      // Direct segment angles keep the elbow close even as the shoulder turns.
      for(let i=0;i<arms.length;i++){
        const arm=arms[i],side=i===0?-1:1;
        const angles=armAngles(phase+i*.5,meters,walkWeight*travel.z);
        function swing(bone,child,angle,out){
          const origin=root.worldToLocal(worldPos(bone));
          const target=origin.add(vec(side*out,-Math.cos(angle),Math.sin(angle)));
          aimBone(bone,child,root.localToWorld(target));
        }
        swing(arm.upper,arm.fore,angles.upper,.17);
        swing(arm.fore,arm.hand,angles.fore,.045-.17*run);
      }
    }
    const orientation=root.getWorldQuaternion(new THREE.Quaternion());
    for(let i=0;i<legs.length;i++){
      const leg=legs[i],rest=restFeet[i];
      const step=footStep(phase+i*.5,cycle);
      const target=rest.position.clone();
      const side=i===0?-1:1;
      target.x+=side*(-.037-.026*walkWeight+.105*stanceWeight);
      target.z+=side*lead*(.16*stanceWeight);
      target.addScaledVector(travel,step.forward*walkWeight);
      target.y+=step.lift*walkWeight;
      const worldTarget=root.localToWorld(target);
      // Hold the planted ankle in world space through acceleration and pivots.
      // Release on toe-off or a sharp reversal beyond the leg's reach.
      if(tracking&&moving&&step.planted){
        const anchor=plants[i];
        if(anchor&&anchor.distanceTo(worldTarget)<.19*unitsPerMeter){
          worldTarget.x=anchor.x;worldTarget.z=anchor.z;
        }else plants[i]=worldTarget.clone();
      }else plants[i]=null;
      if(state?.sampleFloor){
        const floor=state.sampleFloor(worldTarget.x,worldTarget.z);
        if(Number.isFinite(floor)){
          // Existing player collision stays on its continuous ramp; visual boots use actual tread heights.
          const delta=THREE.MathUtils.clamp(floor-root.position.y,-.25*unitsPerMeter,.25*unitsPerMeter);
          worldTarget.y+=delta;
        }
      }

      // Knees bend forward. Reuse the stable two-bone solver used for gloves.
      const pole=root.localToWorld(vec(rest.position.x*1.55,.48,.65));
      solveLimb(leg,worldTarget,pole);
      const roll=new THREE.Quaternion().setFromAxisAngle(vec(1,0,0),step.roll*walkWeight);
      const wanted=orientation.clone().multiply(roll).multiply(rest.rotation);
      if(side===hand)wanted.premultiply(new THREE.Quaternion().setFromAxisAngle(vec(0,1,0),turn*.48));
      const local=leg.hand.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(wanted);
      leg.hand.quaternion.copy(local);
      leg.hand.updateMatrixWorld(true);
    }
  }
  const phone=new THREE.Group();phone.name='Besuto idle phone preview';
  const phoneBody=new THREE.Mesh(new THREE.BoxGeometry(.073,.148,.009),new THREE.MeshStandardMaterial({color:0x202729,roughness:.55}));
  const phoneScreen=new THREE.Mesh(new THREE.PlaneGeometry(.064,.132),new THREE.MeshBasicMaterial({color:0x9db9aa}));
  phoneScreen.position.z=.005;phone.add(phoneBody,phoneScreen);phone.visible=false;root.add(phone);
  let idleTime=0,idleWeight=0;
  function poseSignatureIdle(dt,speed,state){
    const eligible=speed<.12&&!state?.active&&!state?.strike;
    idleTime=eligible?idleTime+dt:0;
    const directed=eligible&&Number.isFinite(state?.signatureTime);
    if(directed)idleTime=state.signatureTime;
    idleWeight+=((eligible&&(directed||idleTime>2)?1:0)-idleWeight)*(1-Math.exp(-dt*5));
    phone.visible=false;
    if(idleWeight<.002)return;
    const t=idleTime%24, sway=Math.sin(idleTime*.55);
    const glance=Math.sin(Math.PI*Math.max(0,Math.min(1,(t-8)/5)));
    function offset(bone,x,y,z){
      if(!bone)return;
      const axes=root.getWorldQuaternion(new THREE.Quaternion());
      const delta=axes.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,'YXZ'))).multiply(axes.invert());
      const parent=bone.parent.getWorldQuaternion(new THREE.Quaternion());
      bone.quaternion.premultiply(new THREE.Quaternion().slerp(parent.clone().invert().multiply(delta).multiply(parent),idleWeight));
      bone.updateMatrixWorld(true);
    }
    const check=eligible&&boxingReady?Math.max(0,Math.min(1,(t-15)/.8,(21-t)/.8)):0;
    // Alternate relaxed fashion poses, with soft transitions and no root displacement.
    const pocket=(1-check)*Math.sin(Math.PI*Math.max(0,Math.min(1,(t-3)/10)));
    const asym=Math.sin(idleTime*.19);
    // Alternate a brief cuff adjustment with a collar-level gesture.
    const gesture=eligible?Math.sin(Math.PI*Math.max(0,Math.min(1,(t-13)/2))):0;
    const collar=Math.floor(idleTime/24)%2===1;
    offset(chest,.012+.035*check-.018*pocket,.045*sway+.055*pocket*asym,.035*sway+.025*pocket*asym);
    offset(head,-.018+.20*check,.24*glance-.035*sway,-.018*sway);
    // Relaxed asymmetric arms; no pocket insertion until garment fit is verified.
    if(boxingReady&&eligible&&(pocket||gesture||check)){
      root.updateMatrixWorld(true);
      for(let i=0;i<arms.length;i++){
        const arm=arms[i],side=i===0?-1:1;
        const target=root.localToWorld(vec(side*(.19+i*.035),.91+i*.045,.055+i*.035));
        target.lerp(root.localToWorld(vec(side*.16,.96,.13)),pocket*(i===0?.85:.55));
        if(i===0)target.lerp(root.localToWorld(collar?vec(-.17,1.43,.18):vec(.04,1.12,.22)),gesture);
        if(i===1){target.lerp(root.localToWorld(vec(.18,1.10,.23)),collar?0:gesture*.8);target.lerp(root.localToWorld(vec(.18,1.24,.30)),check);}
        target.lerp(worldPos(arm.hand),1-idleWeight*Math.max(pocket*.55,gesture*.65,check));
        solveLimb(arm,target,root.localToWorld(vec(side*.31,1.05,-.14)));
        if(i===1&&check>.85){phone.position.copy(root.worldToLocal(worldPos(arm.hand))).add(vec(0,.055,.025));phone.rotation.set(-.65,Math.PI,0);phone.visible=true;}
      }
    }
  }
  let trainingBlend = 0;
  let gaitSpeed = 0;
  function poseBoxing(dt, state) {
    trainingBlend += ((state?.active && boxingReady ? 1 : 0)-trainingBlend)*(1-Math.exp(-dt*22));
    if (!boxingReady || trainingBlend < .002) return;
    root.updateMatrixWorld(true);
    const motion=punchMotion(state?.strike);
    const lead=state?.stance==='southpaw'?1:0;
    for (let i=0;i<arms.length;i++) {
      const arm=arms[i], side=i===0?-1:1;
      const {x,y,z,elbow}=glovePose(i,lead,state,motion);
      const target=root.localToWorld(vec(x+.15*slipWeight,y-.16*Math.abs(slipWeight),z));
      target.lerp(worldPos(arm.hand),1-trainingBlend);
      solveLimb(arm,target,root.localToWorld(vec(side*elbow,.92+(state?.strike?.arc&&state.strike.side===i?.46*motion.drive:0),.07)));
    }
  }
  const mixer = new THREE.AnimationMixer(gltf.scene);
  const actions = clips.map(clip => mixer.clipAction(clip));
  const weights = [1, 0, 0];
  actions.forEach((action, i) => action.play().setEffectiveWeight(weights[i]));
  return {
    root, boxingReady, gaitReady,
    setGloveColor(color){for(const [material,original] of gloveMaterials){if(color==null)material.color.copy(original);else material.color.setHex(color);}return gloveMaterials.size;},
    gearState(){return {materials:gloveMaterials.size,colors:[...gloveMaterials.keys()].map(m=>m.color.getHex())};},
    takeFootsteps(){return stepContacts.splice(0);},
    resetGait(){phase=0;walkWeight=0;stepContacts=[];turnLean=0;plants.fill(null);travel.set(0,0,1);stanceWeight=slipWeight=rhythm=0;},
    gaitState(){return {phase,weight:walkWeight,feet:legs.map(leg=>leg.hand?root.worldToLocal(worldPos(leg.hand)).toArray():null)};},
    glovePosition(side, target) {
      const arm=arms[side];
      if (!boxingReady || !arm) return false;
      root.updateMatrixWorld(true);
      const wrist=worldPos(arm.hand);
      const direction=wrist.clone().sub(worldPos(arm.fore)).normalize();
      target.copy(wrist).addScaledVector(direction,.055*unitsPerMeter);
      return true;
    },
    dispose() {
      mixer.stopAllAction();
      mixer.uncacheRoot(gltf.scene);
      root.removeFromParent();
      const resources = new Set();
      root.traverse(node => {
        if (!node.isMesh) return;
        resources.add(node.geometry);
        for (const material of [node.material].flat()) {
          resources.add(material);
          for (const value of Object.values(material)) {
            if (value?.isTexture) resources.add(value);
          }
        }
        if (node.isSkinnedMesh) resources.add(node.skeleton);
      });
      for (const resource of resources) resource.dispose();
    },
    animate(dt, speed, training) {
      stepContacts.length=0;
      gaitSpeed += (Math.max(0,speed)-gaitSpeed)*(1-Math.exp(-dt*10));
      const walk = Math.min(gaitSpeed / 3.8, 1);
      const run = training?.active ? 0 : THREE.MathUtils.smoothstep(gaitSpeed, 5.5, 12.5);
      const targets = [1 - walk, walk * (1 - run), walk * run];
      const blend = 1 - Math.exp(-dt * 12);
      for (let i = 0; i < actions.length; i++) {
        weights[i] += (targets[i] - weights[i]) * blend;
        actions[i].setEffectiveWeight(weights[i]);
      }
      actions[1].setEffectiveTimeScale(THREE.MathUtils.clamp(gaitSpeed / 5, .40, 1.35));
      actions[2].setEffectiveTimeScale(THREE.MathUtils.clamp(gaitSpeed / 12.5, .65, 1.3));
      // Restore animation values before mixing so an unchanged animation channel cannot retain our IK override.
      posedBones.forEach((bone,i)=>bone.quaternion.copy(animationQuaternions[i]));
      if(hips&&animationHip)hips.position.copy(animationHip);

      mixer.update(dt);

      posedBones.forEach((bone,i)=>animationQuaternions[i].copy(bone.quaternion));
      if(hips)animationHip.copy(hips.position);
      poseWalk(dt,speed,training);
      poseSignatureIdle(dt,speed,training);
      poseBoxing(dt,training);
    },
  };
}
