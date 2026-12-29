import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PUNCHES} from '../suite-2021-boxing.mjs';
import {punchMotion,glovePose,punchFoot} from '../besuto-boxing-pose.mjs';

for(const [name,p] of Object.entries(PUNCHES)){
 test(name+' mirrors the strike, covers the chin and recovers',()=>{
  for(const lead of [0,1]){
   const side=p.side^lead;
   const strike={...p,side,time:p.peak};
   const motion=punchMotion(strike);
   assert.equal(motion.drive,1);
   assert.equal(Math.sign(motion.turn),side?-1:1);
   const hand=glovePose(side,lead,{strike,bagDepth:.61},motion);
   assert.ok(hand.z>.44&&hand.z<=.57);
   const guard=glovePose(1-side,lead,{strike},motion);
   assert.ok(guard.y>1.5);
   strike.time=strike.duration;
   assert.deepEqual(glovePose(side,lead,{strike},punchMotion(strike)),
                    glovePose(side,lead,{},punchMotion(null)));
  }
 });
}
test('hook sweeps wide and uppercut loads below the resting hand',()=>{
 for(const strike of [PUNCHES.hook,PUNCHES.uppercut]){
  const motion=punchMotion({...strike,time:strike.peak/2});
  const hand=glovePose(strike.side,0,{strike},motion);
  assert.ok(strike.arc?Math.abs(hand.x)>.29:hand.y<1.2);
 }
});

test('pressure precedes the hand and the loaded shoe pivots around the ball',()=>{
 for(const lead of [0,1])for(const p of Object.values(PUNCHES)){
  const side=p.side^lead;
  const pose=time=>punchMotion({...p,side,time});
  assert.ok(pose(.4*p.peak).push>pose(.4*p.peak).drive);
  assert.ok(pose(p.peak+.7*(p.duration-p.peak)).push>pose(p.peak+.7*(p.duration-p.peak)).drive);
  for(let frame=0;frame<=60;frame++){
   const m=pose(frame*p.duration/60);
   for(const i of [0,1]){
    const f=punchFoot(m,i,lead);
    const toe=.175*Math.cos(f.pitch)-.148*Math.sin(f.pitch);
    assert.ok(Math.abs(f.x+toe*Math.sin(f.pivot))<1e-8);
    assert.ok(Math.abs(f.z+toe*Math.cos(f.pivot)-.175-(i===lead?m.step:0))<1e-8);
    assert.ok(Math.abs(f.y-.175*Math.sin(f.pitch)-.148*Math.cos(f.pitch)+.148-(i===lead?m.clearance:0))<1e-8);
   }
  }
  assert.deepEqual(pose(p.duration),pose(0));
 }
});
test('jab plants before contact, rear heel rises for the cross and straight shots extend in open space',()=>{
 const jab=punchMotion({...PUNCHES.jab,time:PUNCHES.jab.peak});
 assert.ok(punchFoot(jab,0,0,1,0).z < .01);
 assert.ok(jab.step>.06 && jab.clearance===0);
 const strike={...PUNCHES.cross,time:PUNCHES.cross.peak};
 const cross=punchMotion(strike);
 assert.ok(punchFoot(cross,1,0).pitch>.35);
 assert.equal(punchFoot(cross,0,0).pitch,0);
 assert.ok(glovePose(1,0,{strike},cross).z>.74);
});
