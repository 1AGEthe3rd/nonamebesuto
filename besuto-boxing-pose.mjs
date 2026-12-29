// Local meters, +Z toward the opponent. Contact is keyed to the gameplay peak.
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const idle={drive:0,load:0,side:0,turn:0,hip:0,push:0,shift:0,lift:0,roll:0,step:0,clearance:0};

// Time is piecewise normalized: 0 guard, 1 contact, 2 recovered.
// The pressure change starts before the shoulder and outlasts the glove.
export function punchMotion(strike){
 if(!strike||strike.time<=0||strike.time>=strike.duration)return idle;
 const {time,peak,duration,arc,rise}=strike;
 const side=strike.side?1:-1;
 const jab=!arc&&!rise&&strike.turn<.4;
 const t=time<=peak?time/peak:1+(time-peak)/(duration-peak);
 const envelope=(start,full,release,end)=>ease((t-start)/(full-start))*(1-ease((t-release)/(end-release)));
 const load=envelope(0,.39,.42,.91);
 const drive=envelope(jab?.08:rise?.39:arc?.28:.19,1,1,1.87);
 const push=envelope(.08,.85,1.08,2);
 const rotation=envelope(.14,.98,1.08,1.94);
 const torque=-side*strike.turn;
 const hip=torque*(.48*push-.105*load);
 const turn=torque*(rotation-(jab?.06:.22)*load);
 const shift=(arc?.061:jab?.021:.054)*push-.024*load;
 const lift=(rise?.032:.009)*push-(rise?.084:arc?.036:jab?.008:.022)*load;
 const roll=side*((arc?.115:.073)*rotation-.062*load);
 // Only the probing jab moves the lead shoe. Plant before contact.
 const step=jab?.065*envelope(0,.72,1.26,2):0;
 const clearance=jab?.024*(envelope(0,.33,.36,.72)+envelope(1.26,1.6,1.63,2)):0;
 return {drive,load,side,turn,hip,push,shift,lift,roll,step,clearance};
}

// Rotate around a fixed forefoot contact rather than spinning a flat sole.
// Offset the ankle by the inverse travel of the boot's ball (local metres).
export function punchFoot(motion,foot,lead,weight=1,stationary=1){
 const rear=foot!==lead, striking=motion.side===(foot?1:-1);
 const pivot=striking?motion.hip*(rear?1.18:.88)*weight:0;
 const pitch=(rear?.105*weight:0)+Math.abs(pivot)*(rear?.71:.49);
 // Same ankle height as walkingFoot, with the pivot just behind the toe.
 const toe=.175, height=.148;
 const reach=toe*Math.cos(pitch)-height*Math.sin(pitch);
 return {pivot,pitch,x:-reach*Math.sin(pivot),
  y:toe*Math.sin(pitch)+height*(Math.cos(pitch)-1)+(rear?0:motion.clearance*weight*stationary),
  z:toe-reach*Math.cos(pivot)+(rear?0:motion.step*weight*stationary)};
}

export function glovePose(i,lead,state,motion){
 const side=i?1:-1, {drive,load}=motion;
 const strike=state.strike;
 const hitting=strike?.side===i;
 const cover=state.guard?1:hitting?0:drive;
 let x=side*(.157-.052*cover),y=1.435+.092*cover,z=(i===lead?.295:.21)-.04*cover;
 let elbow=.29;
 if(!hitting){
  // Carry the covering glove with the tucked head and advancing shoulder.
  x-=motion.side*motion.shift*.68;
  y+=motion.lift;
  z+=.049*motion.push;
 }
 if(hitting){
  const reach=strike.arc?.56:strike.rise?.565:i===lead?.755:.79;
  // Limit extension on close bags, without stretching to chase a swinging bag.
  const depth=Math.min(reach,Math.max(.25,(state.bagDepth??1)-.04));
  x+=(side*(strike.arc?.10:.028)-x)*drive;
  z+=(depth-z)*drive;
  y+=((strike.rise?1.48:1.405)-y)*drive;
  if(strike.arc){x+=side*(.19*load+(strike.time<strike.peak?.087:.023)*Math.sin(Math.PI*drive));elbow+=.46*drive+.18*load;}
  if(strike.rise){y-=.32*load;z-=.06*load;z+=.05*Math.sin(Math.PI*drive);}
 }
 return {x,y,z,elbow};
}
