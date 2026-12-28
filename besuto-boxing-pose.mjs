// Local meters, +Z toward the opponent. Contact is keyed to the gameplay peak.
export function punchMotion(strike){
 if(!strike)return {drive:0,load:0,turn:0,side:0};
 const side=strike.side?1:-1;
 const t=Math.max(0,Math.min(1,strike.time<=strike.peak?
  strike.time/strike.peak:(strike.duration-strike.time)/(strike.duration-strike.peak)));
 const drive=t*t*(3-2*t);
 const load=strike.time<strike.peak?Math.sin(Math.PI*t)**2:0;
 return {drive,load,side,turn:-side*strike.turn*(drive-.17*load)};
}

export function glovePose(i,lead,state,motion){
 const side=i?1:-1, {drive,load}=motion;
 const strike=state.strike;
 const hitting=strike?.side===i;
 const cover=state.guard?1:hitting?0:drive;
 let x=side*(.157-.052*cover),y=1.435+.092*cover,z=(i===lead?.295:.21)-.04*cover;
 let elbow=.29;
 if(hitting){
  const reach=strike.arc?.56:strike.rise?.565:i===lead?.60:.64;
  // Limit extension on close bags, without stretching to chase a swinging bag.
  const depth=Math.min(reach,Math.max(.25,(state.bagDepth??1)-.04));
  x+=(side*(strike.arc?.10:.028)-x)*drive;
  z+=(depth-z)*drive;
  y+=((strike.rise?1.48:1.405)-y)*drive;
  if(strike.arc){x+=side*.19*load;elbow+=.46*drive+.18*load;}
  if(strike.rise){y-=.31*load;z-=.06*load;}
 }
 return {x,y,z,elbow};
}
