// Engine-independent virtual sparring state. Rendering and controls are separate.
import {Boxing,PUNCHES} from './suite-2021-boxing.mjs';
export class ShadowMode {
 constructor(){this.boxing=new Boxing();this.stop();}
 start(position,yaw=0,canOccupy=()=>true){
  this.stop();
  if(![position.x,position.y,position.z,yaw].every(Number.isFinite))return false;
  for(const offset of [0,Math.PI/2,-Math.PI/2,Math.PI]){
   const a=yaw+offset,p={x:position.x-Math.sin(a)*2,y:position.y,z:position.z-Math.cos(a)*2};
   if(canOccupy(p)){this.position=p;this.active=true;return true;}
  }
  return false;
 }
 stop(){this.active=false;this.position=null;this.elapsed=0;this.cooldown=.65;this.guard=false;this.hits=0;this.boxing.reset();}
 update(dt,player,{strike=null,canOccupy=()=>false}={}){
  if(!this.active||!this.position)return null;
  dt=Number.isFinite(dt)?Math.max(0,Math.min(.1,dt)):0;
  if(![player.x,player.y,player.z].every(Number.isFinite))return null;
  this.elapsed+=dt;this.cooldown-=dt;
  const p=this.position,dx=player.x-p.x,dz=player.z-p.z,d=Math.hypot(dx,dz);
  const yaw=Math.atan2(-dx,-dz);
  this.guard=!!strike&&!this.boxing.strike;
  let speed=0;
  if(d>.001&&!this.boxing.strike){
   const step=Math.max(-dt*.8,Math.min(dt*1.6,d-1.65));
   const next={x:p.x+dx/d*step,y:p.y,z:p.z+dz/d*step};
   if(canOccupy(next)){this.position=next;speed=dt>0?Math.abs(step)/dt:0;}
  }
  if(d<2.1&&Math.abs(player.y-p.y)<.5&&this.cooldown<=0&&!this.guard&&!this.boxing.strike){
   const names=Object.keys(PUNCHES);
   this.boxing.punch(names[Math.floor(this.elapsed*3)%names.length]);
   this.cooldown=1.15;
  }
  this.boxing.advance(dt);
  return {position:{...this.position},yaw,speed,guard:this.guard,strike:this.boxing.strike?{...this.boxing.strike}:null};
 }
}
