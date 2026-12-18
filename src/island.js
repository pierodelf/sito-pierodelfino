export const places = [
  { id: 'servizi', name: 'Servizi', room: 'L’officina', x: -10, z: 4, width: 5.8, depth: 4, height: 3.65, color: '#b6c7b2', roof: '#a55b42' },
  { id: 'portfolio', name: 'Portfolio', room: 'La galleria', x: 8, z: 3, width: 6.4, depth: 4.2, height: 4.6, color: '#e2ac76', roof: '#b66848' },
  { id: 'chi-sono', name: 'Chi sono', room: 'La casa di Piero', x: -10, z: -8, width: 4.4, depth: 4.5, height: 6, color: '#d8957d', roof: '#884d3d' },
  { id: 'contatti', name: 'Contatti', room: 'Il faro', x: 14, z: -9, width: 3.8, depth: 3.8, height: 8.2, color: '#eadfc3', roof: '#a44e3e' },
  { id: 'risorse', name: 'Risorse', room: 'La biblioteca', x: 0, z: -11, width: 5.2, depth: 4, height: 4.9, color: '#b2bcc9', roof: '#657b77' },
];

export const spawn = { x: 0, z: 15 };
export const shoreRadii = [36, 33];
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
];
export const tavern = { x: -13.55, z: 17.6, width: 5.05, depth: 3.72 };
export const fort = { x: 15, z: 23, width: 3.65, depth: 3.65 };
export const zones = [
  { name: 'Porto e mercato', symbol: 'P', x: 0, z: 31, height: 3.6 },
  { name: 'Mercato delle spezie', symbol: 'M', x: 0, z: 23, height: 2.6 },
  { name: 'Spiaggia', symbol: 'S', x: 25, z: 13, height: 3.3 },
  { name: 'Piazza', symbol: '✦', x: -20, z: 4, height: 3.7 },
  { name: 'Belvedere', symbol: '△', x: -23, z: -15, height: 2.1 },
];
export const hillTrail = [[-20, 2], [-25, -3], [-28, -8], [-26.5, -12.5], [-23, -15]];
export const chapel = { x: -20, z: -.85, width: 6.7, depth: 4.2 };
const landObstacles = [
  ...places,
  chapel,
  ...stalls.map(({ x, z }) => ({ x, z, width: 3.14, depth: 1.26 })),
  tavern,
  fort,
];

export function shore(angle) {
  return 1 + .095 * Math.sin(3 * angle + .5) + .055 * Math.cos(5 * angle - .5);
}

export function coastPoint(angle, fraction = 1) {
  const edge = shore(angle) * fraction;
  return { x: shoreRadii[0] * edge * Math.cos(angle), z: shoreRadii[1] * edge * Math.sin(angle) };
}

export function pierContains(x, z, margin = 0) {
  return Math.abs(x) < pier.width / 2 - margin && z >= pier.start && z <= pier.end - margin;
}

export function terrainHeight(x, z) {
  const radius = Math.hypot((x + 23) / 11.5, (z + 15) / 11.7);
  return radius < 1 ? 3.9 * (1 - radius * radius) ** 2 : 0;
}

export function groundHeight(x, z) {
  return pierContains(x, z) ? pier.height : terrainHeight(x, z);
}

export function walkable(x, z) {
  if (pierContains(x, z, .34)) return true;
  const dx = x / shoreRadii[0];
  const dz = z / shoreRadii[1];
  return Math.hypot(dx, dz) < shore(Math.atan2(dz, dx)) * .93 &&
    !landObstacles.some(p => Math.abs(x - p.x) < p.width / 2 + .39 && Math.abs(z - p.z) < p.depth / 2 + .39);
}

export function doorstep(place) {
  return { x: place.x, z: place.z + place.depth / 2 + 1 };
}

export function nearby(x, z) {
  return places.find(place => {
    const door = doorstep(place);
    return Math.hypot(door.x - x, door.z - z) < 2.25;
  });
}
