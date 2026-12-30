import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Performance} from '../besuto-performance.mjs';
import {Athletics} from '../besuto-athletics.mjs';

const idle={busy:false,heading:Math.PI,yaw:0};
const frame=1/60;
test('the camera eases around the actor, then relinquishes control during idle',()=>{
 const d=new Performance({},()=>.3);
 let peak=0;
 for(let i=0;i<1900;i++){
  const before=d.offset;
  const a=d.tick(frame,idle);
  assert.ok(Math.abs(d.offset-before)<.045);
  if(i<175)assert.equal(d.offset,0);
  peak=Math.max(peak,d.offset);
  assert.equal(a.strike,null);
 }
 assert.ok(peak>2.95);
 const prior=d.offset;
 const a=d.tick(frame,{...idle,busy:true});
 assert.equal(a.strike,null);
 assert.equal(a.training,false);
 assert.ok(Math.abs(d.offset-prior)<.03);
 for(let i=0;i<90;i++)d.tick(frame,{...idle,busy:true});
 assert.equal(d.offset,0);
 assert.deepEqual(d.frame(1,.12,10,4,.5,false),[1,.12,10,4,.5]);
});

test('a continuous five-minute session varies poses without punches and keeps camera framing finite',()=>{
 let seed=41;
 const d=new Performance({},()=>((seed=seed*16807%2147483647)/2147483647));
 const seen=new Set(), punches=new Set();
 for(let i=0;i<300*60;i++){
  const a=d.tick(frame,idle);
  seen.add(a.pose);
  if(a.strike)punches.add(a.strike.strength);
  const shot=d.frame(.2,.1,9,4,.48,i%2);
  assert.ok(shot.every(Number.isFinite));
  assert.ok(shot[2]>2.5&&shot[2]<=10);
 }
 for(const p of ['study','gloves','compose','fold','loosen','scratch','breathe','nod'])assert.ok(seen.has(p),p);
 assert.equal(punches.size,0);
});

test('a confined avatar never rehearses a strike',()=>{
 const d=new Performance();
 for(let i=0;i<6000;i++)assert.equal(d.tick(frame,{...idle,room:false}).training,false);
});
test('athletics take off, recover, and defer to boxing and floor constraints',()=>{
 const a=new Athletics();
 const step=mods=>a.tick(frame,{ground:true,move:{x:0,y:0},...mods});
 assert.equal(step({jump:true}).jump,0);
 let peak=0;
 for(let i=0;i<45;i++)peak=Math.max(peak,step({}).jump);
 assert.ok(peak>.39&&peak<=.406);
 assert.equal(step({}).jump,0);
 step({jump:true,ground:false});
 assert.equal(a.flight,0);
 step({boxing:true,jump:true});
 assert.equal(a.flight,0);
 const flick={move:{x:1,y:0}};
 step(flick);step({});
 assert.ok(step(flick).boost>1);
 assert.ok(step({boxing:true,feint:true}).feint>0);
 assert.equal(step({boxing:true,strike:{}}).feint,0);
});
test('the three exported skins carry the same performance skeleton and clips',()=>{
 for(const outfit of ['besuto','besuto-rainwear','besuto-balaclava']){
  const glb=readFileSync(new URL('../assets/besuto/'+outfit+'.glb',import.meta.url));
  const manifest=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)).toString());
  const nodes=manifest.nodes.map(n=>n.name);
  for(const bone of ['Spine','Neck','Clavicle.L','Clavicle.R','Hips','Chest','Head'])assert.ok(nodes.includes(bone),bone);
  for(const clip of ['Walk','Run','Guard','Idle','Loosen','Study','Compose','Spring'])
   assert.ok(manifest.animations.some(a=>a.name===clip&&a.channels.length>10),clip);
  if(outfit==='besuto-rainwear'){
   assert.ok(!nodes.some(name=>/Continuous woven forearm|Olive short sleeve/.test(name)));
   const keys=manifest.meshes.flatMap(m=>m.extras?.targetNames??[]);
   for(const name of ['Left','Right','Blink','Lift','Focus'])assert.ok(keys.includes(name));
  }
 }
});

test('manual orbit inherits the live shot without fighting the stick',()=>{
 const d=new Performance();
 for(let i=0;i<600;i++)d.tick(frame,idle);
 const prior=d.frame(0,.2,9,4,.5,true);
 const yaw=d.takeCamera(0);
 d.tick(frame,{...idle,yaw,busy:true});
 const shot=d.frame(yaw,.2,9,4,.5,true);
 assert.ok(Math.abs(prior[0]-shot[0])<.001);
 assert.ok(Math.abs(prior[2]-shot[2])<.12);
 assert.equal(d.offset,0);
});

test('reaction windows depend on results and yield to player strikes',()=>{
 const a=new Athletics();
 const tick=opts=>a.tick(frame,{move:{x:0,y:0},boxing:true,...opts});
 a.result(true);a.result(true);
 assert.equal(tick({}).reaction,0);
 a.result(true);
 assert.equal(tick({}).mood,'accomplished');
 assert.ok(tick({}).reaction>0);
 assert.equal(tick({strike:true}).reaction,0);
 a.result(false);a.result(false);
 assert.equal(tick({}).mood,'frustrated');
 assert.equal(tick({guard:true}).reaction,0);
});
