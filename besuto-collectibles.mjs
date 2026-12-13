// Original, non-monetary NNB exploration emblems.
export const TOKENS=Object.freeze([
 {id:'leaf',name:'Leaf',color:0x83bd64,level:'ground',spots:[[-33,16],[-35,12],[-30,8],[-25,14]]},
 {id:'moon',name:'Moon',color:0xc3cbe0,level:'ground',spots:[[29,-14],[35,-8],[38,2],[20,-9]]},
 {id:'sun',name:'Sun',color:0xe2b561,level:'ground',spots:[[-32,-12],[-27,-16],[-20,-12],[10,-14]]},
 {id:'wave',name:'Wave',color:0x579ac5,level:'deck',spots:[[-26,4],[-22,1],[-32,2],[-40,3]]},
 {id:'comet',name:'Comet',color:0xd790b9,level:'deck',spots:[[-20,-20],[-27,-20],[-34,-20],[-40,-21]]}
]);
const known=new Set(TOKENS.map(t=>t.id));
export class NNBCollection{
 constructor(storage=null){this.storage=storage;this.found=new Set();try{const data=JSON.parse(storage?.getItem('nnb.collection.v1')??'[]');if(Array.isArray(data))for(const id of data)if(known.has(id))this.found.add(id);}catch{}}
 collect(id){if(!known.has(id)||this.found.has(id))return false;this.found.add(id);try{this.storage?.setItem('nnb.collection.v1',JSON.stringify([...this.found]));}catch{}return true;}
 snapshot(){return {found:[...this.found],total:TOKENS.length,complete:this.found.size===TOKENS.length};}
}
export function pickupNear(p,spot,support){return support===spot.level&&Math.abs(p.y-spot.y)<.8&&Math.hypot(p.x-spot.x,p.z-spot.z)<1.25;}
export function createCollectibles(THREE,scene,floor,avoid=[]){
 const items=[],geometry=new THREE.CylinderGeometry(.38,.38,.12,10);
 for(const token of TOKENS){
  let spot;
  for(const [x,z] of token.spots){
   const f=floor(x,z,token.level,.7,5.25);
   if(!f||f.kind!==token.level||z>27||avoid.some(p=>token.level==='ground'&&Math.hypot(x-p.x,z-p.z)<4)||items.some(i=>i.spot.level===token.level&&Math.hypot(x-i.spot.x,z-i.spot.z)<4))continue;
   spot={x,y:f.y,z,level:token.level};break;
  }
  if(!spot)continue;
  const root=new THREE.Group();root.name='NNB emblem '+token.id;root.position.set(spot.x,spot.y+1.45,spot.z);
  const mat=new THREE.MeshStandardMaterial({color:token.color,metalness:.5,roughness:.32,emissive:token.color,emissiveIntensity:.12});
  const disc=new THREE.Mesh(geometry,mat);disc.rotation.x=Math.PI/2;root.add(disc);
  const border=new THREE.Mesh(new THREE.TorusGeometry(.31,.035,5,10),new THREE.MeshBasicMaterial({color:0xf1e8cb}));root.add(border);
  const glyph=new THREE.Mesh(new THREE.OctahedronGeometry(.14),new THREE.MeshBasicMaterial({color:0x142521}));glyph.position.z=.09;root.add(glyph);
  const back=glyph.clone();back.position.z=-.09;root.add(back);
  scene.add(root);items.push({token,spot,root});
 }
 let time=0;
 return {items,sync(collection){for(const i of items)i.root.visible=!collection.found.has(i.token.id);},
 update(dt,p,support,collection){
  time+=dt;const found=[];
  for(const i of items){if(collection.found.has(i.token.id)){i.root.visible=false;continue;}
   i.root.rotation.y=time*1.6;i.root.position.y=i.spot.y+1.45+Math.sin(time*2.5+i.spot.x)*.12;
   if(pickupNear(p,i.spot,support)&&collection.collect(i.token.id)){i.root.visible=false;found.push(i.token);}
  }return found;
 }};
}
