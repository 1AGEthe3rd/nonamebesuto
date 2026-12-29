// Engine-independent virtual sparring state.
import {Boxing} from './suite-2021-boxing.mjs';
const combos=[['jab','cross'],['jab','jab','hook'],['cross','hook','uppercut'],['jab','uppercut','hook']];
export class ShadowMode {
 constructor(){this.boxing=new Boxing();this.stop();}
 start(position,yaw=0,canOccupy=()=>true){
  this.stop();
  if(![position.x,position.y,position.z,yaw].every(Number.isFinite))return false;
  for(const offset of [0,.35,-.35,.7,-.7,1.05,-1.05,1.57,-1.57,3.14])for(const distance of [8,6.5,5.2]){
   const a=yaw+offset,p={x:position.x+Math.sin(a)*distance,y:position.y,z:position.z+Math.cos(a)*distance};
   if(canOccupy(p)){this.position=p;this.active=true;return true;}
  }
  return false;
 }
 stop(){this.active=false;this.position=null;this.elapsed=0;this.cooldown=1.6;this.guard=false;this.slip=0;this.hits=0;this.combo=[];this.boxing.reset();}
 update(dt,player,{strike=null,canOccupy=()=>false}={}){
  if(!this.active||!this.position)return null;
  dt=Number.isFinite(dt)?Math.max(0,Math.min(.1,dt)):0;
  if(![player.x,player.y,player.z].every(Number.isFinite))return null;
  this.elapsed+=dt;this.cooldown-=dt;
  const p=this.position,dx=player.x-p.x,dz=player.z-p.z,d=Math.hypot(dx,dz);
  this.guard=!!strike&&!this.boxing.strike&&Math.sin(this.elapsed*5)>.05;
  this.slip=strike&&!this.boxing.strike&&!this.guard?(Math.sin(this.elapsed*4)>0?1:-1):0;
  let speed=0;
  if(this.elapsed>1.25&&d>.001&&!this.boxing.strike){
   const step=Math.max(-dt*2.4,Math.min(dt*3.1,(d-2.05)*2));
   const lateral=dt*(this.slip*2.1+Math.sin(this.elapsed*1.8)*1.1);
   for(const side of [1,-1,0]){
    const next={x:p.x+dx/d*step-dz/d*lateral*side,y:p.y,z:p.z+dz/d*step+dx/d*lateral*side};
    if(canOccupy(next)&&Math.hypot(next.x-player.x,next.z-player.z)>1.35){this.position=next;speed=dt>0?Math.hypot(next.x-p.x,next.z-p.z)/dt:0;break;}
   }
  }
  if(d<2.65&&Math.abs(player.y-p.y)<.5&&this.cooldown<=0&&!this.guard&&!this.slip&&!this.boxing.strike){
   if(!this.combo.length)this.combo=[...combos[Math.floor(Math.random()*combos.length)]];
   this.boxing.punch(this.combo.shift());
   this.cooldown=this.combo.length?.24:.45+Math.random()*.55;
  }
  this.boxing.advance(dt);
  const q=this.position,yaw=Math.atan2(player.x-q.x,player.z-q.z);
  return {position:{...q},yaw,speed,guard:this.guard,slip:this.slip,strike:this.boxing.strike?{...this.boxing.strike}:null};
 }
}
