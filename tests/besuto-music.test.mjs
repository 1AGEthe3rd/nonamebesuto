import {test} from 'node:test';
import assert from 'node:assert/strict';
import {NNB_TRACKS,createMusicPlayer} from '../besuto-music.mjs';
const eventTarget=()=>({events:{},textContent:'',value:'',addEventListener(n,fn){this.events[n]=fn;},setAttribute(){},fire(n){this.events[n]?.();}});
test('soundtrack waits for readiness and gesture, advances, mutes and skips missing tracks',()=>{
 const controls=Object.fromEntries(['toggle','next','volume','status'].map(x=>[x,eventTarget()]));
 const root={querySelector(s){return controls[s.match(/data-music-(\w+)/)[1]];}};
 const audio=Object.assign(eventTarget(),{paused:true,volume:1,src:'',getAttribute(){return this.src;},play(){this.paused=false;return Promise.resolve()},pause(){this.paused=true;}});
 const p=createMusicPlayer(root,{audio});
 p.ready();assert.ok(audio.paused);p.gesture();assert.equal(audio.src,NNB_TRACKS[0].file);assert.ok(!audio.paused);
 audio.fire('ended');assert.equal(audio.src,NNB_TRACKS[1%NNB_TRACKS.length].file);
 controls.toggle.fire('click');assert.ok(audio.paused);controls.toggle.fire('click');assert.ok(!audio.paused);
 p.suspend(true);assert.ok(audio.paused);p.suspend(false);assert.ok(!audio.paused);
 audio.fire('error');audio.fire('error');assert.equal(p.state().missing,NNB_TRACKS.length);
 assert.equal(controls.status.textContent,'Soundtrack files unavailable');
});

test('each configured soundtrack file ships with the game',async()=>{
 const {stat}=await import('node:fs/promises');
 for(const track of NNB_TRACKS){
  const file=await stat(new URL('../'+track.file,import.meta.url));
  assert.ok(file.isFile()&&file.size>0,track.title);
 }
});

test('intro finishes once and waits for explicit replay',async()=>{
 const controls=Object.fromEntries(['toggle','next','volume','status'].map(x=>[x,eventTarget()]));
 const root={querySelector(s){return controls[s.match(/data-music-(\w+)/)[1]];}};
 const audio=Object.assign(eventTarget(),{paused:true,getAttribute(){return this.src;},play(){this.paused=false},pause(){this.paused=true}});
 const player=createMusicPlayer(root,{audio,once:true});
 player.ready();player.gesture();
 assert.equal(audio.volume,.15);
 assert.equal(audio.loop,false);
 await new Promise(resolve=>setImmediate(resolve));
 audio.currentTime=115;audio.paused=true;audio.fire('ended');
 player.gesture();player.suspend(true);player.suspend(false);
 assert.ok(audio.paused);
 controls.toggle.fire('click');
 assert.equal(audio.currentTime,0);
 assert.ok(!audio.paused);
});
