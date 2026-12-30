import {Boxing,gloveContact} from './suite-2021-boxing.mjs';

// Shared strike window and torso/head contact proxy in property feet.
export function contact(from,to,defender,strike,guard,lean,duck){
 if(!strike||strike.checked||Math.abs(strike.time-strike.peak)>.073)return null;
 const height=defender.y+4.35-.8*duck;
 const radius=.84-.32*Math.abs(lean);
 if(!gloveContact(from,to,{...defender,y:height},radius,1.01))return null;
 strike.checked=true;
 if(guard)return 'block';
 if(Math.abs(lean)>.6||duck>.71)return 'evade';
 return 'hit';
}

export class ShadowMode {
 constructor(random=Math.random){this.random=random;this.boxing=new Boxing();this.stop()}
 start(position,yaw=0,canOccupy=()=>true){
  this.stop();
  if(![position.x,position.y,position.z,yaw].every(Number.isFinite))return false;
  for(const offset of [0,.35,-.35,.7,-.7,1.05,-1.05,1.57,-1.57,3.14])for(const distance of [8,6.5,5.2]){
   const a=yaw+offset,p={x:position.x+Math.sin(a)*distance,y:position.y,z:position.z+Math.cos(a)*distance};
   if(canOccupy(p)){this.position=p;this.active=true;this.heading=a+Math.PI;return true}
  }
  return false;
 }
 stop(){
  Object.assign(this,{active:false,position:null,elapsed:0,cooldown:1.6,guard:false,slip:0,duck:0,
   defense:'',timeLeft:0,lastStrike:null,reads:0,pressure:0,side:1,decision:0,burst:0,counter:false,
   stagger:0,probe:0,retreat:0,previous:'',delay:0,heading:0});
  this.boxing.reset();
 }
 impact(){
  this.stagger=.23;this.cooldown=Math.max(.42,this.cooldown);this.retreat=.42;
  this.burst=0;this.counter=false;this.timeLeft=0;
 }
 update(dt,player,{strike=null,guard=false,duck=0,level=0,canOccupy=()=>false}={}){
  if(!this.active||!this.position||![player.x,player.y,player.z].every(Number.isFinite))return null;
  dt=Number.isFinite(dt)?Math.max(0,Math.min(.1,dt)):0;
  this.elapsed+=dt;
  const r=this.random,p=this.position,dx=player.x-p.x,dz=player.z-p.z,d=Math.hypot(dx,dz);
  for(const key of ['cooldown','decision','retreat','probe','timeLeft','stagger'])this[key]=Math.max(0,this[key]-dt);
  const live=this.elapsed>=1.25;
  this.pressure+=((guard?1:0)-this.pressure)*dt*2;
  if(live&&!this.decision){
   this.decision=.62+r()*.88;
   if(r()<.48)this.side*=-1;
   if(d<2.8&&r()<.25)this.retreat=.36;
  }
  // React once to visible windup with a delay. A committed punch cannot also block.
  if(strike&&strike!==this.lastStrike){
   this.reads=this.lastStrike?.name===strike.name?Math.min(3,this.reads+1):0;
   this.lastStrike=strike;this.delay=.095+r()*.095-.025*level;
  }
  if(this.delay>0&&(this.delay-=dt)<=0&&strike&&live&&d<3.7&&!this.boxing.strike&&!this.stagger&&!this.timeLeft){
   if(r()<.42+.12*level+.08*this.reads){
    this.defense=r()<.4?'block':strike.arc?'roll':strike.rise?'slip':r()<.45?'duck':'slip';
    this.timeLeft=.29;this.counter=r()<.55;this.cooldown=.3;
   }
  }
  const defense=this.timeLeft?this.defense:'',wave=Math.sin(Math.PI*this.timeLeft/.29);
  this.guard=defense==='block';
  this.slip=defense==='slip'?this.side*wave:defense==='roll'?this.side*Math.sin(2*Math.PI*this.timeLeft/.29):0;
  this.duck=defense==='duck'||defense==='roll'?wave:0;
  let speed=0;
  if(live&&d>.001&&!this.boxing.strike){
   const reach=this.retreat?3.65:this.counter?2.05:2.23;
   const step=Math.max(-dt*2.5,Math.min(dt*3.6,(d-reach)*3.4));
   const lateral=dt*(this.slip*1.4+this.side*(.56+this.pressure*.68));
   for(const side of [1,-1,0]){
    const next={x:p.x+dx/d*step-dz/d*lateral*side,y:p.y,z:p.z+dz/d*step+dx/d*lateral*side};
    if(canOccupy(next)&&Math.hypot(next.x-player.x,next.z-player.z)>1.78){
     this.position=next;speed=dt>0?Math.hypot(next.x-p.x,next.z-p.z)/dt:0;break;
    }
   }
  }
  if(live&&d<2.78&&Math.abs(player.y-p.y)<.5&&!this.retreat&&!this.cooldown&&!this.timeLeft&&!this.stagger&&!this.boxing.strike){
   if(!this.burst&&!this.counter&&r()<.14+this.pressure*.35){
    this.probe=.29;this.cooldown=.36;
   }else{
    const name=duck>.38?'uppercut':this.counter?'cross':d>2.47?'jab':
     this.pressure>.62?(r()<.5?'hook':'rearHook'):this.previous==='jab'?(r()<.7?'cross':'hook'):
     ['jab','cross','hook','uppercut','leadUpper'][Math.floor(r()*5)];
    this.boxing.punch(name);this.previous=name;this.counter=false;
    this.burst++;
    if(this.burst<3&&r()<.57+.16*level)this.cooldown=.24;
    else{this.burst=0;this.cooldown=.94+r()*.48-level*.16}
   }
  }
  this.boxing.advance(dt);
  const q=this.position,a=Math.atan2(player.x-q.x,player.z-q.z)-this.heading;
  this.heading+=Math.atan2(Math.sin(a),Math.cos(a))*(1-Math.exp(-dt*18));
  return {position:q,yaw:this.heading,speed,guard:this.guard,slip:this.slip+this.side*.56*Math.sin(Math.PI*this.stagger/.23),
   crouch:this.duck,travelX:q.x-p.x,travelZ:q.z-p.z,athletic:{feint:Math.sin(Math.PI*this.probe/.29)**2,roll:defense==='roll'?wave:0},strike:this.boxing.strike};
 }
}
