import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {FilmActor} from '../besuto-film-actor.mjs';
import {walkCycle,advanceWalk,footStep} from '../besuto-gait.mjs';
const html=readFileSync(new URL('../besuto-film.html',import.meta.url),'utf8');
const authored=readFileSync(new URL('../besuto-authored.mjs',import.meta.url),'utf8');
test('studio controls and explicit pose timing are wired',()=>{
 for(const id of ['signaturePose','signatureRate','signatureFreeze']) assert.ok(html.includes('id="'+id+'"'));
 assert.match(html,/a\.training\.signatureTime=Number\(pose\)/);
 assert.match(authored,/if\(directed\)idleTime=state\.signatureTime/);
});
test('actor reset restores idle and stage position',()=>{
 const a=new FilmActor();a.perform('walk');a.step(.05);a.reset();
 assert.equal(a.action,'idle');assert.equal(a.z,-12);assert.equal(a.step(.05).speed,0);
});
test('walking contact remains distance driven',()=>{
 const c=walkCycle(1.2);assert.equal(advanceWalk(0,0,c),0);
 assert.equal(footStep(.1,c).planted,true);assert.equal(footStep(.1,c).lift,0);
 assert.equal(footStep(.85,c).planted,false);
});
