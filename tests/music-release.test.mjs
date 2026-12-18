import {test} from 'node:test';
import assert from 'node:assert/strict';
import {NNB_TRACKS,createMusicPlayer} from '../besuto-music.mjs';
class Control extends EventTarget {setAttribute(){}}
class AudioStub extends EventTarget {
 paused=true;src='';volume=0;requests=[];
 getAttribute(){return this.src;}
 play(){this.paused=false;return new Promise(resolve=>this.requests.push(resolve));}
 pause(){this.paused=true;}
}
function setup(){
 const controls=new Map();
 const root={querySelector(key){if(!controls.has(key))controls.set(key,new Control());return controls.get(key);}};
 const audio=new AudioStub(),player=createMusicPlayer(root,{audio});
 return {root,audio,player};
}
test('only founder-approved Kung Fu Kai is listed',()=>{
 assert.deepEqual(NNB_TRACKS.map(t=>t.title),['Kung Fu Kai']);
 const {root}=setup();assert.equal(root.querySelector('[data-music-next]').hidden,true);
});
test('startup waits for readiness and gesture',()=>{
 const {audio,player}=setup();player.gesture();assert.equal(audio.requests.length,0);
 player.ready();assert.equal(audio.requests.length,1);
 player.gesture();assert.equal(audio.requests.length,1);
});
test('resume is not blocked by stale pending playback',async()=>{
 const {audio,player}=setup();player.ready();player.gesture();player.suspend(true);
 assert.equal(audio.paused,true);player.suspend(false);assert.equal(audio.requests.length,2);
 audio.requests[0]();await new Promise(resolve=>setImmediate(resolve));
 assert.equal(player.state().playing,true);
 audio.requests[1]();
});
test('missing sole track stops instead of retrying endlessly',()=>{
 const {audio,player}=setup();player.ready();player.gesture();audio.dispatchEvent(new Event('error'));
 assert.equal(player.state().missing,1);assert.equal(audio.paused,true);
 player.gesture();assert.equal(audio.requests.length,1);
});
