import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { Group, PerspectiveCamera, Vector3 } from 'three';
import { makeVillagers } from './people.js';

test('villagers use detailed face instances near the camera and cheaper shapes at a distance', () => {
  const scene = new Group();
  const { paint } = makeVillagers(scene);
  const boat = new Group();
  boat.position.set(12, 0, 43);
  const camera = new PerspectiveCamera(45, 1, .08, 260);
  const player = new Vector3(5, 0, 20);
  camera.position.set(5, 2.4, 17.5);
  camera.lookAt(5, 1.3, 22);
  paint(.52, camera, boat, true, player, true);
  const meshes = scene.children[0].children;
  const detailed = meshes.find(mesh => mesh.geometry.type === 'SphereGeometry');
  assert.ok(detailed.count > 20);
  for (const mesh of meshes) assert.ok(mesh.count <= mesh.instanceMatrix.count);
  camera.position.set(5, 25, -30);
  camera.lookAt(5, 1.3, 22);
  paint(.52, camera, boat, true, player, true);
  assert.equal(detailed.count, 0);
  assert.ok(meshes.some(mesh => mesh.count > 0));
});
