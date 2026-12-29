import {createMusicPlayer} from './besuto-music.mjs';

let storage;
try { storage=localStorage; } catch {}
export const music=createMusicPlayer(document.querySelector('#musicPanel'),{storage,once:true});
// Start independently of the Three.js dependency graph and model loading.
music.suspend(document.hidden);
music.ready();
music.gesture();
for(const event of ['pointerdown','touchend','keydown','click']){
 addEventListener(event,()=>music.gesture(),{passive:true});
}
