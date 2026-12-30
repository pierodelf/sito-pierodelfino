import { doorstep, destinations, places, traboccoPoint, trabocchi, walkable, zones } from './island.js';

export const goldBricks = [
  { x: 0, z: 10.6 },
  { x: 3.4, z: 39 },
  { x: 0, z: 24.2 },
  { x: 18.2, z: 23.5 },
  { x: 29, z: 15 },
  { x: 25.5, z: 6.5 },
  traboccoPoint(trabocchi[0], 2.2, 19.5),
  { x: 32, z: -6 },
  { x: 24, z: -17 },
  { x: 17.5, z: -6 },
  { x: 5, z: -32 },
  { x: -17, z: -22 },
  { x: -6, z: -24.5 },
  { x: -23.8, z: -14 },
  { x: -34, z: -6 },
  traboccoPoint(trabocchi[1], 2.2, 18.5),
  { x: -25, z: -2.5 },
  { x: -28.5, z: 13 },
  { x: -18.6, z: 19.3 },
  { x: -6.8, z: -9 },
];

export const pages = places.map(({ id }) => id);
export const travelStops = [...destinations, ...zones].map(place => ({
  key: place.id ?? place.name, id: place.id, name: place.name, room: place.room, x: place.x, z: place.z,
}));

export function brickNear(x, z, found, reach = .95) {
  return goldBricks.findIndex((brick, i) => !found.has(i) && Math.hypot(brick.x - x, brick.z - z) < reach);
}

export function landing(key) {
  const door = destinations.find(place => place.id === key);
  if (door) return doorstep(door);
  const zone = zones.find(place => place.name === key);
  if (!zone) return;
  for (let radius = 0; radius < 12; radius += .5) {
    for (let step = 0; step < 16; step++) {
      const angle = Math.PI / 2 + step * Math.PI / 8;
      const x = zone.x + Math.cos(angle) * radius, z = zone.z + Math.sin(angle) * radius;
      if (walkable(x, z)) return { x, z };
    }
  }
}

export function placeName(x, z) {
  let best, distance = 9;
  for (const place of [...destinations, ...zones]) {
    const gap = Math.hypot(place.x - x, place.z - z);
    if (gap < distance) [best, distance] = [place, gap];
  }
  return best?.name ?? 'Isola di Piero';
}

const progressKey = 'pierodelfino.progress';

export function openProgress(getStorage = () => window.localStorage) {
  let saved = {};
  try {
    saved = JSON.parse(getStorage().getItem(progressKey)) ?? {};
  } catch {}
  const list = value => Array.isArray(value) ? value : [];
  const bricks = new Set(list(saved.bricks).filter(i => Number.isInteger(i) && i >= 0 && i < goldBricks.length));
  const visited = new Set(list(saved.visited).filter(id => pages.includes(id)));
  let toured = saved.toured === true;
  function save() {
    try {
      getStorage().setItem(progressKey, JSON.stringify({ bricks: [...bricks], visited: [...visited], toured }));
    } catch {}
  }
  return {
    bricks,
    visited,
    get toured() { return toured; },
    get complete() { return bricks.size === goldBricks.length; },
    collect(i) {
      if (!goldBricks[i] || bricks.has(i)) return false;
      bricks.add(i);
      save();
      return true;
    },
    visit(id) {
      if (!pages.includes(id) || visited.has(id)) return false;
      visited.add(id);
      save();
      return true;
    },
    finishTour() { toured = true; save(); },
    restart() { bricks.clear(); visited.clear(); save(); },
  };
}
