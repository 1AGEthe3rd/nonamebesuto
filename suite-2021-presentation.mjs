// Opt-in finishes on the NNB instance. The property owns all structural geometry.
export function studioFinishes(scene,m){
 const palette={
  concrete:0x566475,wall:0x202937,wood:0x232c3b,oak:0x637488,paintedTimber:0x151d29,
  osb:0x303d50,steel:0x222936,carpet:0x485469,blue:0x182335,blueGray:0x172131,
  white:0x8996ab,galvanized:0x576178
 };
 for(const [name,color] of Object.entries(palette)){
  const surface=m[name];
  surface.map=null;
  surface.color.setHex(color);
  surface.roughness=name==='carpet'?.86:.46;
  surface.metalness=['wood','steel','galvanized','osb'].includes(name)?.35:.06;
 }
 for(const strip of [m.diffuser,m.glow]){
  strip.color.setHex(0xe4efff);
  strip.emissive.setHex(0xc3dcff);
  strip.emissiveIntensity=2;
 }
 scene.traverse(light=>{
  if(light.isHemisphereLight){
   light.color.setHex(0xe5efff);light.groundColor.setHex(0x7f92b3);light.intensity=1.1;
  }else if(light.isDirectionalLight)light.color.setHex(0xf5f9ff);
  else if(light.isPointLight)light.color.setHex(light.position.x===5?0x467aff:0xc8dfff);
 });
}

function paint(T,w,h,draw){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 draw(canvas.getContext('2d'),w,h);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return map;
}

// Diffused light boxes with a narrow bright reveal and brushed vertical fins.
function wallMap(T,brand){
 return paint(T,1024,1024,(c,w,h)=>{
  c.fillStyle='#0c121e';c.fillRect(0,0,w,h);
  const ramp=c.createLinearGradient(0,0,0,h);
  for(const [at,color] of [[0,'#101726'],[.084,'#ecfbff'],[.12,'#b5d4eb'],[.27,'#455975'],[.52,'#152136'],[.78,'#263858'],[.91,'#7ba6ed'],[.954,'#defaff'],[1,'#081127']])ramp.addColorStop(at,color);
  c.fillStyle=ramp;c.fillRect(30,85,964,890);
  for(let i=0;i<8;i++){
   const x=30+i*120.5;
   c.fillStyle='#00061266';c.fillRect(x,85,3,890);
   c.fillStyle='#ffffff22';c.fillRect(x+3,85,1,890);
  }
  c.shadowBlur=30;c.shadowColor='#80bfff';c.fillStyle='#f3fcff';
  for(const x of [22,994])c.fillRect(x,84,8,891);
  for(const y of [84,968])c.fillRect(22,y,980,7);
  if(brand){
   c.textAlign='center';c.font='italic 900 202px sans-serif';c.fillText('NNB',500,559);
   c.font='bold 26px sans-serif';c.fillText('N O   N A M E    /    B E S U T O',512,623);
  }
 });
}

