export const places = [
  { id: 'servizi', name: 'Servizi', room: 'L’officina', x: -10, z: 4, width: 5.8, depth: 4, height: 3.55 },
  { id: 'portfolio', name: 'Portfolio', room: 'La galleria', x: 8, z: 3, width: 6.4, depth: 4.2, height: 3.55 },
  { id: 'chi-sono', name: 'Chi sono', room: 'La casa di Piero', x: -10, z: -8, width: 4.4, depth: 4.5, height: 3.1 },
  { id: 'contatti', name: 'Contatti', room: 'Il faro', x: 14, z: -9, width: 3.8, depth: 3.8, height: 8.2, color: '#eadfc3', roof: '#a44e3e' },
  { id: 'risorse', name: 'Risorse', room: 'La biblioteca', x: 0, z: -11, width: 5.2, depth: 4, height: 3.55 },
];

export const spawn = { x: 0, z: 15 };
export const shoreRadii = [47, 43];
export const southInset = 11;
export const pier = { width: 9.5, start: 27.4, end: 40.2, height: .18 };
export const stalls = [
  { x: -6.2, z: 26.1, color: '#57766b', stock: 'pesce', cry: 'Pesce fresco! È arrivato all’alba!' },
  { x: 6.2, z: 26.1, color: '#a65f49', stock: 'pesce', cry: 'Sardine d’argento! Chi offre tre monete?' },
  { x: -5.1, z: 21.9, color: '#b38c46', stock: 'frutta', cry: 'Arance e fichi! Assaggiateli prima di salpare!' },
  { x: 5.1, z: 21.9, color: '#785650', stock: 'spezie', cry: 'Pepe, cannella e zafferano! Fate largo!' },
  { x: -10.4, z: 22.8, color: '#764b3c', stock: 'rum', cry: 'Barili di rum! Roba da cambusa, non da salotto!' },
  { x: 10.4, z: 22.8, color: '#577781', stock: 'stoffe', cry: 'Stoffe da Genova! Due braccia al prezzo di una!' },
  { x: -8.9, z: 18.1, color: '#9f6345', stock: 'spezie', cry: 'Annusate lo zafferano! Il resto è polvere!' },
  { x: 8.9, z: 18.1, color: '#7c8050', stock: 'frutta', cry: 'Limoni per la traversata! Non partite senza!' },
  { x: -5.1, z: 16.85, color: '#896c4d', stock: 'pane', cry: 'Pane caldo, pecorino e salumi! Avanti!' },
  { x: 5.1, z: 16.85, color: '#98634d', stock: 'ceramica', cry: 'Anfore di vino e ciotole dipinte a mano!' },
  { x: -11.6, z: 12.9, color: '#82576a', stock: 'carte', cry: 'Tappeti e carte nautiche! Chi cerca un tesoro?' },
  { x: 11.6, z: 12.9, color: '#647d70', stock: 'cambusa', cry: 'Pesce sotto sale, sciabole da parata e un pappagallo chiacchierone!' },
];
export const tavern = { id: 'taverna', name: 'Taverna', room: 'La taverna', symbol: 'Ta', x: -13.55, z: 17.6, width: 5.05, depth: 3.72, height: 3.55 };
export const osteria = { id: 'osteria', name: 'Osteria', room: 'L’osteria', symbol: 'O', x: -24.4, z: 10.4, width: 5.65, depth: 3.9, height: 3.1 };
export const destinations = [...places, tavern, osteria];
export const signpost = { x: -20, z: 4, width: .32, depth: .32, height: 4.48 };
export const fountain = { x: -23.25, z: 5.65, width: 2.8, depth: 2.8, height: 1.3 };
export const tavernTable = { x: -16.8, z: 21.08, width: 1.65, depth: .86, height: .94 };
export const osteriaTables = [-1.83, 1.83].map(dx => ({ x: osteria.x + dx, z: osteria.z + 3.26, width: 1.25, depth: 1.26, height: .92 }));
export const villageHouses = [
  { x: -31.5, z: .15, width: 3.8, depth: 2.95, height: 2.75 },
  { x: -27.55, z: .15, width: 3.8, depth: 2.95, height: 2.75 },
  { x: -15.0, z: -.75, width: 3.18, depth: 2.7, height: 2.75 },
  { x: -11.67, z: -.75, width: 3.18, depth: 2.7, height: 2.75 },
];
export const hitchingRail = { x: -16.6, z: 8.5, width: 2.18, depth: .16, height: .94 };
export const waterTrough = { x: -15.95, z: 4.52, width: 1.38, depth: .64, height: .47 };
export function porchPosts(lot) {
  const { x, z, width, depth } = lot;
  return [-1, 1].map(side => ({ x: x + side * (width / 2 - .19), z: z + depth / 2 + .88, width: .145, depth: .145, height: 2.12 }));
}
export const fort = { x: 15, z: 23, width: 3.65, depth: 3.65 };
export const marketActs = {
  tent: { x: 17.8, z: 17.1, width: 3.7, depth: 3.1, height: 3.75 },
  music: { x: -9, z: 15.25 },
  juggling: { x: 10.5, z: 15.55 },
  auction: { x: -16.2, z: 23.4 },
};
export const hinterland = {
  olives: { x: -32, z: -3 },
  vineyard: { x: 20, z: -22 },
  windmill: { x: 27, z: -19, width: 3.4, depth: 3.4, height: 6.8 },
  ruins: { x: -26, z: -19, width: 3.4, depth: 3.4, height: 3.2 },
  cove: { x: 3, z: -34 },
  yard: { x: 31, z: 9 },
  ship: { x: 31, z: 9, width: 8.7, depth: 2.4, height: 2.8 },
};
export const nuraghi = [
  { name: 'Nuraghe del Colle', x: -17, z: -22, radius: 3.28, height: 6.35, complex: true },
  { name: 'Nuraghe della Costa', x: 32, z: -6, radius: 2.75, height: 4.75 },
];
export const nuragicLobes = [
  [-3.65, -2.85], [3.65, -2.85], [-3.65, 2.85], [3.65, 2.85],
].map(([x, z]) => ({ x, z, radius: 1.79 }));
export const nuragicWalls = [
  { x: -4, z: 0, width: 1.05, depth: 5.2 },
  { x: 4, z: 0, width: 1.05, depth: 5.2 },
  { x: 0, z: -3.12, width: 7.2, depth: 1.13 },
  { x: -2.47, z: 3.12, width: 2.65, depth: 1.10 },
  { x: 2.47, z: 3.12, width: 2.65, depth: 1.10 },
];
export const nuragicHuts = [
  { x: -10, z: -25, width: 2.48, depth: 2.48 },
  { x: -8, z: -28, width: 2.35, depth: 2.35 },
  { x: -9.15, z: -21.25, width: 2.55, depth: 2.55 },
];
export const sacredWell = { x: -4.55, z: -27, width: 2.57, depth: 3.7 };
export const giantsTomb = { x: 35.5, z: -11.1, width: 3.46, depth: 3.15 };
export const wrecks = [
  { id: 'galleon', name: 'Galeone semiaffondato', ...coastPoint(-1.82, 1.07), yaw: .42, height: 3.4 },
  { id: 'reef', name: 'Relitto della scogliera', ...coastPoint(-.65, 1.04), yaw: -.66, height: 2.4 },
  { id: 'beach', name: 'Barca arenata', ...coastPoint(.82, .89), yaw: .94, width: 3.8, depth: 3.4, height: 1.4 },
  { id: 'shoal', name: 'Relitto della secca', ...coastPoint(2.25, 1.06), yaw: .22, height: 1.1 },
];
export const wreckLookout = coastPoint(-1.82, .84);
export const scenicMarkers = wrecks.map(site => ({ ...site, symbol: 'R' }));
export const trabocchi = [
  { angle: .36, length: 18, width: 1.79, phase: 0, name: 'Trabocco delle Vele', trim: '#9c6348' },
  { angle: -2.91, length: 17, width: 1.72, phase: 2.6, name: 'Trabocco degli Ulivi', trim: '#69776b' },
].map(site => ({ ...site, start: coastPoint(site.angle, .885), yaw: Math.atan2(shoreRadii[0] * Math.cos(site.angle), shoreRadii[1] * Math.sin(site.angle)) }));

