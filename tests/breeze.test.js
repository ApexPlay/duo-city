import test from 'node:test';
import assert from 'node:assert/strict';
import { breezeParticles, breezeOn, windGain, breezeHtml, BREEZE_COUNT } from '../src/breeze.js';

test('breeze has a handful of particles, kinds follow the season', () => {
  assert.equal(breezeParticles('autumn').length, BREEZE_COUNT);
  assert.ok(BREEZE_COUNT >= 6 && BREEZE_COUNT <= 10);
  assert.equal(breezeParticles('winter')[0].kind, 'fleck');
  assert.equal(breezeParticles('spring')[0].kind, 'petal');
  assert.equal(breezeParticles('autumn')[0].kind, 'leaf');
  assert.equal(breezeParticles('summer')[0].kind, 'leaf-green');
  assert.deepEqual(breezeParticles('autumn'), breezeParticles('autumn'));
  for (const p of breezeParticles('spring')) assert.ok(p.top >= 0 && p.top <= 100 && p.dur >= 20 && p.delay <= 0);
});

test('breeze and wind sound only run in a visible, started game', () => {
  assert.equal(breezeOn({ inGame: true, hidden: false }), true);
  assert.equal(breezeOn({ inGame: false, hidden: false }), false);
  assert.equal(breezeOn({ inGame: true, hidden: true }), false);
  assert.equal(breezeOn({ inGame: true, hidden: false, far: true }), false);
  assert.equal(windGain({ muted: false, inGame: true, hidden: false }), 0.04);
  assert.equal(windGain({ muted: true, inGame: true, hidden: false }), 0);
  assert.equal(windGain({ muted: false, inGame: false, hidden: false }), 0);
  assert.equal(windGain({ muted: false, inGame: true, hidden: true }), 0);
  assert.match(breezeHtml('winter'), /class="bz fleck"/);
});

test('winter is snowfall: 16 flakes spread across the screen and no wind streaks', () => {
  const html = breezeHtml('winter');
  assert.equal(html.match(/class="bz fleck"/g).length, 16);
  assert.equal(new Set(html.match(/left:\d+%/g)).size, 16);
  assert.doesNotMatch(html, /bz-streak/);
});
