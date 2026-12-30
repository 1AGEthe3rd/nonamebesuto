const key='nnb.lab.2';
export const skills=['power','speed','footwork','stamina','defense','accuracy','coordination','reflexes','strength','balance','experience'];
const rewards={
 Heavy:['power','strength'],Speed:['speed','coordination'],Elastic:['accuracy','reflexes'],
 Shadow:['footwork','coordination'],Spar:['defense','reflexes'],Weave:['balance','defense'],
 Rope:['footwork','stamina'],Precision:['accuracy','power'],Reaction:['reflexes','speed'],
 Squat:['strength','balance'],Run:['stamina','footwork']
};
export class Log {
 constructor(storage){
  this.storage=storage;
  this.data={days:{},skills:{},stations:{},techniques:{},energy:100,thrown:0,hits:0,seconds:0,sessions:0};
  try{const saved=JSON.parse(storage?.getItem(key)||'null');if(saved?.skills&&saved.days&&saved.stations&&saved.techniques)Object.assign(this.data,saved)}catch{}
  this.elapsed=0;
 }
 save(){try{this.storage?.setItem(key,JSON.stringify(this.data))}catch{this.unsaved=true}}
 level(skill){return Math.min(1,Math.sqrt((this.data.skills[skill]||0)/400))}
 get pace(){return 1+.08*this.level('speed')+.04*this.level('coordination')-.07*Math.max(0,1-this.data.energy/35)}
 get force(){return 1+.1*this.level('power')+.06*this.level('strength')}
 get stride(){return 1+.09*this.level('footwork')}
 day(){const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
 tick(dt,active,rest=false){
  const d=this.data;
  if(active){
   const day=this.day();
   d.days[day]=(d.days[day]||0)+dt;d.seconds+=dt;
   d.energy=Math.max(0,d.energy-dt*(.56-.2*this.level('stamina')));
  }else d.energy=Math.min(100,d.energy+dt*(rest?6:.12));
  if((this.elapsed+=dt)>=5){this.save();this.elapsed=0}
 }
 attempt(name){const d=this.data;d.thrown++;d.techniques[name]=(d.techniques[name]||0)+1}
 credit(id,{hit=false,ms=0,force=0}={}){
  if(!rewards[id])return;
  const d=this.data,s=d.stations[id]??={reps:0,best:0,peak:0};
  s.reps++;if(hit)d.hits++;
  if(ms>0)s.best=Math.min(ms,s.best||Infinity);
  s.peak=Math.max(force,s.peak);
  for(const k of [...rewards[id],'experience'])d.skills[k]=(d.skills[k]||0)+1;
  this.save();
 }
 summary(){
  const d=this.data,time=s=>Math.floor(s/60)+'m '+Math.floor(s%60)+'s';
  return ['BESUTO   /   PERFORMANCE', 'Today   '+time(d.days[this.day()]||0)+'    Total   '+time(d.seconds),
   'Energy   '+Math.round(d.energy)+'%    Sessions   '+d.sessions,
   'Target hits   '+d.hits+' / '+d.thrown+'    '+(d.thrown?Math.round(100*d.hits/d.thrown)+'%':'—'),
   'Treadmill   '+Math.floor(d.feet||0)+' ft   '+time(d.running||0),
   'Rope misses   '+(d.ropeMisses||0),
   'Daily goal   '+Math.min(30,Math.floor(d.days[this.day()]||0))+' / 30 active seconds',
   'Defended   '+(d.blocks||0),...(d.fights||[]).slice(-3).map(f=>f.day+'   Spar   '+f.landed+' – '+f.received),
   ...skills.map(k=>k+'   '+(d.skills[k]||0)+' xp'),
   ...Object.entries(d.stations).map(([k,v])=>k+'   '+v.reps+(v.best?'   '+v.best+' ms':'')+(v.peak?'   '+v.peak.toFixed(1)+' peak':'')),
   ...Object.entries(d.techniques).map(([k,v])=>k+'   '+v),
   ...Object.entries(d.days).slice(-7).map(([day,s])=>day+'   '+time(s)),this.unsaved?'Storage unavailable':''].join('\n')
 }
}
export const placements=[
 ['Speed',12,-12],['Elastic',27,-12],['Rope',14,9],['Weave',31,8],
 ['Reaction',-31,-23],['Precision',-22,-23],['Squat',-18,-12],['Recover',-40,1],['Run',-29,0],['Records',-20,0]
];
export function createLab(T,scene,deckY){
 const obstacles=[];
 const dark=new T.MeshStandardMaterial({color:0x19201f,roughness:.53}),steel=new T.MeshStandardMaterial({color:0x566361,metalness:.55}),
 mint=new T.MeshBasicMaterial({color:0x87ffb2});
 function block(parent,w,h,d,x,y,z,m=dark,solid=false){
  const node=new T.Mesh(new T.BoxGeometry(w,h,d),m);node.position.set(x,y,z);parent.add(node);
  if(solid)obstacles.push(node);return node;
 }
 const items=placements.map(([id,x,z])=>{
  const deck=x<0,y=deck?deckY:0,root=new T.Group();root.position.set(x,y,z);scene.add(root);
  const s={id,x,y,z,root,topY:id==="Weave"?5.35:6.3,level:deck?'deck':'ground',solid:1.25,offset:0,v:0};
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
  const ctx=canvas.getContext('2d'),tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
  const panel=new T.Mesh(new T.PlaneGeometry(4,1),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));
  panel.position.set(0,6.85,0);root.add(panel);panel.visible=id==="Records";
  s.label=text=>{if(text===s.text)return;s.text=text;ctx.fillStyle='#111918';ctx.fillRect(0,0,512,128);ctx.fillStyle='#a1ffcb';ctx.textAlign='center';ctx.font='bold 49px sans-serif';ctx.fillText(text,256,82,490);tex.needsUpdate=true};
  s.label(id.toUpperCase());
  if(['Speed','Elastic','Precision','Reaction'].includes(id)){
   const bag=id==='Speed'||id==='Elastic';
   if(bag){
    block(root,2.8,.16,2.6,0,6,0,steel,true);
    s.top=block(root,.07,1.5,.07,0,5.2,0);
    if(id==='Elastic')s.bottom=block(root,.06,4.5,.06,0,2.25,0);
   }else block(root,3.7,6,.45,0,3,-.64,dark,true);
   s.target=new T.Mesh(new T.SphereGeometry(.49,18,14),new T.MeshStandardMaterial({color:0x932914,emissive:0x361007}));
   s.target.scale.y=bag?1.32:1;s.target.position.y=4.48;root.add(s.target);
   s.center=new T.Vector3(x,y+4.48,z);
   if(bag)s.rebound=dt=>{
    const quick=id==='Speed';
    s.v-=dt*((quick?235:65)*s.offset+(quick?5:3)*s.v);
    s.offset+=dt*s.v;
    s.target.position.z=s.offset;s.center.z=z+s.offset;
    for(const line of [s.top,s.bottom]){
     if(!line)continue;
     const rise=line===s.top?1.52:4.48;
     line.position.z=s.offset/2;
     line.rotation.x=Math.atan2(line===s.top?-s.offset:s.offset,rise);
     line.scale.y=Math.hypot(rise,s.offset)/rise;
    }
   };
  }else if(id==='Weave'){
   for(const a of [-4,4])block(root,.22,5.3,.22,a,2.65,0,steel,true);
   block(root,8,.055,.055,0,4.95,0,mint);s.solid=0;
  }else if(id==='Recover'){
   block(root,4,1.4,1.6,0,.7,0,dark,true);block(root,4,.12,1.6,0,1.46,0,steel);
   block(root,.25,.85,.25,1.6,1.94,0,mint);
  }else if(id==='Records'){
   block(root,4.2,6.1,.5,0,3.05,0,dark,true);panel.position.set(0,4.6,.27);
  }else{
   s.solid=0;block(root,4,.02,6,0,.01,2, dark);
   for(const a of [-1.9,1.9])block(root,.045,.03,6,a,.02,2,mint);
   if(id==='Run'){
    block(root,3,.5,.4,0,3.8,0,steel,true);s.solid=.9;
    for(const a of [-1.4,1.4])block(root,.12,3.8,.12,a,1.9,0);
    s.belt=block(root,3,.02,.08,0,.027,1,steel);
   }
   if(id==='Rope'){
    const pts=Array.from({length:33},(_,i)=>new T.Vector3(-1.75*Math.cos(i*Math.PI/32),-3.35*Math.sin(i*Math.PI/32),0));
    s.rope=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xabffba}));
    s.rope.position.set(0,3.35,2.5);root.add(s.rope);
   }
  }
  return s;
 });
 function near(p,level){return items.find(s=>level===s.level&&Math.abs(p.x-s.x)<2.3&&p.z-s.z>.5&&p.z-s.z<4.7)}
 function blocked(x,z,level){return items.some(s=>s.level===level&&(s.id==='Weave'?Math.hypot(Math.abs(x-s.x)-4,z-s.z)<.85:Math.hypot(x-s.x,z-s.z)<s.solid))}
 return {items,near,blocked,obstacles,screen:items.find(s=>s.id==='Records'),bags:items.filter(s=>s.rebound)};
}