function matMap(T){
 return paint(T,2048,1024,(c,w,h)=>{
  c.fillStyle='#677587';c.fillRect(0,0,w,h);
  function pool(x,y,rx,ry,color){
   c.save();c.translate(x,y);c.scale(rx,ry);
   const g=c.createRadialGradient(0,0,0,0,0,1);
   g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  for(let x=0;x<=w;x+=w/6)pool(x,0,60,460,'#deedffbb');
  for(const [x,z] of [[0,4],[12,-12],[27,-12]]){
   const u=w*(.5+x/99.5),v=h*(28.5+z)/47.5;
   pool(u,v,157,165,'#527fffdf');pool(u,v,38,36,'#020512dd');
  }
  pool(390,435,630,550,'#03091899');
  c.fillStyle='#14233888';
  for(let i=1;i<20;i++)c.fillRect(w*i/20,0,2,h);
  for(let i=1;i<10;i++)c.fillRect(0,h*i/10,w,2);
  c.strokeStyle='#d7e6f1';c.lineWidth=3;c.strokeRect(39,38,w-78,h-76);
 });
}

export function addTrainingPresentation(T,scene,bag){
 const basic=(color,map=null)=>new T.MeshBasicMaterial({color,map,toneMapped:false});
 const white=basic(0xe4f5ff),blue=basic(0x488aff);
 const mesh=(geo,mat,x,y,z,parent=scene)=>{
  const obj=new T.Mesh(geo,mat);obj.position.set(x,y,z);parent.add(obj);return obj;
 };
 const rim=new T.DirectionalLight(0x9bbaff,1.15);rim.position.set(8,9,-12);scene.add(rim);
 const key=new T.PointLight(0x508cff,165,22,2);key.position.set(0,9,4);scene.add(key);
 const black=new T.MeshStandardMaterial({color:0x0a101b,roughness:.35,metalness:.55});
 const mat=mesh(new T.PlaneGeometry(99.5,47.5),new T.MeshStandardMaterial({map:matMap(T),roughness:.49}),0,.009,-4.75);
 mat.rotation.x=-Math.PI/2;

 const plain=basic(0xffffff,wallMap(T,false)),brand=basic(0xffffff,wallMap(T,true));
 const panel=new T.PlaneGeometry(16.52,18.96);
 for(let i=0;i<6;i++)mesh(panel,i===3?brand:plain,(i-2.5)*16.55,9.5,-28.47);
 for(const side of [-1,1])for(let i=-1;i<=1;i++){
  const wall=mesh(panel,i===0?brand:plain,side*49.72,9.5,i*18.95);
  wall.rotation.y=-side*Math.PI/2;wall.scale.x=18.9/16.52;
 }

 // Batch the linear lighting into two draws. No new camera or player barriers.
 const rows=new Map([[white,[]],[blue,[]]]);
 function strip(m,x,y,z,w,h,d,tilt=0){
  const o=new T.Object3D();o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.x=tilt;o.updateMatrix();rows.get(m).push(o.matrix);
 }
 for(const x of [-46,-34,-22,-10,2,14,26,38,48])strip(white,x,18.18,0,.115,.09,56);
 for(const z of [-24,-12,0,12,24])strip(white,0,18.18,z,99,.09,.115);
 for(const y of [9.18,12.98]){
  strip(y<10?blue:white,-26,y,7.72,46,.105,.07);
  strip(y<10?blue:white,-2.78,y,-9.5,.07,.105,34);
 }
 for(const x of [-44,-28,-13])strip(white,x,4.5,7.24,.093,8.8,.05);
 for(const x of [-10.18,-5.82])strip(white,x,8.64,-9.5,.15,.08,18,Math.atan2(9.95,15));
 for(let i=0;i<15;i++)strip(blue,-8,(i+1)*9.95/15-.065,-2-i+.016,3.91,.07,.04);
 for(const z of [-20,-9,4])strip(white,-26,8.85,z,45,.055,.1);
 strip(white,0,11.15,28.32,99,.08,.1);
 // Lobby jambs, counter reveals and the lower edge of the mezzanine rail.
 for(const z of [11.88,17.63])strip(white,16.81,3.63,z,.065,7.2,.085);
 strip(white,16.81,7.24,14.75,.065,.085,5.83);
 for(const z of [11.37,11.83])for(const y of [.38,8.94])strip(blue,28,y,z,21.9,.073,.055);
 for(const x of [17.3,38.7])strip(white,x,4.65,11.38,.11,8.5,.06);
 for(const z of [16.84,19.16])strip(white,31,3.04,z,12.8,.065,.055);
 for(const z of [13,24.5])strip(white,28,9.07,z,20,.06,.115);
 for(const x of [-48.77,-3.22])strip(blue,x,10.12,-9.5,.05,.09,33.8);
 for(const z of [-26.24,7.24])strip(blue,-26,10.12,z,45.6,.09,.05);
 for(const [material,list] of rows){
  const batch=new T.InstancedMesh(new T.BoxGeometry(),material,list.length);
  list.forEach((m,i)=>batch.setMatrixAt(i,m));scene.add(batch);
 }

 // Static soft spill around each suspended ring without a bloom render pass.
 const spill=paint(T,512,512,c=>{
  const g=c.createRadialGradient(256,256,0,256,256,256);
  for(const [at,alpha] of [[0,0],[.5,.06],[.63,.35],[.666,1],[.705,.35],[.85,.06],[1,0]])g.addColorStop(at,'rgba(20,85,255,'+alpha+')');
  c.fillStyle=g;c.fillRect(0,0,512,512);
 });
 const aura=new T.MeshBasicMaterial({map:spill,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false});
 const tube=new T.TorusGeometry(1,.027,8,80),housing=new T.TorusGeometry(1,.049,8,80);
 const glow=new T.PlaneGeometry(3,3);
 for(const [x,z,y,r] of [[0,4,9.65,2.95],[12,-12,9,2.55],[27,-12,9,2.55]]){
  for(const [g,m,lift] of [[housing,black,.12],[tube,blue,0],[tube,white,-.04],[glow,aura,-.085]]){
   const arc=mesh(g,m,x,y+lift,z);arc.rotation.x=Math.PI/2;arc.scale.setScalar(m===white?r*.973:r);
  }
  for(const dx of [-r,r])mesh(new T.CylinderGeometry(.022,.022,18.9-y,6),black,x+dx,(18.9+y)/2,z);
 }
 // Keep the hanging bag legible against the graphite mezzanine.
 const wrap=paint(T,512,128,(c,w,h)=>{
  c.fillStyle='#e3edff';c.font='italic 900 87px sans-serif';c.textAlign='center';
  c.fillText('NNB',w/2,93);
 });
 const print=basic(0xffffff,wrap);print.transparent=true;
 mesh(new T.CylinderGeometry(1.1,1.1,.69,48,1,true,-1.25,2.5),print,0,-1.41,0,bag);
 const logo=new T.TextureLoader().load(new URL('./favicon-brand.svg',import.meta.url).href);
 logo.colorSpace=T.SRGBColorSpace;
 const ink=basic(0xffffff,logo);ink.transparent=true;
 mesh(new T.PlaneGeometry(.91,.91),ink,0,.55,1.109,bag);
 for(const y of [-2.08,2.06])mesh(new T.CylinderGeometry(1.105,1.105,.062,32),blue,0,y,0,bag);
}

// Preserve authored maps and skinned geometry while tuning material highlights.
export function dressFighter(root){
 root.traverse(node=>{
  if(!node.isMesh)return;
  for(const m of [node.material].flat()){
   if(!m?.isMeshStandardMaterial)continue;
   if(/leather/i.test(m.name))m.roughness=.36;
   if(/rubber|nubuck/i.test(m.name))m.roughness=.62;
   if(/twill|woven|jersey/i.test(m.name))m.roughness=.84;
   if(/hardware/i.test(m.name)){m.metalness=.55;m.roughness=.32}
  }
 });
}
