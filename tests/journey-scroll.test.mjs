import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dampScroll, directionalAnchor, journeyPath, wheelTravel } from '../utils/journeyScroll.js';

test('wheel travel uses the dominant axis and normalizes pixel, line and page deltas', () => {
  assert.equal(wheelTravel(0, 16, 0, 900), wheelTravel(0, 1, 1, 900));
  assert.equal(wheelTravel(-48, 8, 0, 900), wheelTravel(0, -48, 0, 900));
  assert.equal(wheelTravel(0, 120, 0, 900), 120 / 900);
  assert.equal(wheelTravel(0, 1, 2, 900), 1);
  assert.equal(wheelTravel(0, -10000, 0, 844), -1);
});

test('scroll damping has the same response at different frame rates and reverses without overshoot', () => {
  const target = 1;
  const afterOneFrame = dampScroll(0, target, 1000 / 60);
  assert.ok(afterOneFrame > 0.11 && afterOneFrame < 0.12);
  const afterThreeFrames = Array.from({ length: 3 }).reduce(position => dampScroll(position, target, 1000 / 60), 0);
  assert.ok(Math.abs(afterThreeFrames - dampScroll(0, target, 50)) < 1e-12);
  const reversed = dampScroll(afterThreeFrames, 0, 50);
  assert.ok(reversed > 0 && reversed < afterThreeFrames);
});

test('directional settling keeps an existing anchor and limits a new burst to its neighbor', () => {
  assert.equal(directionalAnchor(1.32, 1), 2);
  assert.equal(directionalAnchor(1.32, -1), 1);
  assert.equal(directionalAnchor(2.999, 1), 3);
  assert.equal(directionalAnchor(1, 1, true), 2);
  assert.equal(directionalAnchor(1, -1, true), 0);
  assert.equal(directionalAnchor(0, -1, true), 0);
  assert.equal(directionalAnchor(3, 1, true), 3);
});

test('every segment exits at its nearest edge and enters on the destination side', () => {
  const margin = 0.16;
  const anchors = [0.77, 0.23, 0.77, 0.23];
  for (const [progress, anchor] of anchors.entries()) {
    assert.ok(Math.abs(journeyPath(progress, margin).x - anchor) < 1e-9);
  }

  for (let i = 0; i < anchors.length - 1; i++) {
    const heading = i % 2 === 0 ? 1 : -1;
    const outgoing = journeyPath(i + 0.4999, margin);
    const incoming = journeyPath(i + 0.5001, margin);
    assert.equal(outgoing.heading, heading);
    assert.equal(incoming.heading, heading);
    assert.ok(heading > 0 ? outgoing.x > 1 && incoming.x < 0 : outgoing.x < 0 && incoming.x > 1);
    assert.ok(incoming.distance > outgoing.distance && incoming.distance - outgoing.distance < 0.001);

    for (let sample = 1; sample < 100; sample++) {
      const phase = sample / 100;
      const { x } = journeyPath(i + phase, margin);
      const onDeparture = phase < 0.5;
      const anchor = anchors[onDeparture ? i : i + 1];
      assert.ok(anchor > 0.5 ? x >= anchor : x <= anchor);
    }
  }
});
