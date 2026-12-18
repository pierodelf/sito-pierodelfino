import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { Group, PerspectiveCamera } from 'three';
import { scenicMarkers, sharkWater, walkable, wreckLookout, wrecks } from './island.js';
import { makeSharks, sharkRoutes, swim } from './sharks.js';

test('shark routes stay clear of land, harbour and walkways, including the body and wake', () => {
  const pose = {};
  for (const route of sharkRoutes) {
    let dives = false, surfaces = false;
    for (let i = 0; i < 720; i++) {
      swim(route, i / 720 * Math.PI * 2 / route.speed, pose);
      for (const offset of [-2, 0, 1.5]) {
        assert.ok(sharkWater(pose.x + offset * Math.sin(pose.yaw), pose.z + offset * Math.cos(pose.yaw)));
      }
      dives ||= pose.y < -.52;
      surfaces ||= pose.y + .72 > -.19;
      assert.ok(pose.y + .277 < -.251, 'the top of the trunk stays below the wave trough');
    }
    assert.ok(dives && surfaces);
  }
});

test('shark animation omits off-camera routes and keeps the same pose when ambient time is frozen', () => {
  const scene = new Group();
  const update = makeSharks(scene);
  const route = sharkRoutes[0];
  const camera = new PerspectiveCamera(45, 1, .1, 260);
  camera.position.set(route.x, 3, route.z + 16);
  camera.lookAt(route.x, 0, route.z);
  update(2, camera);
  const [body, distant, wake] = scene.children;
  assert.ok(body.count > 0 && body.count < sharkRoutes.length);
  assert.equal(wake.count, body.count + distant.count);
  assert.ok(body.geometry.attributes.position.count > distant.geometry.attributes.position.count);
  const matrix = body.instanceMatrix.array.slice(0, 16);
  update(2, camera);
  assert.deepEqual(body.instanceMatrix.array.slice(0, 16), matrix);
  update(3, camera);
  assert.notDeepEqual(body.instanceMatrix.array.slice(0, 16), matrix);
  camera.lookAt(route.x, 25, route.z + 40);
  update(3, camera);
  assert.equal(body.count, 0);
  assert.equal(distant.count, 0);
});

test('each wreck is marked and the stranded boat does not block its approach', () => {
  assert.ok(wrecks.every(wreck => scenicMarkers.some(marker => marker.id === wreck.id && marker.symbol === 'R')));
  assert.ok(walkable(wreckLookout.x, wreckLookout.z));
  const boat = wrecks.find(wreck => wreck.id === 'beach');
  assert.equal(walkable(boat.x, boat.z), false);
  assert.ok(walkable(boat.x - 3, boat.z));
});
