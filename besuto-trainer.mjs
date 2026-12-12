import {Boxing} from './suite-2021-boxing.mjs';
export const LESSONS=Object.freeze([
 {id:'jab',title:'01 · The jab',text:'Stay balanced. Send your lead glove straight out, then bring it back to guard.',sequence:['jab','jab']},
 {id:'cross',title:'02 · The cross',text:'Turn your hips and rear shoulder together. Return to your stance after each punch.',sequence:['cross','cross']},
 {id:'combo',title:'03 · One–two',text:'Lead hand, rear hand. Keep your feet under you and find your rhythm.',sequence:['jab','cross']},
 {id:'hook',title:'04 · The hook',text:'Keep your elbow bent. Turn through the hips instead of swinging wildly.',sequence:['hook','hook']},
 {id:'uppercut',title:'05 · The uppercut',text:'Bend your knees slightly, then drive upward and return to guard.',sequence:['uppercut','uppercut']}
]);
export class TrainerDemo {
 constructor(){this.boxing=new Boxing();this.lesson=0;this.index=0;this.wait=0;this.active=false;this.completed=0;}
 start(i){this.lesson=Math.max(0,Math.min(LESSONS.length-1,Math.floor(i)||0));this.index=0;this.wait=.65;this.boxing.reset();this.active=true;}
 stop(){this.boxing.reset();this.active=false;}
 tick(dt){
  if(!this.active)return;
  const time=Math.max(0,Math.min(.1,dt));
  if(this.boxing.strike){this.boxing.advance(time);if(!this.boxing.strike)this.wait=.28;return;}
  this.wait-=time;if(this.wait>0)return;
  const sequence=LESSONS[this.lesson].sequence;
  if(this.index===sequence.length){this.completed++;this.active=false;return;}
  this.boxing.punch(sequence[this.index++]);
 }
}
export function createTrainer(THREE,scene,floor){
 // A distinct original low-poly coach; never substitute the Besuto player rig.
 const root=new THREE.Group();root.name='NNB training coach';
 const spot=[7,12,8,16,10,18].reduce((a,n,i,arr)=>{if(i%2===0){const z=arr[i+1],f=floor(n,z,'ground',.9,5.7);if(f&&f.kind==='ground')a.push({x:n,y:f.y,z});}return a;},[])[0];
 if(!spot)return null;
 root.position.set(spot.x,spot.y,spot.z);root.rotation.y=Math.PI;
 const mat=(color)=>new THREE.MeshStandardMaterial({color,roughness:.83,flatShading:true});
 const skin=mat(0x9c6b4b),shirt=mat(0x263e51),trim=mat(0xe0d8c0),pants=mat(0x20262c),shoe=mat(0x111415),glove=mat(0x9b3029),hair=mat(0x24201d);
 function joint(parent,x,y,z){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g;}
 function mesh(parent,geo,m,x,y,z){const n=new THREE.Mesh(geo,m);n.position.set(x,y,z);parent.add(n);return n;}
 const ball=(parent,m,x,y,z,rx,ry,rz)=>{const n=mesh(parent,new THREE.SphereGeometry(1,9,6),m,x,y,z);n.scale.set(rx,ry,rz);return n;};
 const box=(parent,m,x,y,z,w,h,d)=>mesh(parent,new THREE.BoxGeometry(w,h,d),m,x,y,z);
 const torso=joint(root,0,3,0);
 ball(torso,shirt,0,.54,0,.92,.83,.45);
 box(torso,trim,0,.15,.42,1.3,.10,.08);
 ball(torso,skin,0,1.55,0,.57,.64,.51);
 ball(torso,hair,0,1.84,-.04,.59,.40,.54);
 for(const side of [-1,1]){ball(torso,skin,side*.55,1.53,0,.12,.20,.15);box(torso,shoe,side*.20,1.61,.45,.10,.07,.06);}
 box(torso,hair,0,1.35,.46,.33,.12,.09);
 const arms=[];
 for(const side of [-1,1]){
  const shoulder=joint(torso,side*.83,.94,0);ball(shoulder,shirt,0,-.31,0,.33,.52,.33);
  const elbow=joint(shoulder,0,-.87,0);ball(elbow,skin,0,-.28,0,.24,.48,.25);
  ball(elbow,glove,0,-.72,.06,.36,.42,.35);arms.push({shoulder,elbow});
  const hip=joint(root,side*.39,2.65,side*.20);ball(hip,pants,0,-.65,0,.36,.79,.35);
  const knee=joint(hip,0,-1.36,0);ball(knee,pants,0,-.56,0,.29,.69,.28);box(knee,shoe,0,-1.12,.15,.60,.35,.87);
 }
 const marker=mesh(root,new THREE.OctahedronGeometry(.19),new THREE.MeshBasicMaterial({color:0x1bfd9c}),0,5.7,0);
 scene.add(root);
 const demo=new TrainerDemo();let time=0;
 return {root,spot,demo,near(position,support){return support==='ground'&&Math.hypot(position.x-spot.x,position.z-spot.z)<3.6;},
  update(dt,position,engaged){
   time+=dt;if(engaged||demo.active){root.rotation.y=Math.atan2(position.x-spot.x,position.z-spot.z);}
   demo.tick(dt);
   const s=demo.boxing.strike,reach=s?Math.sin(Math.PI/2*Math.max(0,Math.min(1,s.time<=s.peak?s.time/s.peak:(s.duration-s.time)/(s.duration-s.peak)))):0;
   const stance=engaged||demo.active;
   torso.rotation.y=s?s.turn*reach*(s.side===0?1:-1)*.5:0;
   torso.position.y=3+Math.sin(time*3)*.024;
   for(let i=0;i<2;i++){const arm=arms[i],side=i===0?-1:1,p=s?.side===i?reach:0;arm.shoulder.rotation.x=stance?-.65-p*(s?.rise?.95:.84):-.10;arm.shoulder.rotation.z=side*(.12+(s?.arc?p*.62:0));arm.shoulder.rotation.y=-side*p*(s?.arc?.8:.22);arm.elbow.rotation.x=stance?-1.2+p*(s?.arc?.25:1.0):-.18;}
   marker.position.y=5.7+Math.sin(time*2.7)*.12;marker.rotation.y=time*.9;marker.visible=!engaged;
  }
 };
}
