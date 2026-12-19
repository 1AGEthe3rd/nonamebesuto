import {treadHeight} from './besuto-gait.mjs';
// Scene units are feet. The storefront faces +Z. Local +X points right when
// looking in from the street (toward -Z). The ground slab at the facade is Y=0.
export const suite2021 = Object.freeze({
  id: 'portland-suite-2021',
  address: '2021 NE Martin Luther King Jr Boulevard, Portland, Oregon 97212',
  units: 'feet',
  dimensions: Object.freeze({
    verified: Object.freeze({}),
    advertisedRentableAreaSqFt: 5750,
    estimated: Object.freeze({ width: 100, depth: 57.5, roofHeight: 19 }),
  }),
});

export function createSuite2021Property(THREE, { maxAnisotropy = 1 } = {}) {
  const {width:W,depth:D,roofHeight:H}=suite2021.dimensions.estimated;
  const scene=new THREE.Scene();
  scene.background=new THREE.Color(0x9daeb6);
  scene.fog=new THREE.Fog(0x9daeb6,145,285);
  scene.add(new THREE.HemisphereLight(0xffdfb2,0x393b27,.85));
  const daylight=new THREE.DirectionalLight(0xffc487,.65);
  daylight.position.set(-30,40,35);scene.add(daylight);
  const warm=new THREE.PointLight(0xffd9a4,95,85,2);
  warm.position.set(5,13,-7);scene.add(warm);

  const material=(color,roughness=.82,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness,side:THREE.DoubleSide});
  let textureSeed=2021;
  function random(){
   textureSeed=(Math.imul(1664525,textureSeed)+1013904223)>>>0;
   return textureSeed/4294967296;
  }
  function surfaceTexture(base, grain=false, worn=false){
   const c=document.createElement('canvas');c.width=512;c.height=512;
   const ctx=c.getContext('2d');ctx.fillStyle=base;ctx.fillRect(0,0,512,512);
   if(grain){
    for(let i=0;i<95;i++){const y=random()*512;ctx.strokeStyle=i%3===0?'rgba(31,20,12,.13)':'rgba(235,190,135,.10)';ctx.lineWidth=.5+random()*2;ctx.beginPath();ctx.moveTo(0,y);ctx.bezierCurveTo(130,y-5,330,y+5,512,y+(random()-.5)*8);ctx.stroke()}
    for(let i=0;i<18;i++){ctx.fillStyle='rgba(35,23,15,.10)';ctx.beginPath();ctx.ellipse(random()*512,random()*512,5+random()*20,1+random()*3,0,0,Math.PI*2);ctx.fill()}
   }else{
    for(let i=0;i<18000;i++){const v=random()*.12;ctx.fillStyle=random()>.5?'rgba(255,255,255,'+v+')':'rgba(0,0,0,'+v+')';const s=.5+random()*2;ctx.fillRect(random()*512,random()*512,s,s)}
   }
   if(worn){
    for(let i=0;i<145;i++){
     const x=random()*512,y=random()*512,r=2+random()*39;
     const fade=ctx.createRadialGradient(x,y,0,x,y,r);
     fade.addColorStop(0,i%3===0?'rgba(68,48,33,.26)':'rgba(228,217,190,.34)');
     fade.addColorStop(1,'rgba(150,130,112,0)');
     ctx.fillStyle=fade;ctx.fillRect(x-r,y-r,2*r,2*r);
    }
    for(let i=0;i<260;i++){
     const x=random()*512,y=random()*512;
     ctx.fillStyle=i%2?'rgba(230,220,202,.2)':'rgba(71,58,46,.15)';
     ctx.fillRect(x,y,2+random()*10,.4+random()*1.6);
    }
   }
   const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=maxAnisotropy;return t;
  }
  const concrete=new THREE.MeshStandardMaterial({color:0xffffff,map:surfaceTexture('#63584a',false,true),roughness:.96});
  const wall=new THREE.MeshStandardMaterial({color:0xffffff,map:surfaceTexture('#383c32'),roughness:.92});
  const blue=material(0x343e29,.65),dark=material(0x151916,.7),glass=new THREE.MeshStandardMaterial({color:0x8ba9ad,roughness:.18,metalness:.12,transparent:true,opacity:.3,side:THREE.DoubleSide});
  const wood=new THREE.MeshStandardMaterial({color:0xffffff,map:surfaceTexture('#503626',true),roughness:.86});
  const oakTexture=surfaceTexture('#70472c',true);
  const plankCanvas=oakTexture.image;
  const plankContext=plankCanvas.getContext('2d');
  for(let row=0;row<22;row++){
   const y=row*plankCanvas.height/22;
   plankContext.fillStyle=row%3===0?'rgba(67,33,15,.20)':'rgba(241,180,103,.10)';
   plankContext.fillRect(0,y,512,23);
   plankContext.fillStyle='rgba(49,25,12,.42)';
   plankContext.fillRect(0,y,512,1);
   plankContext.fillRect((row*157)%510,y,1.5,23);
  }
  const hardwood=new THREE.MeshStandardMaterial({map:oakTexture,roughness:.67});
  const paintedTimber=new THREE.MeshStandardMaterial({map:surfaceTexture('#3c382d',true),roughness:.91});
  const blueGray=material(0x414b32);
  const blackTrim=material(0x242423);
  const galvanized=material(0x343a33,.32,.57);
  const diffuser=new THREE.MeshStandardMaterial({color:0xffd19a,emissive:0xffa94f,emissiveIntensity:1.1,roughness:.55});
  function osbTexture(){
   const c=document.createElement('canvas');c.width=512;c.height=512;
   const ctx=c.getContext('2d');ctx.fillStyle='#705035';ctx.fillRect(0,0,512,512);
   for(let i=0;i<12500;i++){
    const x=random()*512,y=random()*512,w=2+random()*16,h=.6+random()*2.6;
    const tones=['rgba(58,38,22,.28)','rgba(225,190,139,.38)','rgba(139,91,49,.30)','rgba(244,218,177,.24)'];
    ctx.save();ctx.translate(x,y);ctx.rotate((random()-.5)*1.1);ctx.fillStyle=tones[i%tones.length];ctx.fillRect(0,0,w,h);ctx.restore();
   }
   const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=maxAnisotropy;return t;
  }
  const osb=new THREE.MeshStandardMaterial({color:0xffffff,map:osbTexture(),roughness:.92,side:THREE.DoubleSide});
  const steel=material(0x151916,.42,.55),white=material(0x292b25);
  const solidMeshes=[];
  const boxGeometry=new THREE.BoxGeometry(1,1,1);
  const beamGeometry=new THREE.CylinderGeometry(1,1,1,10);
  function solid(mesh){solidMeshes.push(mesh);return mesh;}
  function box(w,h,d,x,y,z,m){const o=new THREE.Mesh(boxGeometry,m);o.position.set(x,y,z);o.scale.set(w,h,d);scene.add(o);return o}
  function beam(a,b,r,m){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),delta=new THREE.Vector3().subVectors(B,A);const o=new THREE.Mesh(beamGeometry,m);o.scale.set(r,delta.length(),r);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());scene.add(o);return o}
  function pointLight(x,y,z,intensity=65){const l=new THREE.PointLight(0xffe0b8,intensity,38,2);l.position.set(x,y,z);scene.add(l)}
  function signLabel(label,x,y,z,width=2.4,height=.55,ink='#f4f0e8',background='rgba(18,31,39,.82)'){
   const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
   const ctx=canvas.getContext('2d');ctx.clearRect(0,0,512,128);ctx.fillStyle=background;ctx.fillRect(0,0,512,128);
   ctx.font='700 76px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=ink;ctx.fillText(label,256,66);
   const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
   const mesh=new THREE.Mesh(new THREE.PlaneGeometry(width,height),new THREE.MeshBasicMaterial({map:texture,transparent:true,side:THREE.DoubleSide}));
   mesh.position.set(x,y,z);scene.add(mesh);return mesh;
  }
  // Street-facing openings follow the relative arrangement in gallery photos 1 and 13.
  const facade=D/2;
  const door={left:17,right:24,height:7.5};
  const apron=material(0x62625f), asphalt=material(0x41474a);
  box(160,.5,65,0,-.28,D/2+32.5,asphalt);
  box(100,.17,7,0,-.085,D/2+3.5,apron);
  box(W,.5,D,0,-.25,0,concrete);
  box(W,.5,D,0,H+.25,0,wood);
  solid(box(W,H,.5,0,H/2,-D/2,wall));
  solid(box(.5,H,D,-W/2,H/2,0,wall));
  solid(box(.5,H,D,W/2,H/2,0,wall));
  const glazingHeight=10.75;
  solid(box(W,H-glazingHeight,.5,0,(H+glazingHeight)/2,facade,wall));
  box(W,.64,.7,0,glazingHeight+.35,facade,blue);
  box(W,.48,.68,0,H-.24,facade,blue);
  for(const [left,right] of [[-50,-20],[16.3,17],[36,50]]){
   solid(box(right-left,glazingHeight,.5,(left+right)/2,glazingHeight/2,facade,wall));
  }
  for(const [left,right] of [[9,16.3],[24,36]]){
   solid(box(right-left,glazingHeight,.16,(left+right)/2,glazingHeight/2,facade,glass));
   for(let x=left;x<=right+.05;x+=(right-left)/4)box(.19,glazingHeight,.23,x,glazingHeight/2,facade,steel);
   for(let y=.14;y<=glazingHeight;y+=2.12)box(right-left,.17,.22,(left+right)/2,y,facade,steel);
  }
  solid(box(1,glazingHeight,.5,-1.5,glazingHeight/2,facade,wall));
  // Sectional glazed overhead door in a provisional ten-foot storefront bay.
  const garages=[[-20,-11],[-11,-2],[-1,9]].map(([left,right],index)=>{
   const garage={left,right,height:9,opening:0,target:0,index,center:(left+right)/2};
   const width=right-left;
   solid(box(width,glazingHeight-9,.5,garage.center,(glazingHeight+9)/2,facade,wall));
   const group=new THREE.Group();group.position.set(garage.center,0,facade);scene.add(group);
   const panels=[];
   for(let i=0;i<5;i++){
    const panel=new THREE.Group();panel.add(new THREE.Mesh(new THREE.BoxGeometry(width-.3,1.57,.15),glass));
    const frame=new THREE.Mesh(new THREE.BoxGeometry(width,.19,.23),steel);frame.position.y=-.85;panel.add(frame);group.add(panel);panels.push(panel);
   }
   for(const x of [left+.05,right-.05]){box(.18,9,.3,x,4.5,facade,steel);box(.18,.18,10,x,9.15,facade-5,steel);}
   garage.update=(dt,occupant)=>{
    if(garage.target===0&&garage.opening>0&&occupant&&occupant.x>left-.8&&occupant.x<right+.8&&Math.abs(occupant.z-facade)<1.5)garage.target=1;
    const delta=garage.target-garage.opening;garage.opening+=Math.sign(delta)*Math.min(Math.abs(delta),Math.max(0,Math.min(.1,dt))*.45);
    panels.forEach((panel,i)=>{const travel=(i+.5)*1.8+garage.opening*9,r=.9,start=9-r,end=start+r*Math.PI/2;
     if(travel<=start){panel.position.set(0,travel,0);panel.rotation.x=0;}
     else if(travel<end){const a=(travel-start)/r;panel.position.set(0,start+r*Math.sin(a),-r*(1-Math.cos(a)));panel.rotation.x=-a;}
     else{panel.position.set(0,9,-r-(travel-end));panel.rotation.x=-Math.PI/2;}
    });
   };garage.update(0);return garage;
  });
  let selectedGarage=garages[2];
  const garageDoor={toggle(){selectedGarage.target=1-selectedGarage.target;},update(dt,p){garages.forEach(g=>g.update(dt,p));},near(p){selectedGarage=garages.reduce((a,b)=>Math.abs(p.x-a.center)<Math.abs(p.x-b.center)?a:b);return Math.hypot(p.x-selectedGarage.center,p.z-facade)<8;},state(){return {...selectedGarage};}};
  solid(box(7,glazingHeight-door.height,.16,20.5,(glazingHeight+door.height)/2,facade,glass));
  box(.17,door.height,.24,door.left,door.height/2,facade,steel);
  box(.17,door.height,.24,door.right,door.height/2,facade,steel);
  box(7,.18,.24,20.5,door.height,facade,steel);
  box(6.65,.05,.10,20.5,.026,facade,steel);
  signLabel('2021',20.5,8.45,facade+.26,2.2,.5,'#ffffff','rgba(20,35,43,.78)');
  // Wall panel seams and paint follow the warehouse photos. Extents remain estimated.
  for(let z=-23;z<26;z+=5.5)box(.025,11,.045,-W/2+.26,5.5,z,white);
  box(47,4.4,.035,-25,6.9,-D/2+.265,blueGray);
  box(47,.24,.055,-25,.12,-D/2+.31,blackTrim);
  // Reception glazing and doorway are observed. Their exact offsets are provisional.
  const lobbySide=17;
  function sidePanel(back,front,bottom,top,finish=blueGray){
   return solid(box(.32,top-bottom,front-back,lobbySide,(bottom+top)/2,(back+front)/2,finish));
  }
  sidePanel(11.5,12,0,9.3);
  sidePanel(12,17.5,7.15,9.3);
  sidePanel(17.5,18,0,9.3);
  sidePanel(18,22.5,0,3.5);
  sidePanel(18,22.5,6.3,9.3);
  sidePanel(18,22.5,3.5,6.3,glass);
  sidePanel(22.5,26,0,9.3);
  for(const z of [18,22.5])box(.37,3,.12,lobbySide,4.9,z,blackTrim);
  for(const y of [3.5,6.3])box(.37,.12,4.5,lobbySide,y,20.25,blackTrim);
  for(const [back,front] of [[11.5,12],[17.5,26]])
   box(.38,.25,front-back,lobbySide,.125,(back+front)/2,blackTrim);
  solid(box(22,9.3,.34,28,4.65,11.6,blueGray));
  box(22,.25,.4,28,.125,11.6,blackTrim);
  solid(box(22,.29,14.4,28,9.3,18.8,white));
  solid(box(13,3.16,2.2,31,1.58,18,hardwood));
  box(13.35,.27,2.52,31,3.22,18,blackTrim);
  for(const x of [24.48,37.52])box(.19,3.17,2.36,x,1.585,18,blackTrim);
  for(const x of [28,34]){
   beam([x,9.17,18],[x,7.7,18],.032,blackTrim);
   const shade=new THREE.Mesh(new THREE.CylinderGeometry(.17,.42,.26,16),galvanized);
   shade.position.set(x,7.58,18);scene.add(shade);
   box(.37,.023,.37,x,7.44,18,diffuser);
  }
  pointLight(31,7.35,18,42);
  for(const [x,z] of [[20,16],[20,21],[26,23],[34,23]]){
   box(.45,.035,.45,x,9.12,z,diffuser);
  }
  box(1.6,.052,1,25,9.11,20,galvanized);
  for(let i=0;i<7;i++)box(1.46,.025,.025,25,9.075,19.62+i*.125,blackTrim);
  box(1.35,1,.04,22,1.05,11.8,white);
  for(let i=0;i<6;i++)box(1.15,.035,.04,22,.69+i*.14,11.83,galvanized);
  // Permanent framed partition shown from both warehouse angles.
  solid(box(.31,3.05,7.5,14.5,1.525,21,osb));
  for(const z of [17.25,24.75])solid(box(.46,3.8,.28,14.5,1.9,z,wood));
  box(.42,.2,7.65,14.5,3.1,21,wood);
  box(.33,.35,7.5,14.5,.175,21,blueGray);

  // The photographed platform abuts the side wall and contains a shallow rectangular recess.
  const platform={left:-49.72,right:-37.6,back:-8,front:14,height:.38};
  const recess={left:-48.5,right:-44.7,back:10.5,front:13.15,height:.10};
  function slab(left,right,back,front,top,finish=concrete){
   box(right-left,top,front-back,(left+right)/2,top/2,(back+front)/2,finish);
  }
  slab(platform.left,platform.right,platform.back,recess.back,platform.height);
  slab(platform.left,platform.right,recess.front,platform.front,platform.height);
  slab(platform.left,recess.left,recess.back,recess.front,platform.height);
  slab(recess.right,platform.right,recess.back,recess.front,platform.height);
  slab(recess.left,recess.right,recess.back,recess.front,recess.height,dark);
  const mezzY=9.5,mezzX=-26,mezzZ=-9.5,mezzW=46,mezzD=34;
  // Split the mezzanine deck around a real stair opening; the opening is deliberately visible from below.
  const mezzLeft=mezzX-mezzW/2,mezzRight=mezzX+mezzW/2,mezzBack=mezzZ-mezzD/2,mezzFront=mezzZ+mezzD/2;
  const stairOpening={left:-11,right:-5,back:-17,front:-6};
  const deckY=mezzY+.45;
  const carpet=material(0x65554e);
  carpet.map=surfaceTexture('#675952');
  const deckAreas=[
   [mezzLeft,stairOpening.left,mezzBack,mezzFront],
   [stairOpening.right,mezzRight,mezzBack,mezzFront],
   [stairOpening.left,stairOpening.right,mezzBack,stairOpening.back],
   [stairOpening.left,stairOpening.right,stairOpening.front,mezzFront],
  ];
  const flooringTransition=-6;
  for(const [left,right,back,front] of deckAreas){
   const x=(left+right)/2,z=(back+front)/2;
   box(right-left,.65,front-back,x,mezzY,z,steel);
   const carpetEdge=Math.min(front,flooringTransition);
   const oakEdge=Math.max(back,flooringTransition);
   if(carpetEdge>back)box(right-left,.12,carpetEdge-back,x,deckY-.06,(back+carpetEdge)/2,carpet);
   if(front>oakEdge)box(right-left,.12,front-oakEdge,x,deckY-.06,(front+oakEdge)/2,hardwood);
  }
  function barrier(x1,z1,x2,z2,material,thickness=.24){
   const length=Math.hypot(x2-x1,z2-z1);
   const guard=box(x1===x2?thickness:length,3.2,z1===z2?thickness:length,
    (x1+x2)/2,deckY+1.6,(z1+z2)/2,material);
   solid(guard);
  }
  barrier(stairOpening.left,stairOpening.back,stairOpening.left,stairOpening.front,osb);
  barrier(stairOpening.right,stairOpening.back,stairOpening.right,stairOpening.front,osb);
  barrier(stairOpening.left,stairOpening.front,stairOpening.right,stairOpening.front,osb);
  // Timber studs, lower sheathing and diagonal framing are visible along the overlook.
  for(const x of [mezzLeft,mezzRight]){
   solid(box(.28,2.1,mezzD,x,deckY+1.05,mezzZ,osb));
   box(.34,.27,mezzD,x,deckY+3.05,mezzZ,wood);
   for(let z=mezzBack;z<=mezzFront;z+=2.5)
    box(.37,x===mezzRight?8.65:3.2,.23,x,deckY+(x===mezzRight?4.325:1.6),z,wood);
  }
  for(const z of [mezzBack,mezzFront]){
   solid(box(mezzW,2.1,.25,mezzX,deckY+1.05,z,osb));
   box(mezzW,.28,.34,mezzX,deckY+3.05,z,wood);
   for(let x=mezzLeft;x<=mezzRight;x+=2.5)box(.21,3.2,.33,x,deckY+1.6,z,wood);
  }
  for(let z=mezzBack;z+8<mezzFront;z+=8){
   beam([mezzRight,deckY+3.1,z],[mezzRight,H-.4,z+4],.22,wood);
   beam([mezzRight,H-.4,z+4],[mezzRight,deckY+3.1,z+8],.22,wood);
   box(.42,.53,.72,mezzRight,deckY+3.12,z,galvanized);
  }
  box(mezzW,.75,.7,mezzX,mezzY-.28,mezzFront-.58,wood);
  box(mezzW,.86,.07,mezzX,mezzY-.48,mezzFront+.0,blueGray);
  for(const x of [-44,-28,-13]){
   const z=mezzFront-.65;
   solid(box(.68,mezzY,.68,x,mezzY/2,z,wood));
   box(.72,3.8,.72,x,1.9,z,white);
   box(.76,.23,.76,x,.115,z,blackTrim);
  }
  for(const [left,right] of [[mezzLeft,-38],[-34,-29]])
   solid(box(right-left,H-deckY-.25,.24,(left+right)/2,(H+deckY-.25)/2,flooringTransition,osb));
  solid(box(4,1.65,.24,-36,H-1.075,flooringTransition,osb));
  beam([-46,deckY,-2],[-46,H-.4,-2],.46,galvanized);
  const stairTopZ=stairOpening.back;
  // Straight stair flight with a flush upper landing, compact steel stringers and supported handrails.
  const stairStart=new THREE.Vector3(-8,0,-2),stairEnd=new THREE.Vector3(-8,deckY,stairTopZ);
  const stairDX=stairEnd.x-stairStart.x,stairDZ=stairEnd.z-stairStart.z,stairRun=Math.hypot(stairDX,stairDZ);
  const stairDirX=stairDX/stairRun,stairDirZ=stairDZ/stairRun;
  const stairPerpX=stairDirZ,stairPerpZ=-stairDirX,stairAngle=Math.atan2(stairDirX,stairDirZ),steps=15;
  // Full-height stair cheek walls: vertical in world space, with top and bottom edges
  // following the stair pitch. Do not rotate a box: that tilts the wall's vertical axis.
  const stairWallHeight=3.65,stairWallThickness=.30,stairWallOffset=2.18;
  function makeStairCheek(side){
   const wallX=stairStart.x+stairPerpX*side*stairWallOffset;
   const x0=wallX-stairWallThickness/2,x1=wallX+stairWallThickness/2;
   const y0=stairStart.y,y1=stairEnd.y,z0=stairStart.z,z1=stairEnd.z;
   const verts=[
    x0,y0,z0,  x0,y1,z1,  x0,y1+stairWallHeight,z1,  x0,y0+stairWallHeight,z0,
    x1,y0,z0,  x1,y1,z1,  x1,y1+stairWallHeight,z1,  x1,y0+stairWallHeight,z0
   ];
   const geo=new THREE.BufferGeometry();
   geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
   geo.setIndex([
    0,1,2, 0,2,3, 4,6,5, 4,7,6,
    0,4,5, 0,5,1, 3,2,6, 3,6,7,
    0,3,7, 0,7,4, 1,5,6, 1,6,2
   ]);
   geo.computeVertexNormals();
   const cheek=new THREE.Mesh(geo,osb);
   scene.add(cheek);
   // Narrow cap follows the sloping top edge; its vertical thickness stays small.
   const capGeo=new THREE.BufferGeometry();
   const capX0=x0-.07,capX1=x1+.07,capY0=y0+stairWallHeight-.02,capY1=y1+stairWallHeight-.02;
   const capVerts=[capX0,capY0,z0,capX0,capY1,z1,capX1,capY0,z0,capX1,capY1,z1];
   capGeo.setAttribute('position',new THREE.Float32BufferAttribute(capVerts,3));
   capGeo.setIndex([0,1,3,0,3,2]);
   capGeo.computeVertexNormals();
   const cap=new THREE.Mesh(capGeo,wood);cap.material.side=THREE.DoubleSide;scene.add(cap);
  }
  makeStairCheek(-1);makeStairCheek(1);
  for(let i=0;i<steps;i++){
   const t=(i+.5)/steps,x=THREE.MathUtils.lerp(stairStart.x,stairEnd.x,t),y=deckY*(i+1)/steps-.11,z=THREE.MathUtils.lerp(stairStart.z,stairEnd.z,t);
   const tread=box(4,.22,stairRun/steps+.08,x,y,z,wood);tread.rotation.y=stairAngle;
  }
  // The landing surface meets the mezzanine deck at its front edge; the rear stairwell stays open.
  // Exposed timber roof trusses and suspended HVAC ducts from the property photographs.
  for(let z=-D/2+5;z<D/2-2;z+=11.5){
    beam([-W/2+2,H-1,z],[0,H-1.2,z],.32,wood);
    beam([0,H-1.2,z],[W/2-2,H-1,z],.32,wood);
    beam([-W/2+2,H-1,z],[W/2-2,H-1,z],.22,wood);
    beam([-W/2+2,H-1,z],[0,H-5,z],.16,wood);
    beam([0,H-5,z],[W/2-2,H-1,z],.16,wood);

  }
  // Closely spaced exposed boards and joists in the mezzanine and under-deck photographs.
  for(let z=mezzBack+.5;z<mezzFront;z+=1.8){
   box(mezzW,.38,.18,mezzX,H-.22,z,z<flooringTransition?wood:paintedTimber);
   if(z<=stairOpening.back||z>=stairOpening.front){
    box(mezzW,.32,.16,mezzX,mezzY-.46,z,wood);
   }else{
    box(stairOpening.left-mezzLeft,.32,.16,(stairOpening.left+mezzLeft)/2,mezzY-.46,z,wood);
   }
  }
  box(mezzW,.08,mezzFront-flooringTransition,mezzX,H-.06,
   (mezzFront+flooringTransition)/2,paintedTimber);
  for(const z of [-18,-8,2]){
   box(4.1,.12,.81,-28,mezzY-.53,z,diffuser);
   box(3.35,.09,.48,-23,H-.55,z,diffuser);
  }
  pointLight(-28,mezzY-.8,-10,37);
  pointLight(-21,H-.92,-11,28);
  // Permit energy documentation identifies roof skylights. Their exact positions are
  // not available yet, so these four glazed roof panels are visual placeholders.
  const skylightMaterial=new THREE.MeshStandardMaterial({color:0x9bbec5,roughness:.2,metalness:.08,transparent:true,opacity:.34,side:THREE.DoubleSide});
  for(const [x,z] of [[-27,-17],[-2,-17],[22,17],[0,17]]){
   const pane=new THREE.Mesh(new THREE.PlaneGeometry(12,5),skylightMaterial);
   pane.rotation.x=-Math.PI/2;pane.position.set(x,H-.45,z);scene.add(pane);
  }
  // Exposed round HVAC trunks from the interior gallery.
  function duct(start,end,radius){
   beam(start,end,radius,galvanized);
   const length=Math.hypot(...end.map((value,index)=>value-start[index]));
   for(let offset=.8;offset<length-.1;offset+=1.7){
    const slice=end.map((value,index)=>THREE.MathUtils.lerp(start[index],value,offset/length));
    const next=end.map((value,index)=>THREE.MathUtils.lerp(start[index],value,(offset+.045)/length));
    beam(slice,next,radius+.024,galvanized);
   }
  }
  duct([5,H-3,-24],[5,H-3,22],.78);
  duct([-37,H-1.7,-12],[5,H-1.7,-12],.64);
  duct([-25,mezzY-1.3,-21],[-25,mezzY-1.3,5],.58);
  beam([-25,H-1,-24],[-25,H-1,7],.055,steel);
  beam([4,H-4,-23],[4,H-4,23],.05,steel);
  for(const z of [-20,-8,4,16])beam([4,H-4,z],[4,H,z],.026,steel);
  for(let z=-19;z<=17;z+=12){box(5,.18,.22,5,H-4,z,steel)}
  // Subtle concrete control joints add scale to the otherwise open floor.
  const jointMat=new THREE.MeshStandardMaterial({color:0x555a55,roughness:1});
  for(let x=-40;x<=40;x+=20)box(.035,.012,D-1,x,.012,0,jointMat);
  for(let z=-23;z<=23;z+=11.5)box(W-1,.012,.035,0,.013,z,jointMat);
  // Simple industrial high-bay fixtures: dark housings with softly glowing diffusers.
  const fixtureMetal=material(0x303a39,.48,.38);
  for(const x of [-34,-12,12,34]){
   for(const z of [-21,-7,7,21]){
    box(7,.22,.72,x,H-2.1,z,fixtureMetal);
    box(6.25,.045,.48,x,H-2.24,z,diffuser);
    if(x===12&&(z===-7||z===7))pointLight(x,H-2.5,z,47);
   }
  }
  // Walk-in training ring, flush canvas with a rope opening on the front side.
  const ringX=27,ringZ=-13,ringHalf=9;
  const canvasMat=material(0x303b27),ropeMat=material(0xe7e5df),redPad=material(0xb62935),bluePad=material(0x244d88);
  box(19,.06,19,ringX,.03,ringZ,canvasMat);
  for(const dx of [-ringHalf,ringHalf])for(const dz of [-ringHalf,ringHalf]){
   solid(box(.45,4.5,.45,ringX+dx,2.25,ringZ+dz,dx<0?redPad:bluePad));
  }
  for(const y of [1.35,2.25,3.15,4.05]){
   for(const dx of [-ringHalf,ringHalf]){beam([ringX+dx,y,ringZ-ringHalf],[ringX+dx,y,ringZ+ringHalf],.055,ropeMat);solid(box(.12,.2,18,ringX+dx,y,ringZ,ropeMat));}
   solid(box(18,.12,.12,ringX,y,ringZ-ringHalf,ropeMat));
   for(const dx of [-5.5,5.5])solid(box(7,.12,.12,ringX+dx,y,ringZ+ringHalf,ropeMat));
  }
  signLabel('BESUTO BOXING',ringX,5,ringZ-ringHalf,8,1);
  const glow=new THREE.MeshStandardMaterial({color:0x8cff32,emissive:0x69ff19,emissiveIntensity:2.2,roughness:.45});
  for(const x of [-ringHalf,ringHalf])for(const z of [-ringHalf,ringHalf])box(.48,.12,.48,ringX+x,4.48,ringZ+z,glow);
  for(const x of [-15.5,-6.5,4])box(7,.12,.12,x,9.35,facade-.35,glow);
  for(const x of [-34,-12,12,34])for(const z of [-21,-7,7,21])pointLight(x,H-3,z,55);
  for(const x of [ringX-5,ringX+5])pointLight(x,9,ringZ,100);
  signLabel('ベスト · 訓練場',ringX,6.5,ringZ-ringHalf,9,1.2,'#9aff55','rgba(12,17,12,.95)');
  // Roof structure remains open to view; no solid false ceiling.

  scene.updateMatrixWorld(true);
  const solids=solidMeshes.map(mesh=>new THREE.Box3().setFromObject(mesh));
  const inDeck=(x,z)=>deckAreas.some(([l,r,b,f])=>x>=l&&x<=r&&z>=b&&z<=f);
  function floorAt(x,z,support,radius){
   if(Math.abs(x)>W/2-radius||z<-D/2+radius||z>64)return null;
   const across=Math.abs(x-stairStart.x);
   if(support==='deck'){
    if(z<=stairEnd.z&&inDeck(x,z))return {kind:'deck',y:deckY};
    if(z>stairEnd.z&&z<=stairEnd.z+.75&&across<1.37)return {kind:'stair',y:deckY};
    if(inDeck(x,z))return {kind:'deck',y:deckY};
    return null;
   }
   if(support==='stair'){
    if(across>=1.37)return null;
    if(z<=stairEnd.z)return {kind:'deck',y:deckY};
    if(z<=stairStart.z)return {kind:'stair',y:deckY*(stairStart.z-z)/stairRun};
   }
   if(across<1.37&&z<=stairStart.z&&z>=stairStart.z-.65)
    return {kind:'stair',y:deckY*(stairStart.z-z)/stairRun};
   if(z<stairStart.z-.35&&z>stairEnd.z&&across<2.42)return null;
   const onPlatform=x>platform.left&&x<platform.right&&z>platform.back&&z<platform.front;
   const inRecess=x>recess.left&&x<recess.right&&z>recess.back&&z<recess.front;
   return {kind:'ground',y:inRecess?recess.height:onPlatform?platform.height:0};
  }

  function walkableFloor(x,z,support,radius,height){
   const floor=floorAt(x,z,support,radius);
   if(!floor)return null;
   const floorY=floor.y;
   if(garages.some(garage=>x+radius>garage.left&&x-radius<garage.right&&Math.abs(z-facade)<radius+.15&&floorY+height>garage.opening*garage.height))return null;
   const blocked=solids.some(bounds=>x+radius>bounds.min.x&&x-radius<bounds.max.x&&
    z+radius>bounds.min.z&&z-radius<bounds.max.z&&floorY+.09<bounds.max.y&&
    floorY+height>bounds.min.y);
   return blocked?null:floor;
  }

  const cameraMeshes=scene.children.filter(object=>object.isMesh&&
   object.geometry.type!=='PlaneGeometry');
  // Keep the original obstruction meshes while batching reusable opaque geometry.
  for(const geometry of [boxGeometry,beamGeometry]){
   const batches=new Map();
   for(const mesh of cameraMeshes){
    if(mesh.geometry!==geometry||mesh.material.transparent)continue;
    if(!batches.has(mesh.material))batches.set(mesh.material,[]);
    batches.get(mesh.material).push(mesh);
   }
   for(const [material,meshes] of batches){
    if(meshes.length<2)continue;
    const batch=new THREE.InstancedMesh(geometry,material,meshes.length);
    meshes.forEach((mesh,index)=>{batch.setMatrixAt(index,mesh.matrixWorld);mesh.visible=false;});
    scene.add(batch);
   }
  }

  function footSurface(x,z,support){
   const floor=floorAt(x,z,support,0);
   if(!floor)return null;
   if(support==='stair'&&Math.abs(x-stairStart.x)<2&&z>=stairEnd.z&&z<=stairStart.z){
    return {y:treadHeight(z,stairStart.z,stairEnd.z,deckY,steps),material:'wood'};
   }
   return {y:floor.y,material:floor.kind==='deck'?(z<flooringTransition?'carpet':'wood'):'concrete'};
  }
  return {scene,cameraObstacles:cameraMeshes,walkableFloor,footSurface,deckY,garageDoor};
}
