import test from 'node:test';
import assert from 'node:assert/strict';
import { resolutionController, sceneQuality } from './quality.js';

test('quality distinguishes handhelds, resource-constrained tablets and desktop', () => {
  const capable = { compact: true, width: 900, height: 700, threads: 8, memory: 8, dpr: 3 };
  assert.equal(sceneQuality(capable).ceiling, 1.5);
  assert.equal(sceneQuality({ ...capable, height: 390 }).low, true);
  assert.equal(sceneQuality({ ...capable, threads: 4 }).low, true);
  assert.equal(sceneQuality({ ...capable, memory: 4 }).low, true);
  assert.equal(sceneQuality({ ...capable, compact: false, threads: 2 }).low, false);
  assert.equal(sceneQuality({ ...capable, dpr: .7 }).floor, .7);
});

test('resolution shrinks under load, ignores pauses and recovers gradually', () => {
  const { sample, reset } = resolutionController({ compact: true, floor: .65, ceiling: 1.25 });
  const run = (count, ms) => Array.from({ length: count }, () => sample(ms)).at(-1);
  assert.equal(run(50, 380), 1.25);
  assert.equal(run(24, 50), 1.1);
  assert.equal(run(72, 50), .65);
  run(108, 100 / 3);
  reset();
  assert.equal(run(90, 100 / 3), .65);
  assert.ok(run(144, 100 / 3) > .65);
  assert.equal(run(1200, 100 / 3), 1.25);
});
