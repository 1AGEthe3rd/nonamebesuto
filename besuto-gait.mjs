// Distance-driven walking cycle, in model meters. One cycle = two steps.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
export function walkCycle(speedMeters){
 const speed=clamp(speedMeters,0,1.7);
 return {length:.78+.26*smooth(speed/1.5),stance:.63,lift:.075+.045*smooth(speed/1.5)};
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
