import assert from 'node:assert/strict';
import { test } from 'node:test';

import { length, pieces, tokens, written } from './edit.ts';

const text = (edit: Parameters<typeof pieces>[1]) => [...written(tokens, pieces(tokens, edit)).values()].join(' ');

test('the raw clip keeps every word', () => {
  assert.equal(
    text({ pauses: false, fillers: false }),
    'Um, you film. Clipnap, uh, cuts it, captions it and, you know, posts it.',
  );
});

test('the finished edit reads as a sentence and is shorter', () => {
  const left = pieces(tokens, { pauses: true, fillers: true });
  assert.equal(text({ pauses: true, fillers: true }), 'You film. Clipnap cuts it, captions it and posts it.');
  assert.ok(length(left) < length(pieces(tokens, { pauses: false, fillers: false })) / 2);
  left.reduce((end, piece) => (assert.equal(piece.from, end), piece.to), 0);
});

test('an edit that is half done only cuts what comes before', () => {
  const left = pieces(tokens, { pauses: true, fillers: true }, 4);
  assert.deepEqual(left.map(({ id }) => id).slice(0, 4), [2, 3, 4, 5]);
  assert.equal(length(left), length(pieces(tokens, { pauses: false, fillers: false })) - 520 - 1100);
});
