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
 function box(w,h,d,x,y,z,m){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);root.add(mesh);return mesh;}
 const sleeves=[];for(const side of [-1,1]){markGarment(box(.53,1.65,.55,side*.36,.9,0,pants),'bottom',profile);markGarment(box(.61,.32,.85,side*.36,.16,.12,pants),'footwear',profile);sleeves.push(markGarment(box(.42,1.48,.46,side*.88*profile.shoulder,2.38,0,coat),'outer',profile));}
 markGarment(box(1.35*profile.shoulder,1.65,.72,0,2.48,0,coat),'outer',profile);box(.86*profile.head,.9,.79,0,3.82,0,skin);box(.92,.29,.85,0,4.24,-.03,hair);for(const side of [-1,1])box(.11,.08,.04,side*.2,3.9,.41,pants);
 scene.add(root);people.push({person,spot,root,profile,sleeves});
 }
 return {people,near(p,support){if(support!=='ground')return null;return people.find(n=>Math.abs(p.y-n.spot.y)<.8&&Math.hypot(p.x-n.spot.x,p.z-n.spot.z)<3.2)??null;},update(t,p){for(const n of people){const pose=poseAt(t,n.spot.x);n.root.rotation.z=pose.lean;n.sleeves.forEach((arm,i)=>{arm.rotation.z=(i===0?-1:1)*(.08+pose.arm);});n.root.position.y=n.spot.y;if(Math.hypot(p.x-n.spot.x,p.z-n.spot.z)<6)n.root.rotation.y=Math.atan2(p.x-n.spot.x,p.z-n.spot.z);}}};
}