// Sessions count only after a completed action. All timers use simulation seconds.
export class Session {
 constructor(log){this.log=log;this.clock=0;this.count=0;this.points=0;this.taken=0;this.message='';this.ready=false;this.next=1;this.distance=0}
 credit(id,stats){
  this.log.credit(id,stats);this.count++;this.message=id+'  ·  '+this.count;
 }
 finish(){
  if(this.count)this.log.data.sessions++;
  this.log.save()
 }
 tick(s,dt,{jump,crouch,forward,z}){
  const before=this.clock;this.clock+=dt;
  switch(s.id){
   case 'Squat':
    if(crouch>.82)this.ready=true;
    if(this.ready&&crouch<.15){this.credit(s.id);this.ready=false}
    break;
   case 'Run':{
    const speed=Math.max(0,-forward)*11;
    this.distance+=speed*dt;
    if(speed>0){
     this.log.data.feet=(this.log.data.feet||0)+speed*dt;
     this.log.data.running=(this.log.data.running||0)+dt;
    }s.belt.position.z=1+this.distance%3;
    this.message=this.distance.toFixed(1)+' ft   ·   '+speed.toFixed(1)+' ft/s';
    if(this.distance>=10*(this.count+1))this.credit(s.id);
    return speed;
   }
   case 'Rope':
    s.rope.rotation.x=(this.clock-.95)*Math.PI*2/.95;
    if(Math.floor(before/.95)<Math.floor(this.clock/.95)){
     if(jump>.21)this.credit(s.id);else{
      this.log.data.ropeMisses=(this.log.data.ropeMisses||0)+1;
      this.message='Miss · jump before the rope lands';
     }
    }
    break;
   case 'Weave':
    if(Math.abs(z-s.z)<.4&&crouch<.65)this.ready=false;
    if(z>s.z+.6)this.ready=true;
    if(z<s.z-.6&&this.ready){this.credit(s.id);this.ready=false}
    break;
   case 'Reaction':
    if(this.clock>=this.next){
     this.ready=!this.ready;
     this.start=this.clock;
     this.next=this.clock+(this.ready?1.15-.38*this.log.level('reflexes'):.55+Math.random());
     s.target.material.emissive.setHex(this.ready?0x48ff91:0x361007);
     this.message=this.ready?'Strike':'Wait for green';
    }
    break;
   case 'Precision':
    this.required=['jab','cross','hook','uppercut'][this.count%4];
    this.message='Next   '+this.required+'   ·   '+this.count;
    break;
  }
  return 0;
 }
 hit(s,strike){
  if(s.id==='Reaction'&&!this.ready||s.id==='Precision'&&strike.name!==this.required)return false;
  const ms=s.id==='Reaction'?Math.round((this.clock-this.start)*1000):0;
  this.credit(s.id,{hit:true,ms,force:strike.strength*this.log.force});
  if(s.id==='Reaction'){this.message=ms+' ms';this.next=this.clock}
  s.v=-strike.strength*(s.id==='Speed'?1.3:.76)*this.log.force;
  return true;
 }
}

// Demonstrations pass through the visual pose only. They never produce scored contacts.
export class Lesson {
 constructor(){this.index=0;this.time=0;this.done=false}
 tick(dt,punches,strike){
  const name=['jab','cross','hook','uppercut'][this.index];
  if(!name)return;
  this.time+=dt;
  if(strike&&strike.name===name&&strike.time>=strike.peak&&strike!==this.previous){
   this.previous=strike;this.index++;this.time=0;this.done=this.index===4;return;
  }
  const p=punches[name],time=(this.time%4-.45)*.54;
  this.message=(time<0||time<p.duration?'Watch  ·  ':'Your turn  ·  ')+name;
  return time>=0&&time<p.duration?{...p,time,name}:undefined;
 }
}
