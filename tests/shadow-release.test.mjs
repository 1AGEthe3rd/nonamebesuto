import test from 'node:test';
import assert from 'node:assert/strict';
import {ShadowMode} from '../besuto-shadow.mjs';
const player={x:0,y:0,z:0};
test('blocked spawn leaves shadow inactive',()=>{const m=new ShadowMode();assert.equal(m.start(player,0,()=>false),false);assert.equal(m.active,false);});
test('alternate spawn is used when forward is blocked',()=>{const m=new ShadowMode();assert.equal(m.start(player,0,p=>p.x < -1),true);assert.ok(m.position.x < -1);});
test('invalid player coordinates rejected',()=>{const m=new ShadowMode();assert.equal(m.start({...player,x:NaN}),false);});
test('movement respects occupancy and finite delta',()=>{const m=new ShadowMode();m.start(player);const before={...m.position};const state=m.update(100,player,{canOccupy:()=>false});assert.deepEqual(state.position,before);assert.equal(state.speed,0);assert.ok(Number.isFinite(m.update(NaN,player).yaw));});
test('stop clears active opponent',()=>{const m=new ShadowMode();m.start(player);m.stop();assert.equal(m.update(.016,player),null);});
