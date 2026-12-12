import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BagRound} from '../besuto-round.mjs';
test('counts only distinct actual strikes and contacts',()=>{
 const r=new BagRound();const a={},b={},c={};
 r.start();r.attempt(a);r.attempt(a);r.contact(b);r.contact(a);r.contact(a);
 r.attempt(b);r.attempt(c);r.contact(c);
 assert.deepEqual([r.hits,r.attempts,r.score,r.streak,r.snapshot().accuracy],[2,3,20,1,67]);
});
test('completion stores best and ignores subsequent hits',()=>{
 const data=new Map();const r=new BagRound({duration:1,storage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}});
 r.start();const a={},b={};r.attempt(a);r.contact(a);r.attempt(b);r.contact(b);
 for(let i=0;i<10;i++)r.advance(.1);
 assert.equal(r.status,'complete');assert.equal(r.score,22);assert.equal(r.best,22);
 const c={};r.attempt(c);r.contact(c);assert.equal(r.score,22);
 r.start();assert.equal(r.score,0);assert.equal(r.best,22);
 r.cancel();assert.equal(r.status,'idle');
});
