// Local NNB achievements. No account, money, token or server-side entitlement is implied.
export const REWARDS=Object.freeze([
 {id:'original',title:'Original gear',description:'Default Besuto equipment.',color:null},
 {id:'coach',title:'Coach Blue',description:'Watch a complete boxing lesson.',color:0x31588b},
 {id:'bag',title:'Gym Red',description:'Finish a 60-second bag round with 10 hits.',color:0x983e37},
 {id:'space',title:'Orbit Silver',description:'Collect 5 stars in one Besuto Space game.',color:0xa5b7c7},
 {id:'run',title:'Trail Green',description:'Collect 5 coins in one Besuto Run game.',color:0x588649},
 {id:'champion',title:'Champion Gold',description:'Defeat all three Besuto Boxing opponents.',color:0xb58a3d},
 {id:'explorer',title:'Explorer Violet',description:'Find all five hidden NNB emblems.',color:0x7964a9},
 {id:'signal',title:'Signal Mint',description:'Decode all three Secret Signal patterns.',color:0x1c9d79},
 {id:'first-signal',title:'First Signal Ivory',description:'Complete the opening story chapter.',color:0xd9d5c5},
 {id:'rhythm',title:'Rhythm Copper',description:'Complete story chapter two.',color:0xb87550},
 {id:'reflex',title:'Reflex Jade',description:'Finish a Reflex round with ten correct reactions.',color:0x459c83},
 {id:'beyond',title:'Beyond Midnight',description:'Complete story chapter three.',color:0x35405e},
 {id:'archive',title:'Archive Teal',description:'Inspect all three secret archive stations.',color:0x287d79}
]);
const known=new Set(REWARDS.map(r=>r.id));
export class BesutoProgress {
 constructor(storage=null){
  this.storage=storage;this.unlocked=new Set(['original']);this.equipped='original';
  try{const data=JSON.parse(storage?.getItem('nnb.progress.v1')??'null');if(Array.isArray(data?.unlocked))for(const id of data.unlocked)if(known.has(id))this.unlocked.add(id);if(this.unlocked.has(data?.equipped))this.equipped=data.equipped;}catch{}
 }
 save(){try{this.storage?.setItem('nnb.progress.v1',JSON.stringify(this.snapshot()));}catch{}}
 award(id){if(!known.has(id)||this.unlocked.has(id))return null;this.unlocked.add(id);this.save();return REWARDS.find(r=>r.id===id);}
 observe(event,stats={}){
  if(event==='coach'&&stats.completed>0)return this.award('coach');
  if(event==='bag'&&stats.status==='complete'&&stats.hits>=10)return this.award('bag');
  if(event==='space'&&stats.collected>=5)return this.award('space');
  if(event==='run'&&stats.coins>=5)return this.award('run');
  if(event==='boxing'&&stats.status==='won')return this.award('champion');
  if(event==='collection'&&stats.complete===true)return this.award('explorer');
  if(event==='signal'&&stats.status==='complete')return this.award('signal');
  if(event==='story'&&stats.complete===true)return this.award('first-signal');
  if(event==='reflex'&&stats.status==='over'&&stats.hits>=10)return this.award('reflex');
  if(event==='beyond'&&stats.complete===true)return this.award('beyond');
  if(event==='rhythm'&&stats.complete===true)return this.award('rhythm');
  return null;
 }
 equip(id){if(!this.unlocked.has(id))return false;this.equipped=id;this.save();return true;}
 reward(){return REWARDS.find(r=>r.id===this.equipped);}
 snapshot(){return {unlocked:[...this.unlocked],equipped:this.equipped};}
}
export function createWardrobe(THREE,scene,floor,avoid=[]){
 let spot;
 for(const [x,z] of [[15,23],[14,22],[13,23],[12,24],[9,23],[5,24],[-24,24],[-30,21]]){
  if(avoid.some(p=>Math.hypot(x-p.x,z-p.z)<5))continue;
  const f=floor(x,z,'ground',1.35,5.9),approach=floor(x,z-2.7,'ground',.7,5.3);
  if(f&&approach&&f.kind==='ground'&&approach.kind==='ground'){spot={x,y:f.y,z};break;}
 }
 if(!spot)return null;
 const root=new THREE.Group();root.name='NNB equipment locker';root.position.set(spot.x,spot.y,spot.z);root.rotation.y=Math.PI;
 const mat=color=>new THREE.MeshStandardMaterial({color,roughness:.65});
 const dark=mat(0x202a2a),olive=mat(0x475745),black=mat(0x101717),green=mat(0x1bfd9c);
 function box(w,h,d,x,y,z,m){const n=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);n.position.set(x,y,z);root.add(n);}
 box(2.4,5.2,1.4,0,2.6,0,dark);
 for(const side of [-1,1]){box(1.13,4.65,.13,side*.59,2.48,.76,olive);box(.07,.4,.12,side*.13,2.6,.88,black);for(let i=0;i<4;i++)box(.7,.07,.05,side*.59,4.2-i*.15,.84,black);}
 box(2.3,.13,1.45,0,5.2,0,green);
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=64;const ctx=canvas.getContext('2d');ctx.fillStyle='#101717';ctx.fillRect(0,0,256,64);ctx.fillStyle='#1bfd9c';ctx.font='bold 25px monospace';ctx.textAlign='center';ctx.fillText('NNB GEAR',128,40);
 box(2.15,.46,.06,0,4.91,.79,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(canvas)}));
 // Open cubbies and a preparation seat, to the left when viewed from the door.
 box(2.2,3.3,.14,2.46,1.65,-.5,dark);
 for(const y of [.16,1.58,3.24])box(2.25,.13,1.5,2.46,y,.12,olive);
 for(const x of [1.4,3.52])box(.12,3.3,1.5,x,1.65,.12,dark);
 for(const x of [2,2.92]){
  box(.62,.55,1.12,x,.49,.18,black);box(.62,.35,.52,x,.93,-.12,black);
  const mitt=new THREE.Mesh(new THREE.SphereGeometry(.4,12,10),black);
  mitt.position.set(x,2.36,.13);mitt.scale.y=1.25;root.add(mitt);
  box(.63,.3,.68,x,1.83,.14,olive);
 }
 box(3.1,.24,1.42,5.25,1.43,0,olive);
 for(const x of [4.12,6.38])box(.24,1.36,1.36,x,.68,0,dark);
 const lamp=new THREE.PointLight(0xffedd1,17,9);lamp.position.set(2.1,5.5,1.9);root.add(lamp);
 scene.add(root);return {root,spot,near(p,support){return support==='ground'&&Math.hypot(Math.max(0,p.x-spot.x,spot.x-3.5-p.x),p.z-spot.z)<3.8&&p.z<spot.z-.5;}};
}
