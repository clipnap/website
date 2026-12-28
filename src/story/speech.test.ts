import assert from 'node:assert/strict';
import { test } from 'node:test';

import { caption, hour, lasts, speech } from './speech.ts';
import { topics } from './texts.ts';

test('every idea is told with slips, and cutting them leaves the idea itself', () => {
  for (const { ideas } of topics)
    for (const { hook, body } of ideas) {
      const said = speech(`${hook} ${body}`);
      const left = said.filter(({ out }) => !out);
      assert.equal(left.map(({ text }) => text).join(' '), `${hook} ${body}`);
      assert.ok(said.some(({ out }) => out === 'filler') && said.some(({ out }) => out === 'pause'));
      assert.ok(Number(lasts(left)) < Number(lasts(said)));
      assert.ok(!said.at(-1)!.out);
    }
});

test('captions come three words at a time', () => {
  const said = speech('One two three four');
  assert.deepEqual(caption(said, 1), ['One', 'two']);
  assert.deepEqual(caption(said, 3), ['three']);
});

test('times of day', () => {
  assert.deepEqual([0, 540, 720, 1170].map(hour), ['12 AM', '9 AM', '12 PM', '7:30 PM']);
});
