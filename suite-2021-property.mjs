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
  scene.add(new THREE.HemisphereLight(0xe6f1e9,0x767368,1.8));
  const daylight=new THREE.DirectionalLight(0xffe8ca,1.35);
  daylight.position.set(-30,40,35);scene.add(daylight);
  const warm=new THREE.PointLight(0xffd9a4,95,85,2);
  warm.position.set(5,13,-7);scene.add(warm);

  const material=(color,roughness=.82,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness,side:THREE.DoubleSide});
  function surfaceTexture(base, grain=false){
   const c=document.createElement('canvas');c.width=512;c.height=512;
   const ctx=c.getContext('2d');ctx.fillStyle=base;ctx.fillRect(0,0,512,512);
   if(grain){
    for(let i=0;i<95;i++){const y=Math.random()*512;ctx.strokeStyle=i%3===0?'rgba(31,20,12,.13)':'rgba(235,190,135,.10)';ctx.lineWidth=.5+Math.random()*2;ctx.beginPath();ctx.moveTo(0,y);ctx.bezierCurveTo(130,y-5,330,y+5,512,y+(Math.random()-.5)*8);ctx.stroke()}
    for(let i=0;i<18;i++){ctx.fillStyle='rgba(35,23,15,.10)';ctx.beginPath();ctx.ellipse(Math.random()*512,Math.random()*512,5+Math.random()*20,1+Math.random()*3,0,0,Math.PI*2);ctx.fill()}
   }else{
    for(let i=0;i<18000;i++){const v=Math.random()*.12;ctx.fillStyle=Math.random()>.5?'rgba(255,255,255,'+v+')':'rgba(0,0,0,'+v+')';const s=.5+Math.random()*2;ctx.fillRect(Math.random()*512,Math.random()*512,s,s)}
   }
   const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=maxAnisotropy;return t;
  }
  const concrete=new THREE.MeshStandardMaterial({color:0xffffff,map:surfaceTexture('#8c8271'),roughness:.96});
  const wall=new THREE.MeshStandardMaterial({color:0xffffff,map:surfaceTexture('#d0cec7'),roughness:.92});
  const blue=material(0x243d50,.65),dark=material(0x303a3b,.7),glass=new THREE.MeshStandardMaterial({color:0x8ba9ad,roughness:.18,metalness:.12,transparent:true,opacity:.3,side:THREE.DoubleSide});
  const wood=new THREE.MeshStandardMaterial({color:0xffffff,map:surfaceTexture('#76563a',true),roughness:.86});
  function osbTexture(){
   const c=document.createElement('canvas');c.width=512;c.height=512;
   const ctx=c.getContext('2d');ctx.fillStyle='#b28a5c';ctx.fillRect(0,0,512,512);
   for(let i=0;i<12500;i++){
    const x=Math.random()*512,y=Math.random()*512,w=2+Math.random()*16,h=.6+Math.random()*2.6;
    const tones=['rgba(58,38,22,.28)','rgba(225,190,139,.38)','rgba(139,91,49,.30)','rgba(244,218,177,.24)'];
    ctx.save();ctx.translate(x,y);ctx.rotate((Math.random()-.5)*1.1);ctx.fillStyle=tones[i%tones.length];ctx.fillRect(0,0,w,h);ctx.restore();
   }
   const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=maxAnisotropy;return t;
  }
  const osb=new THREE.MeshStandardMaterial({color:0xffffff,map:osbTexture(),roughness:.92,side:THREE.DoubleSide});
  const steel=material(0x414b4a,.42,.55),rail=material(0x4a5552,.42,.55),white=material(0xe0ddd5);
  const solidMeshes=[];
  const boxGeometry=new THREE.BoxGeometry(1,1,1);
  function solid(mesh){solidMeshes.push(mesh);return mesh;}
  function box(w,h,d,x,y,z,m){const o=new THREE.Mesh(boxGeometry,m);o.position.set(x,y,z);o.scale.set(w,h,d);scene.add(o);return o}
  function beam(a,b,r,m){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),delta=new THREE.Vector3().subVectors(B,A);const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,delta.length(),8),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());scene.add(o);return o}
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
  const door={left:17,right:21,height:7.5};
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
  for(const [left,right] of [[-20,-2],[-1,16.3],[21,36]]){
   solid(box(right-left,glazingHeight,.16,(left+right)/2,glazingHeight/2,facade,glass));
   for(let x=left;x<=right+.05;x+=(right-left)/4)box(.19,glazingHeight,.23,x,glazingHeight/2,facade,steel);
   for(let y=.14;y<=glazingHeight;y+=2.12)box(right-left,.17,.22,(left+right)/2,y,facade,steel);
  }
  solid(box(1,glazingHeight,.5,-1.5,glazingHeight/2,facade,wall));
  solid(box(4,glazingHeight-door.height,.16,19,(glazingHeight+door.height)/2,facade,glass));
  box(.17,door.height,.24,door.left,door.height/2,facade,steel);
  box(.17,door.height,.24,door.right,door.height/2,facade,steel);
  box(4,.18,.24,19,door.height,facade,steel);
  box(3.65,.15,.10,19,.076,facade,steel);
  signLabel('2021',19,8.45,facade+.26,2.2,.5,'#ffffff','rgba(20,35,43,.78)');
  // Side/back windows and masonry piers.
  for(let z=-21;z<=19;z+=13){
    box(.14,5.5,.18,-W/2+.28,10,z,steel);box(.12,5,.12,-W/2+.3,10,z,glass);
    box(.14,5.5,.18,W/2-.28,10,z,steel);box(.12,5,.12,W/2-.3,10,z,glass);
  }
  // Existing reception / lobby core, kept architectural and unfurnished beyond fixed counter.
  solid(box(22,10,.35,28,5.1,12,wall));
  solid(box(.3,10,13,17,5.1,18,blue));
  solid(box(13,3.35,2.2,31,1.675,18,wood));
  box(13,.35,2.4,31,3.15,18,dark);
  // Reception photo reference: add a return to make the wood counter read as an L-shaped desk.
  box(2.2,3,1.0,24.6,1.5,17.2,wood);
  box(2.35,.35,1.1,24.6,3.15,17.2,dark);
  // Three understated pendant fixtures over the reception counter.
  for(const x of [26,32,37]){
   beam([x,H-1.2,15],[x,8.4,15],.045,steel);
   const shade=new THREE.Mesh(new THREE.CylinderGeometry(.18,.48,.28,16),steel);
   shade.position.set(x,8.25,15);scene.add(shade);if(x===32)pointLight(x,8.0,15,40);
  }
  box(1.4,2.4,.25,25,1.2,16,white);
  box(1.4,2.4,.25,37,1.2,16,white);
  // Low raised concrete work/platform visible in the original interior photographs.
  const platform={left:-40.5,right:-19.5,back:-10.5,front:.5,height:.55};
  box(21,platform.height,11,-30,platform.height/2,-5,concrete);
  // Mezzanine deck: included as the suite's upper level. Its footprint is provisional until plans are verified.
  const mezzY=9.5,mezzX=-25,mezzZ=-12,mezzW=43,mezzD=22;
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
  for(const [left,right,back,front] of deckAreas){
   const x=(left+right)/2,z=(back+front)/2;
   box(right-left,.65,front-back,x,mezzY,z,steel);
   box(right-left,.12,front-back,x,deckY-.06,z,carpet);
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
  for(const x of [mezzLeft,mezzRight]){
   for(let z=mezzBack;z<=mezzFront;z+=3)box(.16,3.2,.16,x,deckY+1.6,z,rail);
   for(const y of [1.65,3.2]) box(.16,.16,mezzD,x,deckY+y,mezzZ,rail);
  }
  for(const z of [mezzBack,mezzFront]){
   for(let x=mezzLeft;x<=mezzRight;x+=3)box(.16,3.2,.16,x,deckY+1.6,z,rail);
   for(const y of [1.65,3.2]) box(mezzW,.16,.16,mezzX,deckY+y,z,rail);
  }
  for(const x of [-44,-28,-13])solid(box(.68,mezzY,.68,x,mezzY/2,mezzFront-.65,wood));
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
   box(mezzW,.38,.18,mezzX,H-.22,z,wood);
   if(z<=stairOpening.back||z>=stairOpening.front){
    box(mezzW,.32,.16,mezzX,mezzY-.46,z,wood);
   }else{
    box(stairOpening.left-mezzLeft,.32,.16,(stairOpening.left+mezzLeft)/2,mezzY-.46,z,wood);
   }
  }
  // Permit energy documentation identifies roof skylights. Their exact positions are
  // not available yet, so these four glazed roof panels are visual placeholders.
  const skylightMaterial=new THREE.MeshStandardMaterial({color:0x9bbec5,roughness:.2,metalness:.08,transparent:true,opacity:.34,side:THREE.DoubleSide});
  for(const [x,z] of [[-27,-17],[-2,-17],[22,17],[0,17]]){
   const pane=new THREE.Mesh(new THREE.PlaneGeometry(12,5),skylightMaterial);
   pane.rotation.x=-Math.PI/2;pane.position.set(x,H-.45,z);scene.add(pane);
  }
  // Exposed round HVAC trunks from the interior gallery.
  beam([5,H-3,-24],[5,H-3,22],.78,steel);
  beam([-37,H-2,-12],[5,H-2,-12],.64,steel);
  beam([-25,mezzY-1.3,-21],[-25,mezzY-1.3,-2],.58,steel);
  for(let z=-19;z<=17;z+=12){box(5,.18,.22,5,H-4,z,steel)}
  // Subtle concrete control joints add scale to the otherwise open floor.
  const jointMat=new THREE.MeshStandardMaterial({color:0x555a55,roughness:1});
  for(let x=-40;x<=40;x+=20)box(.035,.012,D-1,x,.012,0,jointMat);
  for(let z=-23;z<=23;z+=11.5)box(W-1,.012,.035,0,.013,z,jointMat);
  // Simple industrial high-bay fixtures: dark housings with softly glowing diffusers.
  const fixtureMetal=material(0x303a39,.48,.38);
  const diffuser=new THREE.MeshStandardMaterial({color:0xffedcf,emissive:0xffd9a0,emissiveIntensity:1.15,roughness:.35});
  for(const x of [-34,-12,12,34]){
   for(const z of [-21,-7,7,21]){
    box(7,.22,.72,x,H-2.1,z,fixtureMetal);
    box(6.25,.045,.48,x,H-1.96,z,diffuser);
    if((x===-12||x===12)&&(z===-7||z===7))pointLight(x,H-2.5,z,47);
   }
  }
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
   return {kind:'ground',y:onPlatform?platform.height:0};
  }

  function walkableFloor(x,z,support,radius,height){
   const floor=floorAt(x,z,support,radius);
   if(!floor)return null;
   const floorY=floor.y;
   const blocked=solids.some(bounds=>x+radius>bounds.min.x&&x-radius<bounds.max.x&&
    z+radius>bounds.min.z&&z-radius<bounds.max.z&&floorY+.09<bounds.max.y&&
    floorY+height>bounds.min.y);
   return blocked?null:floor;
  }

  const cameraMeshes=scene.children.filter(object=>object.isMesh&&
   object.geometry.type!=='PlaneGeometry');
  // Batch opaque architecture while retaining its individual meshes for obstruction checks.
  const boxBatches=new Map();
  for(const mesh of cameraMeshes){
   if(mesh.geometry!==boxGeometry||mesh.material.transparent)continue;
   if(!boxBatches.has(mesh.material))boxBatches.set(mesh.material,[]);
   boxBatches.get(mesh.material).push(mesh);
  }
  for(const [material,meshes] of boxBatches){
   if(meshes.length<2)continue;
   const batch=new THREE.InstancedMesh(boxGeometry,material,meshes.length);
   meshes.forEach((mesh,index)=>{batch.setMatrixAt(index,mesh.matrixWorld);mesh.visible=false;});
   scene.add(batch);
  }

  return {scene,cameraObstacles:cameraMeshes,walkableFloor,deckY};
}
