import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bindingOffset, bookTurnFrame, createBookTurn, turnedLeaves } from '../utils/notebookBook.js';

test('the cover opens directly onto the first written spread', () => {
  const motion = createBookTurn(-1, 0);
  assert.equal(motion.leaves.length, 1);
  assert.deepEqual(bookTurnFrame(motion, 0, 6), Array(6).fill(0));
  const early = bookTurnFrame(motion, 350, 6);
  assert.ok(early[0] > 0 && early[0] < 1);
  assert.ok(early.slice(1).every(value => value === 0));
  assert.ok(bindingOffset(.6) > -50 && bindingOffset(.6) < 0);
  assert.deepEqual(bookTurnFrame(motion, motion.duration, 6), [1,0,0,0,0,0]);
  assert.equal(bindingOffset(1), 0);
});

test('chapter navigation turns every intervening leaf and reverses the same timeline', () => {
  const forward = createBookTurn(0, 5);
  const backward = createBookTurn(5, 0);
  assert.equal(forward.leaves.length, 5);
  assert.deepEqual(forward.leaves, backward.leaves);
  assert.equal(turnedLeaves(5), 6);
  for (const time of [0, 100, 400, 800, forward.duration]) {
    assert.deepEqual(bookTurnFrame(forward, time, 6), bookTurnFrame(backward, backward.duration - time, 6));
  }
});

test('closing from the last spread reverses the full opening fan and settles one closed stack', () => {
  const opening = createBookTurn(-1, 5);
  const closing = createBookTurn(5, -1);
  assert.equal(closing.leaves.length, 6);
  assert.deepEqual(closing.leaves, opening.leaves);
  assert.deepEqual(bookTurnFrame(closing, 0, 6), Array(6).fill(1));
  assert.deepEqual(bookTurnFrame(closing, closing.duration, 6), Array(6).fill(0));
});
