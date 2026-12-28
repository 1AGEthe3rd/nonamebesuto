import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PUNCHES} from '../suite-2021-boxing.mjs';
import {punchMotion,glovePose} from '../besuto-boxing-pose.mjs';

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
