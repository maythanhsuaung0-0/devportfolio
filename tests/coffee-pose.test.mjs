import assert from 'node:assert/strict';
import { test } from 'node:test';
import { coffeePose } from '../utils/coffeePose.js';

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

test('coffee reach keeps both arm segments fixed and each hip on the torso', () => {
  for (let time = 0; time <= 3300; time += 10) {
    const { shoulder, elbow, hand, pivot, leftHip, rightHip } = coffeePose(time);
    assert.ok(Math.abs(distance(shoulder, elbow) - 24) < 1e-8);
    assert.ok(Math.abs(distance(elbow, hand) - 24) < 1e-8);
    assert.ok(Math.abs(distance(leftHip, pivot) - 21) < 1e-8);
    assert.ok(Math.abs(distance(rightHip, pivot) - 17) < 1e-8);
  }
  const leaning = coffeePose(1700);
  assert.ok(leaning.leftHip.y < leaning.pivot.y && leaning.rightHip.y > leaning.pivot.y);
});

test('mug stays on the table until pickup and follows the hand through the wink', () => {
  const onTable = { x: 228, y: 141 };
  assert.deepEqual(coffeePose(0).cup, onTable);
  assert.deepEqual(coffeePose(1699).cup, onTable);
  assert.deepEqual(coffeePose(1700).cup, onTable);
  for (let time = 1700; time <= 3300; time += 10) {
    const { hand, cup } = coffeePose(time);
    assert.ok(Math.abs(cup.x - hand.x - 23) < 1e-8);
    assert.equal(cup.y, hand.y);
  }
  assert.equal(coffeePose(2800).lean, 0);
  assert.equal(coffeePose(2800).wink, true);
  assert.equal(coffeePose(3270).wink, false);
});
