// Durations in seconds. The property controller remains authoritative for X/Z.
export class Athletics {
 constructor(){this.reset()}
 reset(){
  this.flight=this.dash=this.cooldown=this.crouch=this.roll=this.fake=this.buffer=0;
  this.tap=this.lastX=this.lastY=0;
  this.pushed=this.defending=false;
  this.reaction='';this.feedback=this.hits=this.misses=0;
 }
 result(hit){
  this.hits=hit?this.hits+1:0;
  this.misses=hit?0:this.misses+1;
  if(this.hits>=3||this.misses>=2){
   this.reaction=hit?'accomplished':'frustrated';
   this.feedback=1.15;
   this.hits=this.misses=0;
  }
 }
 tick(dt,{ground,boxing,move,jump,crouch,dash,slip,guard,feint,strike}){
  const strength=Math.hypot(move.x,move.y);
  for(const key of ['cooldown','flight','dash','roll','fake','buffer','tap','feedback']){
   this[key]=Math.max(0,this[key]-dt);
  }
  // A second matching flick, after releasing the stick, is a quick step.
  if(strength<.25)this.pushed=false;
  if(!this.pushed&&strength>.8){
   dash||=this.tap>0&&move.x*this.lastX+move.y*this.lastY>.72;
   this.lastX=move.x;this.lastY=move.y;this.tap=.26;this.pushed=true;
  }
  if(!ground){this.flight=this.buffer=0;}
  if(jump&&ground&&!boxing)this.buffer=.14;
  if(this.buffer&&!this.flight&&!this.dash){
   this.flight=.68;this.buffer=0;
  }
  if(!this.cooldown&&!this.flight&&dash&&strength>.1&&ground){
   this.dash=.19;this.cooldown=.62;
  }
  if(boxing&&!strike&&!guard){
   if(feint)this.fake=.27;
   if(slip&&!this.defending&&move.y>.4)this.roll=.52;
  }else this.fake=this.roll=0;
  this.defending=slip;
  const progress=Math.max(0,Math.min(1,(.60-this.flight)/.50));
  const altitude=this.flight?1.62*progress*(1-progress):0;
  const compress=this.flight>.60||this.flight>0&&this.flight<.10;
  const tuck=compress?.55:boxing?(guard&&slip?.76:0):ground&&crouch?1:0;
  this.crouch+=(tuck-this.crouch)*(1-Math.exp(-dt*18));
  const roll=Math.PI*(1-this.roll/.52);
  const reaction=this.feedback&&!strike&&!guard&&!strength?Math.sin(Math.PI*this.feedback/1.15):0;
  return {
   jump:altitude,crouch:this.crouch,
   roll:Math.sin(roll)**2,slip:this.roll?Math.sin(roll*2):slip&&!guard?(move.x<0?-1:1):0,
   feint:Math.sin(Math.PI*this.fake/.27)**2,
   reaction,mood:this.reaction,
   boost:this.dash?1+(boxing?2.2:.68)*Math.sin(Math.PI*this.dash/.19):1-.54*this.crouch
  };
 }
}
