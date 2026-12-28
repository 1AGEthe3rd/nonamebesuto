import {PUNCHES} from './suite-2021-boxing.mjs';

export const framing={delay:3,orbitSeconds:6.8,restore:1.05,portrait:7.7,wide:6.85,medium:4.6,close:3.15};
const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
const routines={
 form:[[.8,'jab',2.6],[2.3,'jab',1.9],[3.6,'cross',2],[5,'slip',.8],[6,'cross',1.5]],
 burst:[[.75,'jab'],[1.06,'cross'],[1.48,'hook'],[2,'roll',.85],[3,'uppercut'],[3.52,'hook'],[4,'cross'],[5,'step',1],[6.3,'jab'],[6.61,'cross']],
 defense:[[.6,'slip',.72],[1.5,'roll',1],[2.65,'step',1.3],[4.1,'roll',.9],[5.2,'hook',1.35],[6,'cross']],
 angles:[[.4,'step',1.25],[1.8,'jab'],[2.15,'jab'],[2.6,'step',1.25],[4,'slip',.7],[4.8,'uppercut'],[5.32,'cross'],[6.2,'step',1.25]]
};
const moods={compose:'relaxed',study:'thinking',loosen:'determined',gloves:'curious',fold:'serious',breathe:'calm',scratch:'playful',form:'focused',burst:'training',defense:'challenged',angles:'determined',recover:'exhausted',nod:'accomplished'};
export class Performance {
 constructor(settings={},random=Math.random){
  this.config={...framing,...settings};this.random=random;this.reset();
 }
 reset(){
  this.inactive=this.time=this.mix=this.offset=this.clock=this.close=0;
  this.base=this.angle=0;
  this.lens=this.config.medium;
  this.action=undefined;
  this.manual=false;
  this.pose='rest';this.queue=[];this.duration=0;this.last='';this.side=1;
 }
 next(room){
  if(!this.queue.length){
   const pick=list=>list[Math.floor(this.random()*list.length)];
   const drill=pick(Object.keys(routines).filter(k=>k!==this.last));
   this.last=drill;
   this.queue=this.pose==='rest'?['compose','study','gloves','form','nod']:
    [pick(['compose','fold','scratch','breathe']),pick(['study','loosen','gloves']),drill,
     drill==='burst'?'recover':pick(['nod','gloves','breathe'])];
   this.side*=-1;
  }
  this.pose=this.queue.shift();
  if(!room&&(routines[this.pose]||this.pose==='loosen'))this.pose='breathe';
  this.duration=routines[this.pose]?8.3+this.random():this.pose==='compose'?7.3:4.1+this.random()*1.8;
  this.time=0;
 }
 // Transfer only the azimuth to manual control. The lens and vertical
 // framing ease out independently, even when a drag lasts just one tick.
 takeCamera(yaw){
  const adjusted=yaw+this.offset;
  this.manual=true;
  this.offset=0;
  return adjusted;
 }
 tick(dt,{busy,room=true,yaw,heading}){
  const c=this.config;
  this.clock+=dt;
  this.inactive=busy?0:this.inactive+dt;
  if(busy){
   this.pose='rest';
   if(this.queue.length)this.queue.length=0;
   this.time=0;
  }
  if(!room&&routines[this.pose]){this.pose='breathe';this.time=0;}
  if(this.inactive>1.65){
   this.time+=dt;
   if(this.pose==='rest'||this.time>=this.duration)this.next(room);
  }
  if(this.inactive>c.delay){
   if(!this.mix){
    this.base=wrap(heading-yaw);
    this.manual=false;
   }
   this.mix=Math.min(1,this.mix+dt/c.orbitSeconds);
  }else this.mix=Math.max(0,this.mix-dt/c.restore);
  const t=this.time,drill=routines[this.pose],weight=ease(t/.72)*ease((this.duration-t)/.72);
  let strike=null,slip=0,step=0,duck=0;
  if(drill)for(const [start,name,span=1] of drill){
   const elapsed=t-start;
   if(elapsed<0)break;
   const p=PUNCHES[name];
   if(p&&elapsed<p.duration*span)strike={...p,time:elapsed/span};
   if(!p&&elapsed<span){
    const a=elapsed/span*Math.PI;
    if(name==='step')step=this.side*Math.sin(a)**2;
    else {slip=this.side*Math.sin(a)*(name==='roll'?Math.cos(a)*2:1);if(name==='roll')duck=Math.sin(a)**2;}
   }
  }
  const training=!!drill;
  const target=training?this.side*1.14:this.pose==='compose'?.27:.05;
  if(!busy)this.angle+=(target-this.angle)*(1-Math.exp(-dt*.85));
  if(this.inactive>c.delay){
   this.offset=ease(this.mix)*(this.base+this.angle+.14*Math.sin(this.clock*.34));
   this.returnFrom=Math.abs(this.offset)>Math.PI+.09?wrap(this.offset):this.offset;
   this.returnMix=this.mix;
  }else if(this.mix&&!this.manual){
   this.offset=this.returnFrom*ease(this.mix/this.returnMix);
  }else this.offset=0;
  const focus=['study','nod','scratch'].includes(this.pose);
  this.lens+=((this.pose==='study'?c.close:c.medium)-this.lens)*(1-Math.exp(-dt*1.5));
  this.close+=((focus?1:0)-this.close)*(1-Math.exp(-dt*1.6));
  this.action={pose:this.pose,mood:moods[this.pose]??'relaxed',weight,training,strike,slip,step,duck,time:t,clock:this.clock};
  return this.action;
 }
 frame(yaw,pitch,distance,height,shoulder,portrait){
  const c=this.config,w=ease(this.mix),full=portrait?c.portrait:c.wide;
  const medium=this.lens;
  const blend=(a,b)=>a+(b-a)*w;
  const zoom=this.close;
  return [yaw+this.offset,blend(pitch,-.045+.08*Math.cos(this.clock*.45)+.08*zoom),
   blend(distance,full+(medium-full)*zoom+.18*Math.sin(this.clock*.62)),
   blend(height,3.12+zoom*1.95),shoulder*(1-w)];
 }
}
