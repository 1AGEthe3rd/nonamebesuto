import test from 'node:test';
import assert from 'node:assert/strict';
import {pages,snap} from '../besuto-columns.mjs';
import {contact,ShadowMode} from '../besuto-shadow.mjs';
test('one triplet per page and deliberate vertical swipe only',()=>{
 for(const page of pages)assert.equal(page.length,3);
 assert.equal(snap(1,14,180),1);
 assert.equal(snap(1,55,180,56),1);
 assert.equal(snap(1,52,180),0);
 assert.equal(snap(0,51,180),0);
 assert.equal(snap(1,-200,180),2);
 assert.equal(snap(4,-80,180),4);
});
test('both fighters use the same bounded, single contact window',()=>{
 const point={x:0,y:4.35,z:0},body={x:0,y:0,z:0};
 const strike={time:0,peak:.17};
 const hit=(guard=false,lean=0,duck=0)=>contact(point,point,body,strike,guard,lean,duck);
 assert.equal(hit(),null);
 strike.time=.17;assert.equal(hit(),'hit');assert.equal(hit(),null);
 strike.checked=false;assert.equal(hit(true),'block');
 strike.checked=false;assert.equal(hit(false,.72),'evade');
 strike.checked=false;assert.equal(hit(false,0,.86),'evade');
 strike.checked=false;body.z=2;assert.equal(hit(),null);
});
test('opponent reads attacks with delay and cannot block mid punch',()=>{
 const m=new ShadowMode(()=>.01),p={x:0,y:0,z:0},strike={name:'jab'};
 m.start(p);m.position.z=2.5;m.elapsed=2;m.cooldown=2;
 m.update(.016,p,{strike});assert.equal(m.guard,false);
 m.update(.1,p,{strike});assert.equal(m.guard,true);
 m.timeLeft=0;m.boxing.punch('cross');
 m.update(.1,p,{strike:{name:'hook'}});assert.equal(m.guard,false);
});
