import test from 'node:test';
import assert from 'node:assert/strict';
import {Log,Session} from '../besuto-lab.mjs';
import {Boxing} from '../suite-2021-boxing.mjs';
import {ShadowMode} from '../besuto-shadow.mjs';

test('no idle credit, completed work survives reload and affects pace and power',()=>{
 let file;
 const storage={getItem:()=>file,setItem:(_,value)=>file=value};
 const log=new Log(storage),session=new Session(log);
 log.tick(60,false);session.finish();
 assert.equal(log.data.seconds,0);assert.equal(log.data.sessions,0);
 log.tick(10,true);const energy=log.data.energy;log.tick(2,false,true);
 assert.ok(log.data.energy>energy);
 for(const id of ['Heavy','Speed','Elastic']){
  log.attempt('jab');session.credit(id,{hit:true,force:6});
 }
 session.finish();
 const restored=new Log(storage);
 assert.equal(restored.data.hits,3);assert.equal(restored.data.sessions,1);
 assert.ok(restored.pace>1&&restored.force>1);
 assert.equal(restored.data.seconds,10);
});
test('timed activities require a jump, full squat, crossing or forward travel',()=>{
 for(const id of ['Rope','Squat','Weave','Run']){
  const s=new Session(new Log()),item={id,z:0,rope:{rotation:{}},belt:{position:{}}};
  const tick=(dt,overrides)=>s.tick(item,dt,{crouch:0,jump:0,z:1,forward:0,...overrides});
  tick(.96);assert.equal(s.count,0);
  tick(.95,{jump:.3,crouch:1,z:-1,forward:-1});
  tick(.05);assert.equal(s.count,1,id);
 }
});
test('target drills reject premature strikes and incorrect techniques',()=>{
 const s=new Session(new Log()),reaction={id:'Reaction',target:{material:{emissive:{setHex(){}}}}};
 const jab={name:'jab',strength:6};
 assert.equal(s.hit(reaction,jab),false);
 s.tick(reaction,1,{});s.tick(reaction,.2,{});
 assert.ok(s.hit(reaction,jab));assert.equal(s.log.data.stations.Reaction.best,200);
 const pad={id:'Precision'};s.tick(pad,.01,{});
 assert.equal(s.hit(pad,jab),false);
 assert.ok(s.hit(pad,{name:'cross',strength:10}));
});
test('stance swaps both hook and uppercut hands, intro holds clear',()=>{
 const b=new Boxing();
 for(const stance of ['orthodox','southpaw']){
  b.stance=stance;
  for(const name of ['jab','cross','hook','rearHook','leadUpper','uppercut']){
   b.punch(name);assert.equal(b.strike.side,Number(['jab','hook','leadUpper'].includes(name)===(stance==='southpaw')));b.reset();
  }
 }
 const m=new ShadowMode(),p={x:0,y:0,z:0};
 assert.ok(m.start(p));for(let i=0;i<10;i++)m.update(.1,p,{canOccupy:()=>true});
 assert.ok(m.position.z>5);assert.equal(m.boxing.strike,null);
});
import {Lesson} from '../besuto-lab.mjs';
import {PUNCHES} from '../suite-2021-boxing.mjs';
test('watching lessons cannot finish the drill',()=>{
 const l=new Lesson();
 assert.equal(l.tick(.6,PUNCHES,null).name,'jab');
 assert.equal(l.index,0);
 for(const name of ['jab','cross','hook','uppercut'])l.tick(.1,PUNCHES,{name,time:.25,peak:.2});
 assert.ok(l.done);
});
