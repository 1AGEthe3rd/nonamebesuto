// Distance-driven walking cycle, in model meters. One cycle = two steps.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
export function walkCycle(speedMeters){
 const pace=smooth(speedMeters/1.55),run=smooth((speedMeters-1.55)/2.95);
 return {length:.58+.64*pace+1.04*run,stance:.58-.26*run,lift:.032+.033*pace+.115*run};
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
  return {forward:span*(.5-t),lift:0,roll:0,planted:true};
 }
 const t=(p-cycle.stance)/(1-cycle.stance);
 return {forward:span*(smooth(t)-.5),lift:cycle.lift*Math.sin(Math.PI*t)**2,roll:Math.sin(Math.PI*t)**2*(.35+.42*Math.cos(Math.PI*t)),planted:false};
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
 return {chestYaw:.065*counterSwing*pace, chestRoll:.026*Math.cos(angle)*pace,
  chestPitch:.025*effort+.012*Math.cos(angle*2)*pace,headYaw:-.05*counterSwing*pace,
  turnLean:clamp(turn,-2.5,2.5)*.018};
}
export function treadHeight(z,start,end,height,steps){
 const ratio=clamp((start-z)/(start-end),0,1);
 return height*Math.max(0,Math.ceil(ratio*steps-1e-9))/steps;
}

// Phase zero is same-side heel strike. Bias the arc forward as elbows bend.
export function armAngles(phase,speed,weight=1){
 const run=smooth((speed-1.55)/2.95);
 const swing=-Math.cos(phase*2*Math.PI-.12)*weight*smooth(speed/1.45);
 return {upper:-.12-.16*run+(.21+.12*run)*swing,
         fore:.23+.79*run+(.24+.11*run)*swing};
}

// Rotate the sole about its contact point. The offset is applied after ankle
// locking so the heel can rise while the ball of the foot stays on the floor.
export function walkingFoot(phase,cycle,weight){
 const step=footStep(phase,cycle);
 const p=((phase%1)+1)%1;
 const t=step.planted?p/cycle.stance:(p-cycle.stance)/(1-cycle.stance);
 const angle=step.planted
  ? -.12*(1-smooth(t/.19))+.24*smooth((t-.75)/.25)
  : .24+.10*smooth(t/.22)-.34*smooth((t-.22)/.49)-.12*smooth((t-.71)/.29);
 const pivot=angle>0?.208:-.090;
 const dz=pivot*(1-Math.cos(angle))+.148*Math.sin(angle);
 const dy=pivot*Math.sin(angle)-.148*(1-Math.cos(angle));
 step.roll+=(angle-step.roll)*weight;
 step.rock=dz*weight;
 step.height=dy*weight+step.lift*(1-.18*weight);
 if(!step.planted){
  // Match the supporting foot's rearward velocity at both ends of swing.
  step.forward-=cycle.length*(1-cycle.stance)*t*(1-t)*(1-2*t)*weight;
 }
 return step;
}
