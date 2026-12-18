import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { Vector3 } from 'three';
import { cameraArm, cameraBox, clampZoom, defaultZoom, zoomRange } from './camera.js';

test('zoom clamps and reaches close, default and overview distances continuously', () => {
  assert.equal(clampZoom(-2), 0);
  assert.equal(clampZoom(3), 1);
  assert.equal(zoomRange(0, 2, 10, 70), 2);
  assert.equal(zoomRange(defaultZoom, 2, 10, 70), 10);
  assert.equal(zoomRange(1, 2, 10, 70), 70);
  assert.ok(Math.abs(zoomRange(defaultZoom - .001, 2, 10, 70) - 10) < .025);
  assert.ok(Math.abs(zoomRange(defaultZoom + .001, 2, 10, 70) - 10) < .12);
});

test('camera retracts before the nearest obstructing wall, without shortening an unobstructed view', () => {
  const box = (x, z) => cameraBox({ x, z, width: 2, depth: 2, height: 3 });
  const arm = cameraArm([box(0, 7), box(0, 4)]);
  const origin = new Vector3(0, 1.5, 0);
  const result = new Vector3();
  assert.equal(arm(origin, new Vector3(0, 1.5, 10), result).z, 2.65);
  assert.deepEqual(arm(origin, new Vector3(0, 1.5, 2), result).toArray(), [0, 1.5, 2]);
  assert.deepEqual(arm(origin, new Vector3(8, 1.5, 10), result).toArray(), [8, 1.5, 10]);
});
