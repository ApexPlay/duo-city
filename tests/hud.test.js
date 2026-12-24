import test from 'node:test';
import assert from 'node:assert/strict';
import { DEMAND_NOTES, demandHint, demandMood, shortClock } from '../src/hud.js';

test('demandMood changes at the marks drawn on the bars', () => {
  assert.deepEqual([15, 49, 50, 84, 85, 100].map(demandMood), ['low', 'low', 'fine', 'fine', 'high', 'high']);
  for (const value of [15, 50, 100]) assert.ok(DEMAND_NOTES[demandMood(value)]);
});

test('demandHint names all three kinds in words', () => {
  assert.equal(demandHint({ homes: 15, shops: 100, factories: 60 }), 'Homes low, Shops high, Factories about right');
});

test('shortClock counts only while the timer runs', () => {
  const clock = { over: false, paused: false, held: false, seconds: 42 };
  assert.equal(shortClock(clock), '42s');
  assert.equal(shortClock({ ...clock, held: true }), '');
  assert.equal(shortClock({ ...clock, paused: true }), 'Paused');
  assert.equal(shortClock({ ...clock, over: true, paused: true }), '');
});
