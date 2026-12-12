// Original NNB arcade: collect stars and dodge drifting space rocks.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const SPACE_WIDTH=320,SPACE_HEIGHT=200;
export class BesutoSpace {
 constructor({random=Math.random,storage=null}={}){
  this.random=random;this.storage=storage;this.best=0;
  try{const n=Number(storage?.getItem('nnb.arcade.space.best'));if(Number.isFinite(n)&&n>0)this.best=Math.floor(n);}catch{}
  this.reset();
 }
 reset(){this.status='title';this.x=160;this.y=162;this.score=0;this.lives=3;this.elapsed=0;this.invulnerable=0;this.spawn=.6;this.objects=[];this.collected=0;}
 start(){this.reset();this.status='playing';this.objects.push({kind:'star',x:160,y:16,r:7,speed:66});}
 finish(){this.status='over';if(this.score>this.best){this.best=this.score;try{this.storage?.setItem('nnb.arcade.space.best',String(this.best));}catch{}}}
 tick(dt,input={}){
  if(this.status!=='playing')return [];
  dt=clamp(Number(dt)||0,0,.05);this.elapsed+=dt;this.invulnerable=Math.max(0,this.invulnerable-dt);
  const x=clamp(Number(input.x)||0,-1,1),y=clamp(Number(input.y)||0,-1,1),length=Math.max(1,Math.hypot(x,y));
  this.x=clamp(this.x+x/length*118*dt,12,SPACE_WIDTH-12);
  this.y=clamp(this.y+y/length*108*dt,22,SPACE_HEIGHT-12);
  this.spawn-=dt;
  if(this.spawn<=0){
   const difficulty=Math.min(2,this.elapsed/40);
   const kind=this.random()<.45?'star':'rock';
   this.objects.push({kind,x:14+this.random()*(SPACE_WIDTH-28),y:-12,r:kind==='star'?7:10+this.random()*5,speed:52+this.random()*36+difficulty*24});
   this.spawn=Math.max(.32,.83-difficulty*.20);
  }
  const events=[];
  this.objects=this.objects.filter(o=>{
   o.y+=o.speed*dt;
   if(o.y>SPACE_HEIGHT+20)return false;
   if(Math.hypot(o.x-this.x,o.y-this.y)<o.r+8){
    if(o.kind==='star'){this.collected++;this.score+=100;events.push('collect');return false;}
    if(this.invulnerable<=0){this.lives--;this.invulnerable=1.4;events.push('hit');return false;}
   }
   return true;
  });
  if(this.lives<=0){this.finish();events.push('over');}
  return events;
 }
 state(){return {status:this.status,x:this.x,y:this.y,score:this.score,lives:this.lives,best:this.best,collected:this.collected,elapsed:this.elapsed};}
}
import { animeArcade } from './besuto-anime-arcade.mjs';
export function drawSpace(ctx,game){
 const {width:w,height:h}=ctx.canvas;
 ctx.fillStyle='#080d20';ctx.fillRect(0,0,w,h);
 // Deterministic parallax stars and a distant ringed planet.
 for(let i=0;i<48;i++){const x=(i*73+13)%w,y=(i*47+game.elapsed*(i%3+1)*8)%h;ctx.fillStyle=i%5===0?'#91b8d9':'#334360';ctx.fillRect(x,Math.floor(y),i%5===0?2:1,1);}
 ctx.fillStyle='#20294f';ctx.beginPath();ctx.arc(263,42,22,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle='#746996';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(263,42,35,9,-.35,0,Math.PI*2);ctx.stroke();
 for(const o of game.objects){
  if(o.kind==='star'){
   ctx.fillStyle='#ffe186';ctx.beginPath();
   for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?o.r*.43:o.r;const x=o.x+Math.cos(a)*r,y=o.y+Math.sin(a)*r;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}
   ctx.closePath();ctx.fill();
  }else{
   ctx.fillStyle='#776e83';ctx.beginPath();for(let i=0;i<7;i++){const a=i*Math.PI*2/7,r=o.r*(i%2?.83:1);i?ctx.lineTo(o.x+Math.cos(a)*r,o.y+Math.sin(a)*r):ctx.moveTo(o.x+Math.cos(a)*r,o.y+Math.sin(a)*r);}ctx.closePath();ctx.fill();
   ctx.fillStyle='#443e57';ctx.fillRect(o.x-3,o.y-4,5,4);
  }
 }
 if(game.invulnerable<=0||Math.floor(game.invulnerable*12)%2===0){
  const x=Math.round(game.x),y=Math.round(game.y);
  // Besuto-inspired white helmet and signature green visor in an original tiny spacecraft.
  ctx.fillStyle='#e6e7df';ctx.fillRect(x-5,y-10,10,5);ctx.fillRect(x-8,y-5,16,10);
  ctx.fillStyle='#1bfd9c';ctx.fillRect(x-4,y-7,8,5);
  ctx.fillStyle='#9babc5';ctx.fillRect(x-12,y+1,5,7);ctx.fillRect(x+7,y+1,5,7);
  ctx.fillStyle='#ffb86b';ctx.fillRect(x-3,y+7,6,3+Math.floor(game.elapsed*12)%4);
 }
 ctx.font='bold 10px monospace';ctx.fillStyle='#edf2ee';ctx.fillText('SCORE '+String(game.score).padStart(5,'0'),8,13);
 ctx.fillStyle='#1bfd9c';ctx.textAlign='right';ctx.fillText('LIVES '+game.lives,w-8,13);ctx.textAlign='left';
 if(game.status!=='playing'){
  ctx.fillStyle='#080d20d9';ctx.fillRect(0,26,w,h-49);
  ctx.textAlign='center';ctx.fillStyle='#1bfd9c';ctx.font='bold 23px monospace';ctx.fillText(game.status==='over'?'GAME OVER':'BESUTO SPACE',w/2,78);
  ctx.font='bold 11px monospace';ctx.fillStyle='#ffffff';ctx.fillText(game.status==='over'?'SCORE '+game.score:'COLLECT STARS / DODGE ROCKS',w/2,103);
  ctx.fillText('BEST '+game.best,w/2,121);ctx.textAlign='left';
 }
}
export function createSpaceCabinet(THREE,scene,floor,{title='BESUTO SPACE',candidates=[[-5,22],[-14,19],[-22,20]],paint=drawSpace,game=new BesutoSpace(),accent=0x253356,avoid=[]}={}){
 let spot;
 for(const [x,z] of candidates){if(avoid.some(p=>Math.hypot(x-p.x,z-p.z)<5))continue;const f=floor(x,z,'ground',1.2,6);const approach=floor(x,z+2.7,'ground',.7,5.3);if(f&&approach&&f.kind==='ground'&&approach.kind==='ground'){spot={x,y:f.y,z};break;}}
 if(!spot)return null;
 const root=new THREE.Group();root.name='NNB '+title+' arcade cabinet';root.position.set(spot.x,spot.y,spot.z);
 const mat=color=>new THREE.MeshStandardMaterial({color,roughness:.72});
 const black=mat(0x10151d),green=mat(0x1bfd9c),navy=mat(accent),white=mat(0xe6e7df);
 function box(w,h,d,x,y,z,m){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);root.add(mesh);return mesh;}
 box(2.05,4.9,1.65,0,2.45,0,black);box(.12,4.8,1.72,-1.0,2.45,0,navy);box(.12,4.8,1.72,1.0,2.45,0,navy);
 box(2.12,.13,1.75,0,4.92,0,green);box(1.82,.42,.18,0,4.50,.87,green);
 const marquee=document.createElement('canvas');marquee.width=256;marquee.height=64;let m=marquee.getContext('2d');m.fillStyle='#10151d';m.fillRect(0,0,256,64);m.fillStyle='#1bfd9c';m.font='bold 25px monospace';m.textAlign='center';m.fillText(title,128,39);
 const banner=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(marquee)});
 box(1.76,.40,.06,0,4.50,.99,banner);
 const screen=document.createElement('canvas');screen.width=SPACE_WIDTH;screen.height=SPACE_HEIGHT;
 paint(screen.getContext('2d'),game);
 const texture=new THREE.CanvasTexture(screen);texture.magFilter=THREE.NearestFilter;
 box(1.7,1.28,.09,0,3.48,.88,new THREE.MeshBasicMaterial({map:texture}));
 box(2.08,.25,1.0,0,2.55,1.02,navy);
 box(.11,.28,.11,-.50,2.81,1.14,white);
 const knob=new THREE.Mesh(new THREE.SphereGeometry(.13,8,6),green);knob.position.set(-.50,2.99,1.14);root.add(knob);
 for(let i=0;i<2;i++){const n=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.06,12),i?green:white);n.position.set(.35+i*.28,2.71,1.15);root.add(n);}
 box(.32,.10,.05,0,1.75,.85,white);scene.add(root);
 return {root,spot,redraw(style){animeArcade(screen.getContext('2d'),game,title.endsWith('RUN')?'run':title.endsWith('BOXING')?'boxing':title.endsWith('REFLEX')?'reflex':'space',paint,style);texture.needsUpdate=true;},near(p,support){return support==='ground'&&Math.hypot(p.x-spot.x,p.z-spot.z)<3.8&&p.z>spot.z+.5;}};
}
