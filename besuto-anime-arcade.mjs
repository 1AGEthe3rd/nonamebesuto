// Shared vector-art preview; game state and hitboxes remain unchanged.
export function animeArcade(ctx,g,kind,original,style){
 if(style!=='anime'){original(ctx,g);return;}
 ctx.save();try{original(ctx,g);}finally{ctx.restore();}
 if(g.status!=='playing')return;
 ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
 function shape(points,fill,stroke='#19222e'){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=1.2;ctx.stroke();}
 if(kind==='run'){
  const x=57,y=Math.round(162-g.y),s=Math.sin(g.elapsed*13)*4;
  shape([[x-8,y-35],[x+3,y-38],[x+9,y-31],[x+7,y-23],[x-8,y-23]],'#788b56');
  shape([[x-4,y-33],[x+7,y-32],[x+6,y-26],[x-4,y-26]],'#172126');
  shape([[x+1,y-30],[x+6,y-30],[x+5,y-28],[x+1,y-28]],'#b2e8c1');
  shape([[x-8,y-23],[x+7,y-23],[x+10,y-10],[x-10,y-10]],'#596e43');
  shape([[x-6,y-22],[x-1,y-22],[x-3,y-11],[x-8,y-11]],'#91a16b');
  shape([[x-6,y-10],[x-1,y-10],[x-2+s,y],[x-8+s,y]],'#27343a');
  shape([[x+1,y-10],[x+6,y-10],[x+8-s,y],[x+2-s,y]],'#344249');
 }else if(kind==='space'&&(g.invulnerable<=0||Math.floor(g.invulnerable*12)%2===0)){
  const x=Math.round(g.x),y=Math.round(g.y);
  shape([[x,y-13],[x+7,y-7],[x+12,y+7],[x+4,y+5],[x,y+9],[x-4,y+5],[x-12,y+7],[x-7,y-7]],'#e5e8e4');
  shape([[x-5,y-6],[x+5,y-6],[x+3,y],[x-3,y]],'#278e78');
 }else if(kind==='boxing'){
  const x=160+g.playerSide*45,y=159;
  shape([[x-15,y-32],[x,y-37],[x+15,y-32],[x+18,y-15],[x-18,y-15]],'#788b56');
  shape([[x-11,y-27],[x+11,y-27],[x+9,y-19],[x-9,y-19]],'#11191b');
  shape([[x-6,y-24],[x+6,y-24],[x+5,y-22],[x-5,y-22]],'#a7eac4');
  shape([[x-20,y-16],[x+20,y-16],[x+23,y+28],[x-23,y+28]],'#52633e');
  shape([[x-17,y-13],[x-9,y-13],[x-12,y+26],[x-20,y+26]],'#849563');
 }else if(kind==='reflex'){
  for(let i=0;i<4;i++){const x=17+i*74;ctx.strokeStyle=g.target===i?'#d7ffe7':'#78939a';ctx.lineWidth=2;ctx.strokeRect(x+3,69,58,71);}
 }
 ctx.restore();
}