export function traboccoPoint(site, side, forward) {
  const sin = Math.sin(site.yaw), cos = Math.cos(site.yaw);
  return { x: site.start.x + cos * side + sin * forward, z: site.start.z - sin * side + cos * forward };
}

function traboccoSurface(site, x, z, margin = 0) {
  const dx = x - site.start.x, dz = z - site.start.z;
  const sin = Math.sin(site.yaw), cos = Math.cos(site.yaw);
  const side = dx * cos - dz * sin, forward = dx * sin + dz * cos;
  const platform = Math.abs(side) < 3.15 - margin && forward >= site.length - .7 && forward <= site.length + 4.25 - margin;
  if (platform || (Math.abs(side) < site.width / 2 - margin && forward >= 0 && forward <= site.length)) {
    if (margin && ((Math.abs(side) < 1.57 + margin && forward > site.length + 3.15 - margin && forward < site.length + 3.35 + margin)
      || (Math.abs(Math.abs(side) - 1.49) < .06 + margin && forward > site.length + 2.26 - margin && forward < site.length + 3.27 + margin)
      || (side > -.48 - margin && side < 1.45 + margin && Math.abs(forward - site.length - .82) < .16 + margin))) return;
    return .12 + .57 * Math.min(1, forward / 4);
  }
}
export const zones = [
  { name: 'Porto e mercato', symbol: 'P', x: 0, z: 31, height: 3.6 },
  { name: 'Mercato delle spezie', symbol: 'M', x: 0, z: 23, height: 2.6 },
  { name: 'Spiaggia', symbol: 'S', x: 25, z: 13, height: 3.3 },
  { name: 'Piazza', symbol: '✦', x: -20, z: 5, height: 4.65 },
  { name: 'Belvedere', symbol: '△', x: -23, z: -15, height: 2.1 },
  { name: 'Uliveto', symbol: 'U', ...hinterland.olives, height: 2.3 },
  { name: 'Vigneto e mulino', symbol: 'V', ...hinterland.vineyard, height: 2.3 },
  { name: 'Cala del relitto', symbol: 'C', ...hinterland.cove, height: 2.3 },
  { name: 'Cantiere navale', symbol: 'N', x: hinterland.yard.x, z: hinterland.yard.z + 3, height: 2.4 },
  ...nuraghi.map(site => ({ name: site.name, symbol: 'Nu', x: site.x, z: site.z + (site.complex ? 5 : 4), height: site.height * .6 })),
  ...trabocchi.map(site => ({ name: site.name, symbol: 'T', ...traboccoPoint(site, -2.12, site.length + 1.5), height: 2.7 })),
];
export const directionsFromPiazza = [
  ...places.map(place => ({ label: place.room, target: doorstep(place) })),
  ...zones.filter(({ symbol }) => ['P', 'S', '△', 'T', 'Nu'].includes(symbol)).map(zone => ({ label: zone.name, target: zone })),
  ...[osteria, tavern].map(place => ({ label: place.name, target: doorstep(place) })),
].map(({ label, target }) => ({ label, target, angle: Math.atan2(target.x - signpost.x, target.z - signpost.z) }));
export const villageObstacles = [signpost, fountain, tavernTable, ...osteriaTables, ...villageHouses, waterTrough, hitchingRail,
  ...destinations.filter(lot => lot.id !== 'contatti').flatMap(porchPosts)];
