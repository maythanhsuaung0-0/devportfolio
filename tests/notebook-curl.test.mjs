import assert from 'node:assert/strict';
import { test } from 'node:test';
import { paperCurlFrame } from '../utils/notebookCurl.js';

const width = 550;
const height = 610;

function vertex(strip, x, y) {
  const m = strip.matrix;
  return [m[0] * x + m[4] * y + m[12], m[1] * x + m[5] * y + m[13], m[2] * x + m[6] * y + m[14]];
}

test('the page starts flat and lands flat on the other side of the spine', () => {
  const start = paperCurlFrame(width, height, 0).strips;
  const end = paperCurlFrame(width, height, 1).strips;
  assert.equal(start.length, 1);
  assert.equal(end.length, 1);
  assert.deepEqual(vertex(start[0], width, height), [width, height, 0]);
  const landing = vertex(end[0], width, height);
  assert.ok(Math.abs(landing[0] + width) < .00001);
  assert.ok(Math.abs(landing[2]) < .00001);
  assert.equal(end[0].back, true);
});

test('the lower corner curls while the bound edge remains stationary', () => {
  const frame = paperCurlFrame(width, height, .23);
  const bound = frame.strips[0];
  const corner = frame.strips.at(-1);
  const top = frame.strips.find(strip => strip.polygon.some(([x, y]) => x === width && y === 0));
  assert.deepEqual(vertex(bound, 0, 0), [0, 0, 0]);
  assert.deepEqual(vertex(bound, 0, height), [0, height, 0]);
  assert.ok(vertex(corner, width, height)[2] > vertex(top, width, 0)[2] + 30);
  assert.ok(frame.strips.some(strip => strip.back) && frame.strips.some(strip => !strip.back));
  assert.ok(frame.shadowOpacity > 0);
});

test('neighboring paper strips meet at their shared fold boundary', () => {
  const frame = paperCurlFrame(width, height, .37);
  for (let i = 1; i < frame.strips.length; i++) {
    const before = frame.strips[i - 1];
    const after = frame.strips[i];
    const boundary = before.polygon.map(([x, y]) => {
      const a = vertex(before, x, y);
      const b = vertex(after, x, y);
      return Math.hypot(...a.map((value, axis) => value - b[axis]));
    });
    assert.ok(Math.min(...boundary) < .6);
  }
});

test('the compact view keeps a simple turn', () => {
  const frame = paperCurlFrame(350, 530, .5, true);
  assert.equal(frame.strips.length, 1);
  assert.deepEqual(vertex(frame.strips[0], 0, 200), [0, 200, 0]);
});
