import test from 'node:test';
import assert from 'node:assert/strict';
import { covers } from './studs.js';

test('studs stay clear of rotated paths and round plazas', () => {
  const path = { x: 0, z: 0, sx: 2, sz: 10, yaw: Math.PI / 2 };
  assert.ok(covers(path, 4, 0));
  assert.equal(covers(path, 0, 4), false);
  const plaza = { x: 5, z: 5, sx: 3, sz: 1, yaw: 0, round: true };
  assert.ok(covers(plaza, 7.5, 5));
  assert.equal(covers(plaza, 5, 6.5), false);
  assert.ok(covers(plaza, 5, 6.2, .5));
});
