import assert from 'node:assert/strict';
import { test } from 'node:test';

import { isNew, nextStop, type Push } from './snap.ts';

test('one swipe with its long tail is one scroll', () => {
  const swipe = [4, 18, 60, 90, 70, 52, 40, 31, 24, 18, 14, 11, 8, 6, 5, 4, 3, 3, 2, 2, 1, 1].map((size, index): Push => ({ at: 1000 + index * 16, size }));
  const tail = swipe.slice(4);
  assert.ok(isNew(swipe[0], { at: 0, size: 0 }));
  assert.ok(tail.every((push, index) => !isNew(push, swipe[index + 3])));
});
test('a pause or a harder push is a new scroll', () => {
  assert.ok(isNew({ at: 1200, size: 100 }, { at: 1000, size: 100 }));
  assert.ok(isNew({ at: 1016, size: 30 }, { at: 1000, size: 5 }));
  assert.ok(!isNew({ at: 1300, size: 1 }, { at: 1000, size: 1 }));
  assert.ok(!isNew({ at: 1040, size: 100 }, { at: 1000, size: 100 }));
});
test('the next stop in both directions', () => {
  const stops = [0, 700, 1400];
  assert.equal(nextStop(700, stops, true), 1400);
  assert.equal(nextStop(701, stops, false), 0);
  assert.equal(nextStop(900, stops, false), 700);
  assert.equal(nextStop(0, stops, false), undefined);
  assert.equal(nextStop(1400, stops, true), undefined);
});
