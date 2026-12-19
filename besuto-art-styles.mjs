export const ART_STYLES=Object.freeze(['original','vivid','electric','ink','besuto','anime']);
export function readArtStyle(storage){try{const value=storage?.getItem('nnb.art.style.v3');return ART_STYLES.includes(value)?value:'anime';}catch{return 'anime';}}
export function saveArtStyle(storage,id){if(!ART_STYLES.includes(id))return false;try{if(!storage)return false;storage.setItem('nnb.art.style.v3',id);return true;}catch{return false;}}
const themes={anime:{sky:0xb8a58a,ground:0x454f32,sun:0xffc18a,ambient:0x9baf92,wall:0xc4ad83,floor:0x82775b,accent:0x29382c,exposure:1.05},vivid:{sky:0xffa982,ground:0x8473be,sun:0xffd39b,ambient:0xffd6ae,wall:0xffc998,floor:0x9c9bc8,accent:0x347e91,exposure:1.1},electric:{sky:0x24204b,ground:0x5933a0,sun:0x78caff,ambient:0xb29aff,wall:0x939acb,floor:0x575c99,accent:0x36e1ce,exposure:.9},ink:{sky:0xe5c7a3,ground:0x9985a0,sun:0xffe6bb,ambient:0xe9d4bd,wall:0xe6d2ae,floor:0xb6a38d,accent:0x49446d,exposure:1},besuto:{sky:0x292d26,ground:0x45402b,sun:0xffc487,ambient:0xffd7a6,wall:0xe0d6b8,floor:0xe3d2b7,accent:0x34412a,exposure:1.08}};
export function createArtStyles(THREE,scene,renderer,{preserveLighting=false}={}){
 const originals=new Map(),lights=[],edges=[];const sky=scene.background.clone(),fog=scene.fog?.color?.clone(),tone=renderer.toneMapping,exposure=renderer.toneMappingExposure;
 const gradient=new THREE.DataTexture(new Uint8Array([75,155,255]),3,1,THREE.RedFormat);gradient.minFilter=gradient.magFilter=THREE.NearestFilter;gradient.generateMipmaps=false;gradient.needsUpdate=true;
 scene.traverse(o=>{if(o.isLight)lights.push({o,color:o.color.clone(),ground:o.groundColor?.clone(),intensity:o.intensity});if(o.isMesh&&o.visible&&!Array.isArray(o.material)&&o.material.isMeshStandardMaterial&&!o.material.transparent)originals.set(o,o.material);});
 const animeGradient=new THREE.DataTexture(new Uint8Array([25,95,210,255]),4,1,THREE.RedFormat);animeGradient.minFilter=animeGradient.magFilter=THREE.NearestFilter;animeGradient.generateMipmaps=false;animeGradient.needsUpdate=true;
 const cache=new Map();const patternCache=new Map();
 function illustratedMap(old,id){if(!old.map?.image||!['ink','besuto'].includes(id))return old.map;const key=old.map;if(patternCache.has(key))return patternCache.get(key);const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');ctx.drawImage(key.image,0,0,256,256);ctx.strokeStyle='rgba(55,36,65,.14)';ctx.lineWidth=1;for(let y=0;y<256;y+=16){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(256,y);ctx.stroke();}for(let y=0;y<256;y+=32)for(let x=0;x<256;x+=32){ctx.beginPath();ctx.arc(x+16,y+16,12,Math.PI,2*Math.PI);ctx.stroke();}const t=key.clone();t.source=new THREE.Source(c);t.needsUpdate=true;patternCache.set(key,t);return t;}
const animeMaps=new Map(),architectureInk=[];
 function animeMap(old){
  const key=old.map;if(!key?.image)return key;
  if(animeMaps.has(key))return animeMaps.get(key);
  const image=key.image,w=image.width,h=image.height;if(!w||!h||image.data)return key;
  const c=document.createElement('canvas');c.width=Math.min(w,512);c.height=Math.min(h,512);const ctx=c.getContext('2d');
  try{ctx.drawImage(image,0,0,c.width,c.height);}catch{return key;}
  // Fine, deterministic paper grain; retain the original surface and UV mapping.
  let seed=371;for(let i=0;i<Math.min(4500,c.width*c.height/8);i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=seed%c.width;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const y=seed%c.height;ctx.fillStyle=i%2?'rgba(32,37,49,.055)':'rgba(255,249,225,.07)';ctx.fillRect(x,y,1,1);}
  const tex=key.clone();tex.source=new THREE.Source(c);tex.needsUpdate=true;animeMaps.set(key,tex);return tex;
 }
 function showArchitectureInk(){
  if(!architectureInk.length){
   const material=new THREE.LineBasicMaterial({color:0x24271e,transparent:true,opacity:.85,depthWrite:false});
   const geos=new Map();let count=0;
   for(const [o] of originals){
    if(!o.visible||o.geometry?.type!=='BoxGeometry')continue;
    if(!geos.has(o.geometry))geos.set(o.geometry,new THREE.EdgesGeometry(o.geometry,35));
    const geometry=geos.get(o.geometry);
    if(o.isInstancedMesh){
     // Batch the same selected architectural edges in parent-local coordinates.
     const matrix=new THREE.Matrix4(),v=new THREE.Vector3(),source=geometry.attributes.position,positions=[];
     for(let i=0;i<o.count&&count<480;i++){
      o.getMatrixAt(i,matrix);for(let j=0;j<source.count;j++){v.fromBufferAttribute(source,j).applyMatrix4(matrix);positions.push(v.x,v.y,v.z);}count++;
     }
     if(positions.length){const batch=new THREE.BufferGeometry();batch.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));batch.computeBoundingSphere();const e=new THREE.LineSegments(batch,material);o.add(e);architectureInk.push(e);}
    }
    else if(count<240){const e=new THREE.LineSegments(geometry,material);o.add(e);architectureInk.push(e);count++;}
    if(count>=480)break;
   }
  }
  for(const e of architectureInk)e.visible=true;
 }
 let current='original';
 function apply(id){if(!ART_STYLES.includes(id))return false;for(const [o,mat] of originals)o.material=mat;for(const e of edges)e.visible=false;for(const e of architectureInk)e.visible=false;for(const l of preserveLighting?[]:lights){l.o.color.copy(l.color);if(l.ground)l.o.groundColor.copy(l.ground);l.o.intensity=l.intensity;}scene.background.copy(sky);if(fog)scene.fog.color.copy(fog);renderer.toneMapping=tone;renderer.toneMappingExposure=exposure;current=id;if(id==='original')return true;
 const t=themes[id];scene.background.setHex(t.sky);if(fog)scene.fog.color.setHex(t.sky);renderer.toneMapping=THREE.LinearToneMapping;renderer.toneMappingExposure=t.exposure;
 for(const l of preserveLighting?[]:lights){if(id!=='besuto'||!l.o.isPointLight)l.o.color.setHex(l.o.isDirectionalLight?t.sun:t.ambient);if(l.ground)l.o.groundColor.setHex(t.ground);l.o.intensity=l.intensity*(l.o.isPointLight?.7:.8);}
 if(!cache.has(id))cache.set(id,new Map());const mats=cache.get(id);
 for(const [o,old] of originals){if(!mats.has(old)){if(id==='besuto'){mats.set(old,old);o.material=old;continue;}const color=old.color.clone();if(old.map){if(id==='anime'){color.lerp(new THREE.Color(old.roughness>.9?t.wall:t.floor),.65);}else color.multiply(new THREE.Color(old.roughness>.9?t.wall:t.floor));}else if(color.r+color.g+color.b<.45){color.lerp(new THREE.Color(t.accent),.32);}const mat=new THREE.MeshToonMaterial({color,map:id==='anime'?animeMap(old):illustratedMap(old,id),gradientMap:id==='anime'?animeGradient:gradient,side:old.side,emissive:old.emissive,emissiveIntensity:old.emissiveIntensity});mats.set(old,mat);}o.material=mats.get(old);}
 if(id==='anime')showArchitectureInk();if(id==='ink'||id==='besuto'){if(!edges.length){const geometries=new Map(),ink=new THREE.LineBasicMaterial({color:0x35283f,transparent:true,opacity:.65});for(const [o] of originals){if(!o.visible||o.isInstancedMesh||o.geometry.type!=='BoxGeometry'||edges.length>=180)continue;if(!geometries.has(o.geometry))geometries.set(o.geometry,new THREE.EdgesGeometry(o.geometry));const e=new THREE.LineSegments(geometries.get(o.geometry),ink);o.add(e);edges.push(e);}}for(const e of edges)e.visible=true;}return true;}
 // Material-specific lighting bands retain garment identity without recoloring maps.
 const textileBands=new Map();
 function textileGradient(old){
  const rough=Number.isFinite(old.roughness)?old.roughness:.8;
  const kind=rough<.38?'gloss':rough<.72?'technical':'matte';
  if(!textileBands.has(kind)){
   const values={gloss:[35,100,205,255],technical:[45,120,225,255],matte:[65,140,235,255]}[kind];
   const t=new THREE.DataTexture(new Uint8Array(values),4,1,THREE.RedFormat);
   t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;textileBands.set(kind,t);
  }
  return textileBands.get(kind);
 }
 // Back-face silhouette shells follow the same skinning and morph weights as the source.
 const inkMaterial=new THREE.MeshBasicMaterial({color:0x171a14,side:THREE.BackSide});
 const outlines=new Map();
 function addOutline(mesh){
  if(outlines.has(mesh)||mesh.isInstancedMesh||!mesh.geometry?.attributes?.normal||!mesh.geometry?.attributes?.position)return;
  const mats=Array.isArray(mesh.material)?mesh.material:[mesh.material];
  if(mats.some(m=>!m?.isMeshStandardMaterial||m.transparent||m.alphaTest>0||m.alphaMap||/glove.*leather/i.test(m.name)))return;
  const geometry=mesh.geometry.clone(),pos=geometry.attributes.position,normal=geometry.attributes.normal;
  geometry.computeBoundingBox();const size=geometry.boundingBox.getSize(new THREE.Vector3());
  const width=Math.min(.012,Math.max(.0005,Math.max(size.x,size.y,size.z)*.007));
  // Weld coincident normal directions for the ink shell only, avoiding split seams.
  const sums=new Map(),keys=[];
  for(let i=0;i<pos.count;i++){
   const key=[pos.getX(i),pos.getY(i),pos.getZ(i)].map(v=>Math.round(v*100000)).join(':');keys.push(key);
   let n=sums.get(key);if(!n){n=new THREE.Vector3();sums.set(key,n);}
   n.x+=normal.getX(i);n.y+=normal.getY(i);n.z+=normal.getZ(i);
  }
  for(const n of sums.values())n.normalize();
  for(let i=0;i<pos.count;i++){const n=sums.get(keys[i]);pos.setXYZ(i,pos.getX(i)+n.x*width,pos.getY(i)+n.y*width,pos.getZ(i)+n.z*width);}
  pos.needsUpdate=true;geometry.computeBoundingSphere();
  const shell=mesh.isSkinnedMesh?new THREE.SkinnedMesh(geometry,inkMaterial):new THREE.Mesh(geometry,inkMaterial);
  if(mesh.isSkinnedMesh){shell.bindMode=mesh.bindMode;shell.bind(mesh.skeleton,mesh.bindMatrix);shell.bindMatrixInverse.copy(mesh.bindMatrixInverse);}
  if(mesh.morphTargetInfluences)shell.morphTargetInfluences=mesh.morphTargetInfluences;
  shell.name='NNB silhouette ink';shell.frustumCulled=false;shell.visible=current==='anime';mesh.add(shell);outlines.set(mesh,shell);
 }
 function syncOutlines(){for(const shell of outlines.values())shell.visible=current==='anime';}
 function removeOutline(mesh){const shell=outlines.get(mesh);if(shell){mesh.remove(shell);shell.geometry.dispose();outlines.delete(mesh);}}
 const fashionRoots=new Set(),fashionMeshes=new Map(),fashionCache=new Map();
 function fashionMaterial(old){if(!old?.isMeshStandardMaterial||old.transparent||/glove.*leather/i.test(old.name))return old;if(!fashionCache.has(old)){const m=new THREE.MeshToonMaterial({color:old.color,map:old.map,gradientMap:textileGradient(old),side:old.side,alphaTest:old.alphaTest,alphaMap:old.alphaMap,normalMap:old.normalMap,normalScale:old.normalScale,aoMap:old.aoMap,aoMapIntensity:old.aoMapIntensity,vertexColors:old.vertexColors,emissive:old.emissive,emissiveMap:old.emissiveMap,emissiveIntensity:old.emissiveIntensity});m.name=old.name;fashionCache.set(old,m);}const m=fashionCache.get(old);m.color.copy(old.color);return m;}
 function shadeFashion(){for(const [mesh,old] of fashionMeshes)mesh.material=current==='anime'?(Array.isArray(old)?old.map(fashionMaterial):fashionMaterial(old)):old;}
 function registerFashion(root){if(!root||fashionRoots.has(root))return;fashionRoots.add(root);root.traverse(mesh=>{if(mesh.isMesh&&mesh.material)fashionMeshes.set(mesh,mesh.material);});for(const mesh of fashionMeshes.keys())addOutline(mesh);shadeFashion();}
 let characterRoot=null;const characterMaterials=new Map(),sharedCharacterMaterials=new Map();
 function restoreCharacter(){for(const [mesh,entry] of characterMaterials){mesh.material=entry.original;removeOutline(mesh);}for(const mat of sharedCharacterMaterials.values())mat.dispose();sharedCharacterMaterials.clear();characterMaterials.clear();}
 function shadeCharacter(){for(const [mesh,entry] of characterMaterials){mesh.material=entry.original;if(current==='original')continue;const convert=old=>{if(!old?.isMeshStandardMaterial||old.transparent||/glove.*leather/i.test(old.name))return old;if(!entry.created.has(old)){const mat=new THREE.MeshToonMaterial({color:old.color,map:old.map,gradientMap:current==='anime'?textileGradient(old):gradient,side:old.side,alphaTest:old.alphaTest,alphaMap:old.alphaMap,vertexColors:old.vertexColors,emissiveMap:old.emissiveMap,emissive:old.emissive,emissiveIntensity:old.emissiveIntensity,normalMap:old.normalMap,normalScale:old.normalScale,aoMap:old.aoMap,aoMapIntensity:old.aoMapIntensity});mat.name=old.name;entry.created.set(old,mat);}const m=entry.created.get(old);m.gradientMap=current==='anime'?textileGradient(old):gradient;m.color.copy(old.color);return m;};mesh.material=Array.isArray(entry.original)?entry.original.map(convert):convert(entry.original);}}
 function setCharacter(root){if(root===characterRoot)return;restoreCharacter();characterRoot=root;root?.traverse(mesh=>{if(mesh.isMesh&&mesh.material)characterMaterials.set(mesh,{original:mesh.material,created:sharedCharacterMaterials});});for(const mesh of characterMaterials.keys())addOutline(mesh);shadeCharacter();}
 return {apply(id){if(id===current)return true;const ok=apply(id);if(ok){shadeCharacter();shadeFashion();syncOutlines();}return ok;},registerFashion,setCharacter,get current(){return current;}};
}
