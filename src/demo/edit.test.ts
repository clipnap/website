import assert from 'node:assert/strict';
import { test } from 'node:test';

import { length, pieces, tokens, written } from './edit.ts';

const text = (edit: Parameters<typeof pieces>[1]) => [...written(tokens, pieces(tokens, edit)).values()].join(' ');

test('the raw clip keeps every word', () => {
  assert.equal(
    text({ pauses: false, fillers: false, byHand: [] }),
    'Um, you film. Clipnap, uh, cuts it, captions it and, you know, posts it.',
  );
});

test('the finished edit reads as a sentence and is shorter', () => {
  const left = pieces(tokens, { pauses: true, fillers: true, byHand: [] });
  assert.equal(text({ pauses: true, fillers: true, byHand: [] }), 'You film. Clipnap cuts it, captions it and posts it.');
  assert.ok(length(left) < length(pieces(tokens, { pauses: false, fillers: false, byHand: [] })) / 2);
  left.reduce((end, piece) => (assert.equal(piece.from, end), piece.to), 0);
});

test('cutting everything by hand leaves an empty clip', () => {
  const left = pieces(tokens, { pauses: false, fillers: false, byHand: tokens.map((_, id) => id) });
  assert.equal(length(left), 0);
  assert.equal(written(tokens, left).size, 0);
});
