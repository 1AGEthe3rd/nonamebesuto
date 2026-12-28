import assert from 'node:assert/strict';
import {test} from 'node:test';
import {walkingFoot,armAngles,walkCycle,advanceWalk,footStep,contactSides,upperBodyPose,treadHeight} from '../besuto-gait.mjs';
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

test('contacts alternate and survive phase wrap',()=>{
 assert.deepEqual(contactSides(.45,.55),[1]);
 assert.deepEqual(contactSides(.96,.04),[0]);
 assert.deepEqual(contactSides(.2,.25),[]);
 assert.deepEqual(contactSides(.5,.5),[]);
});
test('body motion is bounded and turn lean changes direction',()=>{
 const a=upperBodyPose(.25,1.5,2),b=upperBodyPose(.75,1.5,-2);
 assert.ok(a.chestYaw>0&&b.chestYaw<0);
 assert.ok(a.turnLean>0&&b.turnLean<0);
});
test('stair samples follow the modeled tread surfaces',()=>{
 assert.equal(treadHeight(-2,-2,-17,10.5,15),0);
 assert.equal(treadHeight(-2.5,-2,-17,10.5,15),.7);
 assert.equal(treadHeight(-17,-2,-17,10.5,15),10.5);
});
test('running shortens ground contact, raises the knee and keeps stance velocity matched',()=>{
 const walk=walkCycle(1.4);
 for(const speed of [2.6,3.4,4.5]){
  const cycle=walkCycle(speed);
  assert.ok(cycle.stance<walk.stance && cycle.lift>walk.lift);
  const step=footStep(.08,cycle);
  const next=footStep(advanceWalk(.08,speed/60,cycle),cycle);
  assert.ok(step.planted && next.planted);
  assert.ok(Math.abs(step.forward-next.forward-speed/60)<1e-8);
  assert.equal(step.roll,0);
 }
});

test('gloves follow the opposite leg with a limited backswing',()=>{
 for(const speed of [1,1.5,2.6,4.5]){
  const wrist=p=>{
   const {upper,fore}=armAngles(p,speed);
   return .33*Math.sin(upper)+.27*Math.sin(fore);
  };
  assert.ok(wrist(.5)>wrist(0));
  for(let i=0;i<100;i++)assert.ok(wrist(i/100)>-.12);
 }
 assert.deepEqual(armAngles(0,0),armAngles(.5,0));
});

test('walking rolls through heel, sole and toe without moving the contact point',()=>{
 const cycle=walkCycle(1.5);
 for(let i=0;i<100;i++){
  const foot=walkingFoot(i/100*cycle.stance,cycle,1);
  const pivot=foot.roll>0?.208:-.09;
  const c=Math.cos(foot.roll),s=Math.sin(foot.roll);
  assert.ok(Math.abs(foot.rock+pivot*c-.148*s-pivot)<1e-8);
  assert.ok(Math.abs(foot.height+.148-.148*c-pivot*s)<1e-8);
 }
 for(const p of [cycle.stance,1]){
  const before=walkingFoot(p-1e-7,cycle,1),after=walkingFoot(p+1e-7,cycle,1);
  for(const key of ['height','roll','rock','forward'])assert.ok(Math.abs(before[key]-after[key])<1e-5);
 }
});
