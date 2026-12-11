import assert from 'node:assert/strict';
import {test} from 'node:test';
import {walkCycle,advanceWalk,footStep} from '../besuto-gait.mjs';
test('walk gait has continuous contact and swing with alternating feet',()=>{
 const c=walkCycle(1.5),a=footStep(.2,c),b=footStep(.7,c);
 assert.ok(a.planted&&!b.planted);
 assert.equal(a.lift,0);
 assert.ok(b.lift>0);
 assert.ok(Math.abs(footStep(c.stance-1e-7,c).forward-footStep(c.stance,c).forward)<1e-5);
 assert.ok(Math.abs(footStep(1-1e-7,c).forward-footStep(0,c).forward)<1e-5);
});
test('stance cancels forward root travel at constant speed',()=>{
 const c=walkCycle(1.2),p=.1,d=.03;
 const before=footStep(p,c),after=footStep(advanceWalk(p,d,c),c);
 assert.ok(Math.abs(after.forward-before.forward+d)<1e-8);
 assert.equal(advanceWalk(p,0,c),p);
});
test('walk cycle adapts to speed and remains finite',()=>{
 for(const speed of [0,.1,1,1.7,4]){
  const c=walkCycle(speed);
  for(let i=0;i<100;i++){
   const f=footStep(i/100,c);
   assert.ok(Number.isFinite(f.forward)&&f.lift>=0&&f.lift<=c.lift);
  }
 }
});
