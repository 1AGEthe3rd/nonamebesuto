import {test} from 'node:test';
import assert from 'node:assert/strict';
import {route} from '../besuto-holograms.mjs';

test('equipment approach goes around a barrier without cutting its corners',()=>{
 const clear=(x,z)=>x!==2||z>2;
 const path=route({x:0,z:0},{x:4,z:0},clear);
 assert.deepEqual(path.at(-1),{x:4,z:0});
 let prev={x:0,z:0};
 for(const p of path){
  assert.ok(clear(p.x,p.z)&&clear(prev.x,p.z)&&clear(p.x,prev.z));
  prev=p;
 }
});
test('unreachable equipment does not produce a movement path',()=>{
 assert.deepEqual(route({x:0,z:0},{x:5,z:0},()=>false),[]);
});
