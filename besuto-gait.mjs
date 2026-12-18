// Distance-driven walking cycle, in model meters. One cycle = two steps.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
export function walkCycle(speedMeters){
 const speed=clamp(speedMeters,0,1.7);
 return {length:.94+.22*smooth(speed/1.5),stance:.64,lift:.045+.025*smooth(speed/1.5)};
}
export function advanceWalk(phase,distance,cycle){
 return (phase+Math.max(0,distance)/cycle.length)%1;
}
export function footStep(phase,cycle){
 const p=((phase%1)+1)%1;
 const span=cycle.length*cycle.stance;
 if(p<cycle.stance){
  const t=p/cycle.stance;
  // Constant backward foot speed relative to the body during ground contact.
  return {forward:span*(.5-t),lift:0,roll:.18*(1-smooth(t/.18))-.20*smooth((t-.78)/.22),planted:true};
 }
 const t=(p-cycle.stance)/(1-cycle.stance);
 return {forward:span*(smooth(t)-.5),lift:cycle.lift*Math.sin(Math.PI*t)**2,roll:-.20*(1-smooth(t))+.18*smooth(t),planted:false};
}

// Foot contacts are derived from the actual cycle, not a repeating audio timer.
export function contactSides(phase,next){
 const distance=(next-phase+1)%1;
 if(distance<1e-8||distance>.25)return [];
 return [0,.5].flatMap((contact,side)=>{
  const d=(contact-phase+1)%1;
  return d>0&&d<=distance+1e-9?[side]:[];
 });
}
export function upperBodyPose(phase,speed,turn=0){
 const angle=phase*2*Math.PI, swing=Math.sin(angle);
 const pace=smooth(speed/1.5);
 const effort=clamp(speed/1.7,0,1);
 const counterSwing=Math.sin(angle+.12);
 return {chestYaw:.085*counterSwing*pace, chestRoll:.014*Math.cos(angle)*pace,
  chestPitch:.018*effort+.009*Math.cos(angle*2)*pace,headYaw:-.065*counterSwing*pace,
  turnLean:clamp(turn,-2.5,2.5)*.018,armSwing:.19*pace};
}
export function treadHeight(z,start,end,height,steps){
 const ratio=clamp((start-z)/(start-end),0,1);
 return height*Math.max(0,Math.ceil(ratio*steps-1e-9))/steps;
}
