import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { Group } from 'three';
import { makeShips } from './ships.js';

test('three batched ships bob in place while their mooring lines follow them', () => {
  const scene = new Group();
  const animate = makeShips(scene);
  const ships = scene.children.filter(child => child.isGroup);
  const lines = scene.children.filter(child => child.isMesh);
  assert.equal(ships.length, 3);
  assert.equal(lines.length, 5);
  animate(0);
  const positions = ships.map(ship => ship.position.toArray());
  const lengths = lines.map(line => line.scale.y);
  animate(1.25);
  ships.forEach((ship, i) => {
    assert.equal(ship.position.x, positions[i][0]);
    assert.equal(ship.position.z, positions[i][2]);
    assert.notEqual(ship.position.y, positions[i][1]);
  });
  assert.ok(lines.every(line => Number.isFinite(line.scale.y) && line.scale.y > 0));
  assert.ok(lines.some((line, i) => line.scale.y !== lengths[i]));
});
