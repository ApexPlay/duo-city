import test from 'node:test';
import assert from 'node:assert/strict';
import { facing, isoFacing, isoPicture, isoRiver, mountainIso, picture, shaded, tilePicture } from '../src/art.js';
import { BUILDINGS } from '../src/game.js';
import { roadSide } from '../src/rotate.js';

// near is [up, right, down, left]: the roads that really touch the building.
test('a building faces a road below it, or on its right, and otherwise keeps its front', () => {
  assert.equal(facing([false, false, true, false]), 'front');
  assert.equal(facing([false, true, false, false]), 'side');
  assert.equal(facing([false, true, true, false]), 'front');
  assert.equal(facing([true, false, false, true]), 'front');
  assert.equal(facing([false, false, false, false]), 'front');
});

test('a building facing the right road is the mirror image, and only turns when it should', () => {
  const front = isoPicture('shop', undefined, 4, 'front').sprite;
  const side = isoPicture('shop', undefined, 4, 'side').sprite;
  assert.notEqual(front, side); // 2.5D draws the door on the other wall, not a mirror image
  assert.ok(tilePicture('house', undefined, 4, 'side').includes('scale(-1 1)'));
  assert.ok(picture('bank', undefined, 4, 'side').includes('scale(-1 1)'));
  assert.ok(!isoPicture('windmill', undefined, 4, 'side').sprite.includes('scale(-1 1)'));
  assert.ok(!isoPicture('farm', undefined, 4, 'side').sprite.includes('scale(-1 1)'));
  assert.equal(isoPicture('shop', undefined, 4, 'front').sprite, isoPicture('shop').sprite);
});

test('a mountain beside a road or building is drawn smaller', () => {
  assert.ok(mountainIso(3, true).includes('mountain-low'));
  assert.ok(!mountainIso(3).includes('mountain-low'));
});

test('in 2.5D the door is on the wall that faces the road', () => {
  // near is [up, right, down, left]; down is the lower-left edge, right the lower-right edge.
  assert.equal(isoFacing([false, false, true, false]), 'front');
  assert.equal(isoFacing([false, true, false, false]), 'side');
  assert.equal(isoFacing([false, true, true, false]), 'front');
  assert.equal(isoFacing([true, false, false, false]), 'up'); // A road behind the house: the path and fence show it.
  assert.equal(isoFacing([false, false, false, true]), 'left');
  assert.equal(isoFacing([false, false, false, false]), 'front');
  for (const type of ['house', 'apartment', 'shop', 'bank', 'school', 'library', 'clinic', 'factory']) {
    assert.notEqual(isoPicture(type, undefined, 4, 'front').sprite, isoPicture(type, undefined, 4, 'side').sprite, type);
  }
  assert.notEqual(isoPicture('house', undefined, 2).sprite, isoPicture('house', undefined, 8).sprite);
});

test('a building keeps facing the same road when the map is turned', () => {
  // The chosen road is picked in game directions (down, right, up, left), then turned with the camera.
  const near = [true, false, false, true]; // Roads above and to the left: up wins.
  assert.deepEqual([0, 1, 2, 3].map((turn) => isoFacing(near, turn)), ['up', 'side', 'front', 'left']);
  const corner = [false, true, true, false]; // Roads right and below: down wins at every turn.
  assert.deepEqual([0, 1, 2, 3].map((turn) => isoFacing(corner, turn)), ['front', 'left', 'up', 'side']);
  // The pick does not depend on the turn: the same game direction is meant each time.
  assert.equal(roadSide(corner), 2);
  assert.equal(roadSide([false, false, false, false]), 2);
});

test('a house with its road behind has a different picture, with a lamp at the end of the path', () => {
  const front = isoPicture('house', undefined, 4, 'front').sprite;
  const up = isoPicture('house', undefined, 4, 'up').sprite;
  assert.notEqual(up, front);
  assert.notEqual(up, isoPicture('house', undefined, 4, 'left').sprite);
  assert.ok(up.includes('#ffe6a0')); // The lamp.
});

const ISO_BUILDINGS = ['house', 'duplex', 'cafe', 'bandstand', 'lumbermill', 'apartment', 'shop', 'market', 'bank', 'farm', 'greenhouse', 'school', 'library', 'clinic', 'townhall', 'factory',
  'mine', 'deepmine', 'windmill', 'megaturbine', 'waterwheel', 'hydroplant'];
const FACES = ['front', 'side', 'up', 'left'];

test('in 2.5D the wall away from the light is 20 to 30% darker', () => {
  for (const wall of ['#f0dfae', '#cf8266', '#c24f3a']) {
    [1, 3, 5].forEach((i) => {
      const ratio = parseInt(shaded(wall).slice(i, i + 2), 16) / parseInt(wall.slice(i, i + 2), 16);
      assert.ok(ratio >= 0.7 && ratio <= 0.8, `${wall} ${ratio}`);
    });
  }
});

test('every 2.5D building casts the same shadow and has a dark line at its foot, whichever way it faces', () => {
  for (const type of ISO_BUILDINGS) {
    for (const face of ['front', 'side', 'up', 'left']) {
      const { sprite } = isoPicture(type, undefined, 4, face);
      assert.ok(sprite.includes('class="cast-shadow" fill="rgba(30,35,30,.22)"'), `${type} ${face} shadow`);
      assert.ok(sprite.includes('class="wall-foot"'), `${type} ${face} foot`);
      assert.ok(!sprite.includes('NaN') && !sprite.includes('undefined'), `${type} ${face} numbers`);
    }
  }
});

