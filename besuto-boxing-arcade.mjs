// Original arcade boxing: readable attack cues, defense, counter windows and three opponents.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const OPPONENTS=Object.freeze([
 {name:'ROOK',color:'#b66d52',hp:60,windup:.85,rest:1.25,damage:12},
 {name:'BRICK',color:'#7489ab',hp:80,windup:.65,rest:1.05,damage:16},
 {name:'NIGHT',color:'#9174a8',hp:100,windup:.49,rest:.83,damage:20}
]);
export class BesutoBoxing {
 constructor({storage=null,random=Math.random}={}){
  this.storage=storage;this.random=random;this.best=0;
  try{const n=Number(storage?.getItem('nnb.arcade.boxing.best'));if(Number.isFinite(n)&&n>0)this.best=Math.floor(n);}catch{}
  this.reset();
 }
 reset(){this.status='title';this.level=0;this.hp=100;this.enemyHP=OPPONENTS[0].hp;this.score=0;this.hits=0;this.blocks=0;this.dodges=0;this.elapsed=0;this.phase='rest';this.timer=1;this.attackSide=-1;this.playerSide=0;this.playerPunch=0;this.enemyPunch=0;this.flash=0;this.held=false;this.cooldown=0;this.message='';}
 start(){this.reset();this.status='playing';}
 get opponent(){return OPPONENTS[this.level];}
 finish(win){this.status=win?'won':'over';if(this.score>this.best){this.best=this.score;try{this.storage?.setItem('nnb.arcade.boxing.best',String(this.best));}catch{}}}
 tick(dt,input={}){
  if(this.status!=='playing')return [];
  dt=clamp(Number(dt)||0,0,.05);this.elapsed+=dt;this.timer-=dt;this.cooldown=Math.max(0,this.cooldown-dt);this.playerPunch=Math.max(0,this.playerPunch-dt);this.enemyPunch=Math.max(0,this.enemyPunch-dt);this.flash=Math.max(0,this.flash-dt);
  const events=[],p=this.opponent;
  this.playerSide=clamp(Number(input.dodge)||0,-1,1);
  if(this.phase==='between'&&this.timer<=0){this.level++;this.enemyHP=this.opponent.hp;this.hp=Math.min(100,this.hp+25);this.phase='rest';this.timer=1;this.message='ROUND '+(this.level+1);events.push('round');}
  else if(this.phase==='rest'&&this.timer<=0){this.phase='cue';this.attackSide=this.random()<.5?-1:1;this.timer=p.windup;this.message='WATCH!';events.push('cue');}
  else if(this.phase==='cue'&&this.timer<=0){
   this.enemyPunch=.23;this.flash=.18;
   if(Math.sign(this.playerSide)===-this.attackSide){this.dodges++;this.score+=15;this.message='DODGED!';events.push('defend');}
   else if(input.guard){this.blocks++;this.hp=Math.max(0,this.hp-Math.ceil(p.damage*.22));this.message='BLOCK!';events.push('defend');}
   else{this.hp=Math.max(0,this.hp-p.damage);this.message='HIT!';events.push('damage');}
   this.phase='counter';this.timer=.85;
   if(this.hp<=0){this.finish(false);events.push('over');return events;}
  }else if(this.phase==='counter'&&this.timer<=0){this.phase='rest';this.timer=p.rest;this.message='';}
  const punch=!!input.punch;
  if(punch&&!this.held&&this.cooldown<=0&&this.phase!=='between'&&!input.guard){
   this.cooldown=.30;this.playerPunch=.19;
   if(this.phase==='counter'||this.phase==='rest'){
    const damage=this.phase==='counter'?18:7;this.enemyHP=Math.max(0,this.enemyHP-damage);this.hits++;this.score+=damage*5;this.message=this.phase==='counter'?'COUNTER!':'JAB!';events.push('hit');
    if(this.enemyHP===0){this.score+=300;events.push('knockout');if(this.level===OPPONENTS.length-1){this.finish(true);events.push('win');}else{this.phase='between';this.timer=1.6;this.message='KNOCKOUT!';}}
   }else{this.message='GUARD UP!';events.push('miss');}
  }
  this.held=punch;return events;
 }
 state(){return {status:this.status,level:this.level,hp:this.hp,enemyHP:this.enemyHP,score:this.score,best:this.best,hits:this.hits,blocks:this.blocks,dodges:this.dodges,phase:this.phase,attackSide:this.attackSide,playerPunch:this.playerPunch};}
}
export function drawBoxing(ctx,g){
 const w=ctx.canvas.width,h=ctx.canvas.height;
 ctx.fillStyle='#20263c';ctx.fillRect(0,0,w,h);
 ctx.fillStyle='#343f58';ctx.fillRect(0,40,w,103);
 for(let i=0;i<20;i++){ctx.fillStyle=i%2?'#506078':'#45516b';ctx.fillRect(i*17,49+(i%3)*5,9,15);}
 ctx.fillStyle='#54636e';ctx.fillRect(0,139,w,61);
 for(const y of [75,91,108]){ctx.fillStyle='#c1b6a0';ctx.fillRect(0,y,w,3);}
 ctx.fillStyle='#eee3ce';ctx.fillRect(12,69,5,72);ctx.fillRect(w-17,69,5,72);
 const e=g.opponent,x=160+(g.phase==='cue'?g.attackSide*9:0),y=86;
 function rect(c,x,y,a,b){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),a,b);}
 // Distinct chunky pixel fighters and an original ring.
 rect('#29334a',x-24,y+35,48,24);rect(e.color,x-23,y+8,46,29);
 rect(e.color,x-14,y-17,28,29);rect('#342a32',x-15,y-20,30,9);
 rect('#fff5dd',x-8,y-5,4,3);rect('#fff5dd',x+5,y-5,4,3);
 rect('#a23c37',x-37+(g.enemyPunch&&g.attackSide===-1?12:0),y+10,21,22);
 rect('#a23c37',x+16-(g.enemyPunch&&g.attackSide===1?12:0),y+10,21,22);
 const px=160+g.playerSide*45,py=159;
 rect('#52633e',px-20,py-16,40,44);rect('#80905e',px-15,py-32,30,20);
 rect('#11191b',px-11,py-27,22,8);rect('#1bfd9c',px-6,py-24,12,3);
 rect('#172026',px-33,py-5-(g.playerPunch?20:0),22,23);rect('#172026',px+12,py-5,22,23);
 if(g.flash>0){ctx.fillStyle='#ffffff15';ctx.fillRect(0,0,w,h);}
 rect('#111725',8,9,124,9);rect('#1bfd9c',8,9,124*g.hp/100,9);
 rect('#111725',188,9,124,9);rect('#ee8c70',188,9,124*g.enemyHP/e.hp,9);
 ctx.font='bold 10px monospace';ctx.fillStyle='#fff';ctx.fillText('BESUTO',8,30);ctx.textAlign='right';ctx.fillText(e.name,312,30);ctx.textAlign='center';ctx.fillStyle='#f5e8c9';ctx.fillText('ROUND '+(g.level+1)+' / 3',160,13);
 if(g.phase==='cue'){ctx.fillStyle='#ffda6f';ctx.font='bold 12px monospace';ctx.fillText(g.attackSide<0?'DODGE →':'← DODGE',160,47);}
 else if(g.message){ctx.font='bold 12px monospace';ctx.fillStyle='#c5f6d5';ctx.fillText(g.message,160,47);}
 ctx.textAlign='left';ctx.font='bold 10px monospace';ctx.fillStyle='#fff';ctx.fillText('SCORE '+String(g.score).padStart(5,'0'),8,h-7);
 if(g.status!=='playing'){ctx.fillStyle='#0a101cde';ctx.fillRect(0,33,w,134);ctx.textAlign='center';ctx.fillStyle='#1bfd9c';ctx.font='bold 23px monospace';ctx.fillText(g.status==='won'?'CHAMPION!':g.status==='over'?'GAME OVER':'BESUTO BOXING',160,78);ctx.font='bold 11px monospace';ctx.fillStyle='#fff';ctx.fillText(g.status==='title'?'DODGE / GUARD / COUNTER':'SCORE '+g.score,160,104);ctx.fillText('BEST '+g.best,160,125);}
 ctx.textAlign='left';
}
