// Besuto Run: original side-scrolling obstacle game.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export class BesutoRun {
 constructor({random=Math.random,storage=null}={}){
  this.random=random;this.storage=storage;this.best=0;
  try{const n=Number(storage?.getItem('nnb.arcade.run.best'));if(Number.isFinite(n)&&n>0)this.best=Math.floor(n);}catch{}
  this.reset();
 }
 reset(){this.status='title';this.y=0;this.vy=0;this.distance=0;this.coins=0;this.score=0;this.elapsed=0;this.spawn=1.3;this.objects=[];this.jumpHeld=false;}
 start(){this.reset();this.status='playing';this.objects.push({kind:'crate',x:310,w:16,h:21});}
 finish(){this.status='over';if(this.score>this.best){this.best=this.score;try{this.storage?.setItem('nnb.arcade.run.best',String(this.best));}catch{}}}
 tick(dt,{jump=false}={}){
  if(this.status!=='playing')return [];
  dt=clamp(Number(dt)||0,0,.05);this.elapsed+=dt;
  const events=[];
  if(jump&&!this.jumpHeld&&this.y<=.001){this.vy=178;events.push('jump');}
  this.jumpHeld=jump;this.vy-=440*dt;this.y=Math.max(0,this.y+this.vy*dt);if(this.y===0)this.vy=0;
  const speed=90+Math.min(95,this.elapsed*2.3);this.distance+=speed*dt;this.spawn-=dt;
  if(this.spawn<=0){const high=this.random()>.65;
   this.objects.push({kind:'crate',x:336,w:high?19:15,h:high?26:18});
   this.objects.push({kind:'coin',x:336-40,w:9,h:9,y:33+(high?9:0)});
   this.spawn=1.18+this.random()*.45;
  }
  let hit=false;
  this.objects=this.objects.filter(o=>{
   o.x-=speed*dt;if(o.x<-30)return false;
   if(o.kind==='coin'){if(Math.abs(o.x-57)<11&&Math.abs(o.y-(this.y+17))<15){this.coins++;events.push('collect');return false;}}
   else if(o.x<65&&o.x+o.w>49&&this.y<o.h-1)hit=true;
   return true;
  });
  this.score=Math.floor(this.distance/10)+this.coins*25;
  if(hit){this.finish();events.push('over');}
  return events;
 }
 state(){return {status:this.status,y:this.y,score:this.score,best:this.best,coins:this.coins,distance:this.distance,elapsed:this.elapsed};}
}
export function drawRun(ctx,game){
 const w=ctx.canvas.width,h=ctx.canvas.height,ground=162;
 ctx.fillStyle='#272a43';ctx.fillRect(0,0,w,h);
 ctx.fillStyle='#e6ae7d';ctx.beginPath();ctx.arc(249,46,21,0,Math.PI*2);ctx.fill();
 for(let layer=0;layer<2;layer++){ctx.fillStyle=layer?'#263f48':'#454663';for(let i=-1;i<8;i++){const x=i*56-(game.distance*(layer?.35:.15)%56);ctx.beginPath();ctx.moveTo(x,ground);ctx.lineTo(x+28,80-layer*9-(Math.abs(i)%3)*9);ctx.lineTo(x+62,ground);ctx.fill();}}
 ctx.fillStyle='#334b40';ctx.fillRect(0,ground,w,h-ground);ctx.fillStyle='#a4b18a';ctx.fillRect(0,ground,w,3);
 ctx.fillStyle='#65775e';for(let i=0;i<13;i++)ctx.fillRect(i*29-(game.distance%29),ground+12,15,2);
 for(const o of game.objects){if(o.kind==='crate'){ctx.fillStyle='#856445';ctx.fillRect(o.x,ground-o.h,o.w,o.h);ctx.strokeStyle='#c3a279';ctx.strokeRect(o.x+2,ground-o.h+2,o.w-4,o.h-4);}else{ctx.fillStyle='#f7d778';ctx.fillRect(o.x,ground-o.y-o.h,8,9);ctx.fillStyle='#ffeeb6';ctx.fillRect(o.x+2,ground-o.y-o.h+2,2,5);}}
 const y=Math.round(ground-game.y),x=57,phase=game.y>0?1:Math.floor(game.elapsed*13)%2;
 // Original hooded Besuto sprite in olive rainwear.
 ctx.fillStyle='#65794b';ctx.fillRect(x-7,y-35,14,13);ctx.fillRect(x-8,y-22,16,13);
 ctx.fillStyle='#121a19';ctx.fillRect(x-4,y-32,10,7);ctx.fillStyle='#1bfd9c';ctx.fillRect(x+1,y-29,4,2);
 ctx.fillStyle='#303839';ctx.fillRect(x-6,y-10,6,phase?9:6);ctx.fillRect(x+1,y-10,6,phase?6:9);
 ctx.fillStyle='#101619';ctx.fillRect(x-8,y-(phase?2:5),8,4);ctx.fillRect(x+1,y-(phase?5:2),8,4);
 ctx.fillStyle='#83905f';ctx.fillRect(x+(phase?-11:7),y-19,5,8);ctx.fillStyle='#11181a';ctx.fillRect(x+(phase?-11:7),y-12,5,4);
 ctx.font='bold 10px monospace';ctx.fillStyle='#fff';ctx.fillText('SCORE '+String(game.score).padStart(5,'0'),8,14);ctx.textAlign='right';ctx.fillStyle='#f7d778';ctx.fillText('COINS '+game.coins,w-8,14);ctx.textAlign='left';
 if(game.status!=='playing'){ctx.fillStyle='#111827de';ctx.fillRect(0,25,w,118);ctx.textAlign='center';ctx.fillStyle='#1bfd9c';ctx.font='bold 24px monospace';ctx.fillText(game.status==='over'?'GAME OVER':'BESUTO RUN',w/2,72);ctx.font='bold 11px monospace';ctx.fillStyle='#fff';ctx.fillText(game.status==='over'?'SCORE '+game.score:'JUMP / COLLECT / KEEP RUNNING',w/2,96);ctx.fillText('BEST '+game.best,w/2,115);ctx.textAlign='left';}
}
