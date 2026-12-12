import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createGameAudio,spatialMix} from '../besuto-audio.mjs';
test('spatial attenuation is bounded and pan clamps',()=>{
 assert.equal(spatialMix(0,2).gain,1);assert.equal(spatialMix(0,2).pan,1);
 assert.ok(spatialMix(15).gain<spatialMix(3).gain);
});
test('effect lifecycle works even without Web Audio',()=>{
 const s=createGameAudio({Context:null});s.unlock();s.emit('step');assert.equal(s.state().counts.step,0);
 s.ready();s.emit('step');s.emit('impact');s.emit('swish');assert.equal(s.state().counts.step,1);
 s.suspend(true);s.emit('step');assert.equal(s.state().counts.step,1);
 s.suspend(false);s.setVolume(3);assert.equal(s.state().volume,1);
 s.setEnabled(false);assert.equal(s.state().enabled,false);
});
