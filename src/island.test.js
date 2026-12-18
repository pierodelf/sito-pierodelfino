import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { coastPoint, doorstep, fort, groundHeight, hillTrail, nearby, pier, pierContains, places, shoreRadii, spawn, stalls, tavern, walkable, zones } from './island.js';
import { interiorSpawn, roomExit, roomNearby, rooms, roomWalkable } from './rooms.js';
import { destinations, directionsFromPiazza, fountain, hinterland, nuraghi, nuragicLobes, osteria, signpost, terrainHeight, trabocchi, traboccoPoint } from './island.js';
import { netHeight } from './trabocchi.js';
import { hitchingRail, porchPosts, villageHouses, waterTrough } from './island.js';

test('the player starts inland without an interaction prompt', () => {
  assert.equal(walkable(spawn.x, spawn.z), true);
  assert.equal(nearby(spawn.x, spawn.z), undefined);
});

test('entrance prompts stay at the door and exiting returns to a walkable doorstep', () => {
  for (const place of destinations) {
    const position = doorstep(place);
    assert.equal(walkable(position.x, position.z), true);
    assert.equal(nearby(position.x, position.z), place);
    assert.equal(nearby(place.x, place.z - place.depth / 2 - 1), undefined);
  }
});

test('the interior of every landmark has a reachable exit and all its furniture interactions', () => {
  for (const place of destinations) {
    const room = rooms[place.id];
    assert.equal(roomWalkable(room, interiorSpawn.x, interiorSpawn.z), true, place.id);
    assert.equal(roomNearby(room, interiorSpawn.x, interiorSpawn.z), undefined, place.id);
    const reached = new Set();
    const visited = new Set();
    const queue = [[0, 7]];
    for (let i = 0; i < queue.length; i++) {
      const [x, z] = queue[i];
      const key = `${x},${z}`;
      if (visited.has(key) || !roomWalkable(room, x / 2, z / 2)) continue;
      visited.add(key);
      reached.add(roomNearby(room, x / 2, z / 2));
      queue.push([x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]);
    }
    for (const target of [...room.stops, roomExit]) assert.ok(reached.has(target), `${place.id}: ${target.label}`);
    for (const item of room.furniture) assert.equal(roomWalkable(room, item.x, item.z), false, place.id);
  }
});

test('the piazza signpost points toward actual destinations and keeps a clear walking route', () => {
  assert.equal(walkable(signpost.x, signpost.z), false);
  assert.equal(walkable(fountain.x, fountain.z), false);
  assert.equal(walkable(signpost.x, signpost.z + 1), true);
  for (const place of [...places, osteria, tavern]) {
    const point = doorstep(place);
    const board = directionsFromPiazza.find(({ target }) => target.x === point.x && target.z === point.z);
    assert.ok(board, place.name);
    const length = Math.hypot(point.x - signpost.x, point.z - signpost.z);
    assert.ok(Math.abs(signpost.x + Math.sin(board.angle) * length - point.x) < .001);
    assert.ok(Math.abs(signpost.z + Math.cos(board.angle) * length - point.z) < .001);
  }
  for (const pub of [osteria, tavern]) assert.equal(rooms[pub.id].stops[0].section, 'contatti');
});

test('western houses and porch posts block walking without closing the plaza or the doors', () => {
  for (const prop of [...villageHouses, hitchingRail, waterTrough]) {
    assert.equal(walkable(prop.x, prop.z), false);
  }
  for (const place of destinations.filter(lot => lot.id !== 'contatti')) {
    for (const post of porchPosts(place)) assert.equal(walkable(post.x, post.z), false, place.id);
    const door = doorstep(place);
    assert.ok(walkable(door.x, door.z), place.id);
  }
  for (let x = -21.25; x <= -17; x += .25) assert.ok(walkable(x, 6.4), x);
});

test('the shore keeps the player out of the sea at every angle', () => {
  for (let i = 0; i < 32; i++) {
    const p = coastPoint(i * Math.PI / 16, .98);
    if (pierContains(p.x, p.z) || groundHeight(p.x, p.z) > terrainHeight(p.x, p.z)) continue;
    assert.equal(walkable(p.x, p.z), false);
  }
});

