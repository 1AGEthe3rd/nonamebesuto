import test from 'node:test';
import assert from 'node:assert/strict';
import {pages,snap} from '../besuto-columns.mjs';
test('one triplet per page and deliberate vertical swipe only',()=>{
 for(const page of pages)assert.equal(page.length,3);
 assert.ok(!pages.flat().includes("Spar"));
 assert.equal(snap(1,14,180),1);
 assert.equal(snap(1,55,180,56),1);
 assert.equal(snap(1,52,180),0);
 assert.equal(snap(0,51,180),0);
 assert.equal(snap(1,-200,180),2);
 assert.equal(snap(4,-80,180),4);
});
