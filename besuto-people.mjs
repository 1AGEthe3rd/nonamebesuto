import {walkCycle,advanceWalk,footStep} from './besuto-gait.mjs';
import {modelProfile,markGarment,modelTag,poseAt} from './besuto-npc-fashion.mjs';
// Original provisional NPCs. Static safe placements, idle motion, contextual dialogue.
export const PEOPLE=[
 {id:'mika',name:modelTag('mika'),role:'Arcade keeper',color:0x527c86,spots:[[-35,22],[-40,17],[-29,12],[-12,17]],lines:['Every machine here is free. Pick a game and make it yours.','Try the boxing arcade. Watch your opponent before you strike.']},
 {id:'ren',name:modelTag('ren'),role:'Explorer',color:0x8c7354,spots:[[32,15],[38,10],[24,5],[15,-12]],lines:['Some things are hidden in plain sight. Look upstairs as well as downstairs.','The five emblems and the signal belong together.']}
];
export function dialogue(id,unlocked=[]){const person=PEOPLE.find(p=>p.id===id);if(!person)return [];if(id==='ren'&&unlocked.includes('archive'))return ['You found the archive. There is more to discover.'];if(id==='mika'&&unlocked.includes('champion'))return ['Champion! Keep playing for the joy of it.'];return [...person.lines];}
export function createPeople(THREE,scene,floor,avoid=[]){
 const people=[];
 for(const person of PEOPLE){let spot;for(const [x,z] of person.spots){const f=floor(x,z,'ground',.9,5.4),a=floor(x,z+2.5,'ground',.7,5.25);if(f?.kind==='ground'&&a?.kind==='ground'&&![...avoid,...people.map(p=>p.spot)].some(p=>Math.hypot(p.x-x,p.z-z)<5)){spot={x,y:f.y,z};break;}}if(!spot)continue;
 const root=new THREE.Group();root.name='NNB '+person.name;root.position.set(spot.x,spot.y,spot.z);
 const profile=modelProfile(person.id);root.userData.modelId=person.id;root.userData.modelTag=modelTag(person.id);root.userData.wardrobe={...profile.wardrobe};root.scale.y=profile.height;
 const mat=color=>new THREE.MeshStandardMaterial({color,roughness:.85});const coat=mat(person.color),pants=mat(0x22282b),skin=mat(profile.skin),hair=mat(profile.hair);
 function mesh(geometry,x,y,z,m){const o=new THREE.Mesh(geometry,m);o.position.set(x,y,z);root.add(o);return o;}
 function oval(w,h,d,x,y,z,m){const o=mesh(new THREE.SphereGeometry(1,12,8),x,y,z,m);o.scale.set(w/2,h/2,d/2);return o;}
 function taper(top,bottom,h,depth,x,y,z,m){const o=mesh(new THREE.CylinderGeometry(top,bottom,h,10),x,y,z,m);o.scale.z=depth;return o;}
 const sleeves=[],legs=[],feet=[],hands=[];
 for(const side of [-1,1]){
  legs.push(markGarment(taper(.29,.21,1.57,.92,side*.33,.95,0,pants),'bottom',profile));
  feet.push(markGarment(oval(.59,.32,.84,side*.33,.16,.12,pants),'footwear',profile));
  sleeves.push(markGarment(taper(.25,.18,1.35,.92,side*.78*profile.shoulder,2.39,0,coat),'outer',profile));
  hands.push(oval(.28,.36,.29,side*.78*profile.shoulder,1.62,.01,skin));
 }
 markGarment(taper(.68*profile.shoulder,.51,1.58,.60,0,2.48,0,coat),'outer',profile);
 oval(.37,.42,.35,0,3.35,0,skin);
 const head=oval(.86*profile.head,.95,.79,0,3.83,0,skin);
 oval(.92*profile.head,person.id==='mika'?.43:.58,.84,0,4.08,-.07,hair);
 if(person.id==='ren')oval(.47,.74,.49,-.27,3.86,-.19,hair);
 else oval(.54,.24,.34,.14,4.22,.18,hair);
 for(const side of [-1,1]){
  oval(.18,.27,.19,side*.40*profile.head,3.82,0,skin);
  oval(.17,.085,.05,side*.18,3.91,.365,pants);
  oval(.045,.035,.025,side*.18+.025,3.93,.391,mat(0xe9e5dc));
 }
 oval(.12,.18,.13,0,3.76,.36,skin);
 oval(.18,.035,.035,0,3.60,.32,pants);
 scene.add(root);people.push({person,spot,root,profile,sleeves,legs,feet,hands,head,home:{...spot},phase:0,lastTime:null,travel:0});
 }
 return {people,near(p,support){if(support!=='ground')return null;return people.find(n=>Math.abs(p.y-n.spot.y)<.8&&Math.hypot(p.x-n.spot.x,p.z-n.spot.z)<3.2)??null;},update(t,p){for(const n of people){
 const dt=n.lastTime===null?0:Math.max(0,Math.min(.05,t-n.lastTime));n.lastTime=t;
 const near=Math.hypot(p.x-n.spot.x,p.z-n.spot.z)<6;
 const pose=poseAt(t,n.home.x);let distance=0;
 if(!near){
  const speed=n.person.id==='mika'?.85:1.05;
  const next=n.travel+dt*speed/1.4,offset=Math.sin(next)*1.4;
  const x=n.home.x+offset,z=n.home.z;
  const ground=floor(x,z,'ground',.9,5.4);
  if(ground?.kind==='ground'&&Math.abs(ground.y-n.home.y)<.1&&Math.hypot(p.x-x,p.z-z)>2.2&&![...avoid,...people.filter(o=>o!==n).map(o=>o.spot)].some(o=>Math.hypot(o.x-x,o.z-z)<3.6)){
   distance=Math.hypot(x-n.spot.x,z-n.spot.z);if(distance>1e-5){const target=Math.atan2(x-n.spot.x,z-n.spot.z),delta=Math.atan2(Math.sin(target-n.root.rotation.y),Math.cos(target-n.root.rotation.y));n.root.rotation.y+=Math.max(-dt*2,Math.min(dt*2,delta));if(Math.abs(delta)>.25)distance=0;}
   if(distance>1e-5){n.travel=next;n.spot.x=x;n.spot.z=z;n.root.position.set(x,ground.y,z);}else if(Math.hypot(x-n.spot.x,z-n.spot.z)<=1e-5)n.travel=next;
  }
 }else{const target=Math.atan2(p.x-n.spot.x,p.z-n.spot.z),delta=Math.atan2(Math.sin(target-n.root.rotation.y),Math.cos(target-n.root.rotation.y));n.root.rotation.y+=Math.max(-dt*2,Math.min(dt*2,delta));}
 const cycle=walkCycle(distance/Math.max(dt,.001)*.3048);n.phase=advanceWalk(n.phase,distance*.3048,cycle);
 const moving=distance>1e-5;const blend=1-Math.exp(-dt*8);n.stride=(n.stride??0)+((moving?1:0)-(n.stride??0))*blend;
 n.root.rotation.z=pose.lean*(moving?.5:1);
 for(let i=0;i<2;i++){
  const step=footStep(n.phase+i*.5,cycle),forward=step.forward/.3048*.45*n.stride,lift=step.lift/.3048*n.stride;
  const foot=n.feet[i],leg=n.legs[i],arm=n.sleeves[i],hand=n.hands[i];
  foot.position.z+=(.12+forward-foot.position.z)*blend;foot.position.y+=(.16+lift-foot.position.y)*blend;
  leg.position.z+=(forward*.5-leg.position.z)*blend;leg.rotation.x+=(-Math.atan2(forward,1.57)-leg.rotation.x)*blend;
  arm.rotation.x+=((moving?forward*.2:0)-arm.rotation.x)*blend;arm.rotation.z=(i===0?-1:1)*(.08+pose.arm);
  hand.position.z+=(.01+Math.sin(arm.rotation.x)*-.65-hand.position.z)*blend;
 }
}}};
}
