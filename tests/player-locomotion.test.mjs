import assert from 'node:assert/strict';
import { test } from 'node:test';
import { movementSpeed, steer, turnToward } from '../shared/player-locomotion.mjs';
import { directionPunch } from '../shared/touch-controls.mjs';

test('analog speed rises smoothly and only a strong sprint input adds running speed', () => {
  const sample = amount => movementSpeed(amount, { sprint: true });
  assert.equal(sample(0), 0);
  assert.ok(sample(.35) < sample(.7) && sample(.7) < sample(1));
  assert.ok(Math.abs(sample(.72001) - sample(.71999)) < .001);
  assert.ok(movementSpeed(1, { stairs: true, sprint: true }) < sample(1));
});

test('velocity is camera-relative and converges consistently across timesteps', () => {
  const results = [30, 60, 120].map(hz => {
    const velocity = { x: 0, z: 0 };
    for (let i = 0; i < hz; i++) steer(velocity, { x: 0, y: -1 }, Math.PI / 2, 1 / hz, {});
    return velocity;
  });
  assert.ok(results[0].x < -8 && Math.abs(results[0].z) < .001);
  assert.ok(Math.abs(results[0].x - results[2].x) < .001);
  assert.ok(turnToward(Math.PI - .04, -Math.PI + .04, .016) > Math.PI - .04);
});

test('directional attack maps forward, diagonal, lateral and down to unique attacks', () => {
  assert.equal(directionPunch(0, -1), 'jab');
  assert.equal(directionPunch(.5, -1), 'cross');
  assert.equal(directionPunch(-1, 0), 'hook');
  assert.equal(directionPunch(0, 1), 'uppercut');
});


test('one analog joystick covers walking and running without a sprint button', () => {
  const speed = amount => movementSpeed(amount, {analogRun:true});
  assert.equal(speed(0),0);
  assert.ok(speed(.35)<speed(.62));
  assert.equal(speed(.62),5);
  assert.ok(speed(.8)>speed(.62));
  assert.ok(speed(1)>14);
  assert.ok(movementSpeed(1,{analogRun:true,boxing:true})<5);
  assert.ok(movementSpeed(1,{analogRun:true,stairs:true})<5);
});
test('a released stick brakes quickly and reversing direction transfers weight promptly',()=>{
 for(const hz of [30,60,120]){
  const v={x:0,z:14.8};
  for(let frame=0;frame<hz/6;frame++) steer(v,{x:0,y:0},0,1/hz,{});
  assert.ok(v.z<.15);
  v.z=4;
  for(let frame=0;frame<hz/12;frame++) steer(v,{x:0,y:-1},0,1/hz,{boxing:true});
  assert.ok(v.z< -3);
 }
});
