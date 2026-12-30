import test from 'node:test';
import assert from 'node:assert/strict';
import { brickNear, goldBricks, landing, openProgress, placeName, travelStops } from './adventure.js';
import { spawn, walkable } from './island.js';

function memory(initial) {
  const data = new Map(initial);
  return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
}

function reachable() {
  const step = .4, seen = new Set(), queue = [[0, Math.round(spawn.z / step)]];
  while (queue.length) {
    const [i, j] = queue.pop();
    const key = `${i},${j}`;
    if (seen.has(key) || !walkable(i * step, j * step)) continue;
    seen.add(key);
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]);
  }
  return Array.from(seen, key => key.split(',').map(value => value * step));
}
const ground = reachable();
const canReach = ({ x, z }, reach) => ground.some(([a, b]) => Math.hypot(a - x, b - z) < reach);

test('every golden brick can be collected on foot', () => {
  for (const brick of goldBricks) assert.ok(canReach(brick, .8), JSON.stringify(brick));
});

test('fast travel lands on ground connected to the rest of the island', () => {
  for (const stop of travelStops) {
    const spot = landing(stop.key);
    assert.ok(spot && walkable(spot.x, spot.z) && canReach(spot, .5), stop.key);
  }
  assert.equal(landing('altrove'), undefined);
});

test('a collected brick is not offered again', () => {
  assert.equal(brickNear(goldBricks[2].x, goldBricks[2].z, new Set()), 2);
  assert.equal(brickNear(goldBricks[2].x, goldBricks[2].z, new Set([2])), -1);
});

test('progress survives a reload and can be restarted', () => {
  const storage = memory();
  const first = openProgress(() => storage);
  assert.ok(first.collect(3));
  assert.equal(first.collect(3), false);
  assert.ok(first.visit('servizi'));
  assert.equal(first.visit('taverna'), false);
  const second = openProgress(() => storage);
  assert.deepEqual([...second.bricks], [3]);
  assert.deepEqual([...second.visited], ['servizi']);
  second.restart();
  assert.equal(openProgress(() => storage).bricks.size, 0);
});

test('damaged or blocked storage does not stop the game', () => {
  assert.equal(openProgress(() => memory([['pierodelfino.progress', '{']])).bricks.size, 0);
  assert.deepEqual([...openProgress(() => memory([['pierodelfino.progress', '{"bricks":[1,99,"x"],"visited":4}']])).bricks], [1]);
  assert.ok(openProgress(() => { throw new Error('blocked'); }).collect(0));
});

test('the location tag names the closest place', () => {
  assert.equal(placeName(8, 4), 'Portfolio');
  assert.equal(placeName(200, 200), 'Isola di Piero');
});
