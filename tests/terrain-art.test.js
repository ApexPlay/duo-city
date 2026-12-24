import test from 'node:test';
import assert from 'node:assert/strict';
import { plants, plantsIso, rand } from '../src/art.js';

test('seeded art random numbers repeat and stay in range', () => {
  assert.equal(rand(5, 2, 3), rand(5, 2, 3));
  for (let i = 0; i < 200; i++) assert.ok(rand(i, 1) >= 0 && rand(i, 1) < 1);
});

test('trees differ from tile to tile but draw the same way twice', () => {
  assert.equal(plants('trees', 10), plants('trees', 10));
  assert.notEqual(plants('trees', 10), plants('trees', 12));
  assert.notEqual(plantsIso('pines', 10), plantsIso('pines', 12));
  assert.match(plants('trees', 10), /rgba\(30,35,30,\.22\)/);
});

test('tree size stays between 0.75 and 1.2 times', () => {
  for (let i = 0; i < 100; i++) {
    for (const m of plants('trees', i).matchAll(/scale\(([\d.]+)\)/g)) {
      assert.ok(m[1] >= 0.75 && m[1] <= 1.2, m[1]);
    }
  }
});

test('props on bare land and mountains are seeded, so they draw the same way twice', async () => {
  const { meadowIso, meadow, mountainPicture } = await import('../src/art.js');
  assert.equal(meadowIso(30), meadowIso(30));
  assert.ok([...Array(60).keys()].some((i) => meadow(i) !== ''));
  assert.notEqual(new Set([...Array(40).keys()].map((i) => mountainPicture(i))).size, 1);
});

test('scenery beside roads and buildings is quiet: smaller plants and no props', async () => {
  const { meadow, meadowIso, picture } = await import('../src/art.js');
  const count = (svg) => svg.split('<').length;
  for (let i = 0; i < 300; i++) {
    assert.equal(meadow(i, true) + meadowIso(i, true), '');
    for (const kind of ['trees', 'pines', 'flowers']) assert.ok(count(plantsIso(kind, i, true)) <= count(plantsIso(kind, i)), `${kind} ${i}`);
  }
  assert.ok(picture('road').includes('var(--road'));
});

test('trees on bare land gather in woods and leave most of the map open', async () => {
  const { meadow } = await import('../src/art.js');
  const { COLS, ROWS } = await import('../src/game.js');
  const wooded = [...Array(COLS * ROWS).keys()].filter((i) => meadow(i).includes('--pine-mid') || meadow(i).includes('scale('));
  assert.ok(wooded.length > 100 && wooded.length < COLS * ROWS * .2, String(wooded.length));
  const near = wooded.filter((i) => [1, -1, COLS, -COLS].some((d) => wooded.includes(i + d)));
  assert.ok(near.length > wooded.length * .7, 'most wooded tiles touch another one');
});

test('every road shape is drawn without broken numbers, and lamps stand on straight roads only', async () => {
  const { lampIso, picture, bridgeDeck, bridgeIso } = await import('../src/art.js');
  for (let bits = 0; bits < 16; bits++) {
    const links = [1, 2, 4, 8].map((b) => Boolean(bits & b));
    assert.doesNotMatch(picture('road', links), /NaN|undefined/);
    assert.equal(lampIso(links) !== '', bits === 5 || bits === 10, `links ${links}`);
  }
  assert.doesNotMatch(bridgeDeck() + bridgeIso().under + bridgeIso().over, /NaN|undefined/);
});

test('flowers and mushrooms are marked so winter can hide them', async () => {
  const { readFile } = await import('node:fs/promises');
  const css = await readFile(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(css, /\[data-season="winter"\] \.bloom \{ display: none; \}/);
  for (let i = 0; i < 60; i++) assert.match(plantsIso('flowers', i), /class="bloom"/);
});