test('the barn and the greenhouse turn their doors to the road in 2.5D', () => {
  for (const type of ['farm', 'greenhouse']) {
    assert.notEqual(isoPicture(type, undefined, 4, 'front').sprite, isoPicture(type, undefined, 4, 'side').sprite, type);
  }
});

test('the mines and windmills look different for a road on each side in 2.5D', () => {
  for (const type of ['mine', 'deepmine', 'windmill', 'megaturbine']) {
    assert.equal(new Set(FACES.map((face) => isoPicture(type, undefined, 4, face).sprite)).size, 4, type);
  }
});

test('every building that can be placed has its own 2.5D drawing, not the flat picture', () => {
  for (const type of Object.keys(BUILDINGS).filter((t) => t !== 'road' && t !== 'park' && t !== 'grandpark')) {
    assert.ok(ISO_BUILDINGS.includes(type), type);
    assert.ok(isoPicture(type).sprite.includes('class="cast-shadow"'), type);
  }
});

test('the wheel of a mill stands on the river side, whichever way the map is turned and the road lies', () => {
  const east = [false, false, false, true]; // On the east bank the river is to the left.
  const west = [false, true, false, false];
  assert.deepEqual([0, 1, 2, 3].map((turn) => isoRiver(west, turn)), ['side', 'front', 'left', 'up']);
  assert.deepEqual([0, 1, 2, 3].map((turn) => isoRiver(east, turn)), ['left', 'up', 'side', 'front']);
  // Where the hub is on screen: right or left of the middle of the tile, and in front of it or behind.
  const hub = (sprite) => {
    const [, x, y] = sprite.match(/<g transform="matrix\(1 -?0?\.5 0 1 ([-\d.]+) ([-\d.]+)\)"><g class="rotor rotor-wheel">/);
    return [Math.sign(x - 20), Number(y)];
  };
  for (const type of ['waterwheel', 'hydroplant']) {
    for (const face of FACES) {
      const at = Object.fromEntries(FACES.map((river) => [river, hub(isoPicture(type, undefined, 4, face, river).sprite)]));
      assert.deepEqual(FACES.map((river) => at[river][0]), [-1, 1, 1, -1], `${type} ${face}`);
      assert.ok(at.front[1] > at.up[1] && at.side[1] > at.left[1], `${type} ${face}`);
      for (const river of FACES) {
        const { sprite } = isoPicture(type, undefined, 4, face, river);
        assert.ok(sprite.includes('class="cast-shadow"') && sprite.includes('class="wall-foot"') && !/NaN|undefined/.test(sprite), `${type} ${face} ${river}`);
      }
    }
  }
});

test('sails, blades and wheels spin about their own hub in 2.5D', () => {
  // The rotor is drawn around 0,0 of an upright group, with its hub cap next to it at the same point.
  for (const [type, count] of [['windmill', 1], ['megaturbine', 2], ['waterwheel', 1], ['hydroplant', 1]]) {
    for (const face of FACES) {
      const { sprite } = isoPicture(type, undefined, 4, face);
      assert.equal(sprite.match(/<g class="rotor/g).length, count, `${type} ${face}`);
      assert.ok(!/class="(blades|wheel|mill)"/.test(sprite), type); // Those turn about a fixed point of the flat drawing.
    }
  }
  // The flat map keeps its own drawing.
  assert.ok(picture('windmill').includes('class="blades"'));
  assert.ok(picture('waterwheel').includes('class="wheel"'));
});

test('every building shows its owner, but never by the colour of its roof', () => {
  for (const type of ISO_BUILDINGS) {
    for (const [name, art] of [['flat', picture(type)], ['2.5D', isoPicture(type).sprite]]) {
      assert.ok(art.includes('var(--city)'), `${name} ${type} owner`);
      for (const [roof] of art.matchAll(/<path class="roof"[^>]*>/g)) assert.ok(!roof.includes('var(--city'), `${name} ${type} roof`);
    }
  }
});

test('houses come in four coats of paint, in both views', () => {
  for (const make of [(coat) => isoPicture('house', undefined, 4, 'front', 'side', coat).sprite, (coat) => tilePicture('house', undefined, 4, 'front', undefined, coat)]) {
    assert.equal(new Set([0, 1, 2, 3].map(make)).size, 4);
    assert.equal(make(2), make(2));
  }
});

test('the look of a house comes from its tile: the same every time, and never the paint of the house beside it', async () => {
  const { houseCoat } = await import('../src/art.js');
  const seen = new Set();
  for (let row = 0; row < 20; row++) for (let col = 0; col < 20; col++) {
    const coat = houseCoat(col, row);
    seen.add(coat);
    assert.equal(coat, houseCoat(col, row));
    assert.notEqual(coat & 3, houseCoat(col + 1, row) & 3);
    assert.notEqual(coat & 3, houseCoat(col, row + 1) & 3);
  }
  assert.equal(seen.size, 32);
  for (const coat of seen) for (const people of [2, 4, 6, 8]) for (const face of ['front', 'side', 'up', 'left']) {
    const art = isoPicture('house', undefined, people, face, 'side', coat).sprite + tilePicture('house', undefined, people, face, undefined, coat);
    assert.doesNotMatch(art, /NaN|undefined/);
    assert.equal(art.match(/chimney-puff/g).length, 2);
  }
});