test('nuraghi have signposted approaches, walkable south passages, and solid stone walls', () => {
  for (const site of nuraghi) {
    const zone = zones.find(mark => mark.name === site.name);
    assert.ok(directionsFromPiazza.some(board => board.target === zone));
    for (let z = zone.z; z > site.z - .6; z -= .15) assert.equal(walkable(site.x, z), true, site.name);
    assert.equal(walkable(site.x + site.radius - .25, site.z), false);
    assert.equal(walkable(site.x, site.z - site.radius + .25), false);
    if (site.complex) for (const lobe of nuragicLobes) assert.equal(walkable(site.x + lobe.x, site.z + lobe.z), false);
  }
});

test('the expanded island connects the village, beach, piazza, viewpoint and pier', () => {
  assert.ok(shoreRadii[0] * shoreRadii[1] >= 1.9 * 26 * 23);
  const visited = new Set();
  const queue = [[spawn.x, spawn.z]];
  for (let i = 0; i < queue.length; i++) {
    const [x, z] = queue[i];
    const key = `${x},${z}`;
    if (visited.has(key) || !walkable(x, z)) continue;
    visited.add(key);
    queue.push([x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]);
  }
  for (const { x, z, name, symbol } of zones) {
    if (symbol !== 'T') assert.ok(visited.has(`${x},${z}`), name);
  }
  assert.ok(visited.has(`0,${Math.floor(pier.end - .4)}`));
  assert.equal(walkable(pier.width / 2 + .5, pier.end - .5), false);
  assert.equal(walkable(0, pier.end + .5), false);
  assert.equal(groundHeight(0, pier.end - .5), pier.height);
  assert.ok(groundHeight(...hillTrail.at(-1)) > groundHeight(...hillTrail[0]) + 3);
});

test('both trabocchi have a connected ramp, dry deck, and water outside the rails', () => {
  for (const site of trabocchi) {
    const p = traboccoPoint(site, 0, -.55);
    assert.equal(walkable(p.x, p.z), true, site.name);
    for (let forward = .07; forward <= site.length; forward += .1) {
      const { x, z } = traboccoPoint(site, 0, forward);
      assert.equal(walkable(x, z), true, site.name);
      assert.ok(groundHeight(x, z) >= .12);
    }
    for (let side = 0; side >= -2.3; side -= .1) {
      const p = traboccoPoint(site, side, site.length + .04);
      assert.equal(walkable(p.x, p.z), true, site.name);
    }
    for (const side of [-1, 1]) {
      const p = traboccoPoint(site, side * (site.width / 2 + .3), site.length - 3);
      assert.equal(walkable(p.x, p.z), false, site.name);
    }
    const winch = traboccoPoint(site, .64, site.length + .82);
    assert.equal(walkable(winch.x, winch.z), false, site.name);
  }
  for (const { x, z } of [hinterland.ship, hinterland.windmill, hinterland.ruins]) assert.equal(walkable(x, z), false);
  assert.ok(netHeight(0) > 2 && netHeight(Math.PI / .49) < -.19);
});

test('market aisles and the widened quay remain open without walking through stalls or buildings', () => {
  for (const { x, z } of [...stalls, tavern, fort]) assert.equal(walkable(x, z), false);
  for (const { x, z } of stalls) assert.equal(walkable(x, z - 1.35), true);
  for (const x of [-4, 0, 4]) assert.equal(walkable(x, 37), true);
  for (let z = 18; z < pier.end - .4; z += .5) assert.equal(walkable(0, z), true);
});

test('each landmark has an accessible approach but blocks walking through its walls', () => {
  for (const p of places) {
    const door = p.z + p.depth / 2 + 1;
    assert.equal(walkable(p.x, p.z), false);
    assert.equal(walkable(p.x, door), true);
    assert.equal(nearby(p.x, door), p);
  }
});
