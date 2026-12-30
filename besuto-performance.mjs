export const framing={delay:3,orbitSeconds:6.8,restore:1.05,portrait:7.7,wide:6.85,medium:4.6,close:3.15};
const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
const moods={compose:'relaxed',study:'thinking',loosen:'determined',gloves:'curious',fold:'serious',breathe:'calm',scratch:'playful',recover:'exhausted',nod:'accomplished'};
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
  this.pose='rest';this.queue=[];this.duration=0;
 }
 next(room){
  if(!this.queue.length){
   const pick=list=>list[Math.floor(this.random()*list.length)];
   this.queue=this.pose==='rest'?['compose','study','gloves','nod']:
    [pick(['compose','fold','scratch','breathe']),pick(['study','loosen','gloves']),
     pick(['nod','gloves','breathe'])];
  }
  this.pose=this.queue.shift();
  if(!room&&(this.pose==='loosen'))this.pose='breathe';
  this.duration=this.pose==='compose'?7.3:4.1+this.random()*1.8;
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
  const t=this.time,weight=ease(t/.72)*ease((this.duration-t)/.72);
  const target=this.pose==='compose'?.27:.05;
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
  this.action={pose:this.pose,mood:moods[this.pose]??'relaxed',weight,training:false,strike:null,slip:0,step:0,duck:0,time:t,clock:this.clock};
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