export const hillTrail = [[-20, 2], [-25, -3], [-28, -8], [-26.5, -12.5], [-23, -15]];
export const chapel = { x: -20, z: -.85, width: 6.7, depth: 4.2, height: 4.6 };
const landObstacles = [
  ...destinations,
  ...villageObstacles,
  chapel,
  ...stalls.map(({ x, z }) => ({ x, z, width: 3.14, depth: 1.26 })),
  fort,
  marketActs.tent,
  hinterland.windmill,
  hinterland.ruins,
  hinterland.ship,
  wrecks[2],
  ...nuragicHuts, sacredWell, giantsTomb,
];

export function shore(angle) {
  return 1 + .095 * Math.sin(3 * angle + .5) + .055 * Math.cos(5 * angle - .5);
}

export function coastPoint(angle, fraction = 1) {
  const edge = shore(angle) * fraction;
  const sin = Math.sin(angle);
  return { x: shoreRadii[0] * edge * Math.cos(angle), z: (shoreRadii[1] - southInset * Math.max(0, sin) ** 2) * edge * sin };
}

export function shoreFraction(x, z) {
  const dx = x / shoreRadii[0];
  let dz = z / shoreRadii[1];
  for (let i = 0; i < 7 && z > 0; i++) {
    dz = z / (shoreRadii[1] - southInset * Math.sin(Math.atan2(dz, dx)) ** 2);
  }
  return Math.hypot(dx, dz) / shore(Math.atan2(dz, dx));
}

