import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Boxing, gloveContact } from '../suite-2021-boxing.mjs';

test('a swept glove can hit at reach and misses outside the bag radius or height', () => {
  const bag = { x: 0, y: 4, z: 0 };
  const start = { x: 0, y: 4, z: 2 };
  assert.equal(gloveContact(start, { x: 0, y: 4, z: -2 }, bag, 1, 2), true);
  assert.equal(gloveContact(start, { x: 0, y: 4, z: 1.5 }, bag, 1, 2), false);
  assert.equal(gloveContact({ ...start, y: 7 }, { x: 0, y: 7, z: 0 }, bag, 1, 2), false);
});

test('boxing buffers one follow-up during recovery and mirrors the lead hand', () => {
  const boxing = new Boxing();
  boxing.stance = 'southpaw';
  boxing.punch('jab');
  assert.equal(boxing.strike.side, 1);
  boxing.punch('cross');
  assert.equal(boxing.queued, null);
  boxing.advance(.15);
  boxing.punch('cross');
  boxing.advance(.2);
  assert.equal(boxing.strike.side, 0);
  assert.equal(boxing.strike.time, 0);
  boxing.reset();
  assert.equal(boxing.strike, null);
});
