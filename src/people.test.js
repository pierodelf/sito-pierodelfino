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
  const detailed = meshes.find(mesh => mesh.geometry.type === 'LatheGeometry');
  const hands = meshes.find(mesh => mesh.geometry.type === 'TorusGeometry');
  assert.ok(detailed.count > 0 && hands.count === detailed.count * 2);
  for (const mesh of meshes) assert.ok(mesh.count <= mesh.instanceMatrix.count);
  camera.position.set(5, 25, -30);
  camera.lookAt(5, 1.3, 22);
  paint(.52, camera, boat, true, player, true);
  assert.equal(detailed.count, 0);
  assert.ok(meshes.some(mesh => mesh.count > 0));
});

test('character LOD submits complementary screen-door weights across the transition', () => {
  const scene = new Group();
  const { paint } = makeVillagers(scene, [{ action: 'chat', x: 0, z: 0, shirt: '#826a51', pants: '#544a41' }]);
  const camera = new PerspectiveCamera(45, 1, .08, 260);
  const player = new Vector3();
  const meshes = scene.children[0].children;
  const low = meshes.find(mesh => mesh.geometry.type === 'CylinderGeometry' && mesh.geometry.parameters.radialSegments === 10);
  const high = meshes.find(mesh => mesh.geometry.type === 'LatheGeometry');
  const read = mesh => mesh.geometry.attributes.instanceLod.array[0];
  function sample(distance) {
    camera.position.set(0, .022, distance);
    camera.lookAt(0, 1, 0);
    paint(1, camera, null, true, player, true);
  }
  sample(15.5);
  assert.ok(low.count > 0 && high.count > 0);
  assert.equal(read(low), -.5);
  assert.equal(read(high), .5);
  sample(18);
  assert.equal(high.count, 0);
  assert.equal(read(low), -1);
  sample(13);
  assert.ok(high.count > 0);
  assert.equal(read(high), 1);
});