export function pierContains(x, z, margin = 0) {
  return Math.abs(x) < pier.width / 2 - margin && z >= pier.start && z <= pier.end - margin;
}

export function sharkWater(x, z) {
  return shoreFraction(x, z) > 1.10 && !(Math.abs(x) < 24 && z > 0) &&
    !trabocchi.some(site => traboccoSurface(site, x, z) !== undefined);
}

export function terrainHeight(x, z) {
  const radius = Math.hypot((x + 23) / 11.5, (z + 15) / 11.7);
  const ridge = Math.max(0, 1 - ((x + 17) / 12) ** 2 - ((z + 22) / 10) ** 2);
  return (radius < 1 ? 3.9 * (1 - radius * radius) ** 2 : 0) + 1.52 * ridge ** 2;
}

export function nuragheBlocks(x, z) {
  return nuraghi.some(site => {
    const dx = x - site.x, dz = z - site.z;
    const inAisle = Math.abs(dx) < .73 && dz > -.74;
    if (!inAisle && Math.hypot(dx, dz) < site.radius + .25) return true;
    return site.complex && (
      nuragicLobes.some(lobe => Math.hypot(dx - lobe.x, dz - lobe.z) < lobe.radius + .25) ||
      nuragicWalls.some(wall => Math.abs(dx - wall.x) < wall.width / 2 + .27 && Math.abs(dz - wall.z) < wall.depth / 2 + .27)
    );
  });
}

export function groundHeight(x, z) {
  for (const site of trabocchi) {
    const surface = traboccoSurface(site, x, z);
    if (surface !== undefined) return surface;
  }
  return pierContains(x, z) ? pier.height : terrainHeight(x, z);
}

export function walkable(x, z) {
  if (pierContains(x, z, .34)) return true;
  if (trabocchi.some(site => traboccoSurface(site, x, z, .31) !== undefined)) return true;
  return shoreFraction(x, z) < .93 && !nuragheBlocks(x, z) &&
    !landObstacles.some(p => Math.abs(x - p.x) < p.width / 2 + .39 && Math.abs(z - p.z) < p.depth / 2 + .39);
}

export function doorstep(place) {
  return { x: place.x, z: place.z + place.depth / 2 + 1 };
}

export function nearby(x, z) {
  return destinations.find(place => {
    const door = doorstep(place);
    return Math.hypot(door.x - x, door.z - z) < 2.25;
  });
}
