export const interiorSpawn = { x: 0, z: 3.6 };
export const roomExit = { x: 0, z: 6.55, y: 3.25, kind: 'exit', label: 'Esci dalla porta' };

const read = (label, x, z, y, project) => ({ kind: 'read', label, x, z, y, project });
const solid = (x, z, width, depth, cameraHeight = 1.23) => ({ x, z, width, depth, cameraHeight });
const publicHouse = (wall, trim, floor, label) => ({
  wall, trim, floor,
  stops: [{ ...read(label, 3.4, -2.97, 2.35), section: 'contatti' }],
  furniture: [solid(3.4, -3.02, 4, 1.38, 1.65), solid(-3.25, .64, 2.47, 1.5),
    solid(-3.25, -2.62, 2.07, 1.23), solid(-3.55, -5.72, 2.7, 1.29, 4.3),
    solid(4.95, -5.37, 2.12, 1.31, 1.75), solid(4.45, 1.45, 1.98, 1.27)],
});

export const rooms = {
  servizi: {
    wall: '#becdc1', trim: '#426c67', floor: '#bc9671',
    stops: [read('Consulta i servizi', -3.5, -2.6, 2.8), read('Consulta i servizi', 3.65, -2.6, 2.65)],
    furniture: [solid(-3.5, -2.6, 4.1, 1.35, 1.75), solid(3.65, -2.6, 3.6, 1.35, 1.98), solid(4.9, 2.4, 1.9, 1.6, 1.94)],
  },
  portfolio: {
    wall: '#edc58c', trim: '#9a5348', floor: '#be9271',
    stops: [
      read('Ascensoristi', -4.3, -5.85, 3.55, 'ascensoristi'),
      read('Cucina a domicilio', 0, -5.85, 3.55, 'cucina-a-domicilio'),
      read('Ancona Parcheggi', 4.3, -5.85, 3.55, 'ancona-parcheggi'),
      read('Sfoglia il portfolio', 0, -1.1, 1.75),
    ],
    furniture: [solid(0, -1.1, 2.55, 1.08, 1.93), solid(-4.7, 2.25, 2.8, 1.1, 1.41), solid(4.7, 2.25, 2.8, 1.1, 1.41)],
  },
  'chi-sono': {
    wall: '#dfaa92', trim: '#527773', floor: '#ba8e69',
    stops: [read('Scopri chi sono', 3.85, -3, 2.45), read('Scopri chi sono', -3.45, -2.8, 2.2)],
    furniture: [solid(3.85, -3, 3.5, 1.4, 2.04), solid(-3.45, -2.8, 3.3, 1.55, 1.41), solid(-3.35, -.65, 2.1, .95, .95)],
  },
  contatti: {
    wall: '#e3d6b5', trim: '#3d6c72', floor: '#b5a087',
    stops: [read('Consulta i contatti', .4, -2.5, 2.35), read('Consulta i contatti', 4.1, -4.5, 2.2)],
    furniture: [solid(.4, -2.5, 4.35, 1.5, 2.08), solid(4.1, -4.5, 2.35, 1.25), solid(-4.6, -3.8, 2.45, 1.7, 1.63)],
  },
  risorse: {
    wall: '#d1d4c6', trim: '#647a89', floor: '#ad896a',
    stops: [read('Sfoglia gli articoli', -4.15, -4.95, 3.85), read('Sfoglia gli articoli', 4.15, -4.95, 3.85), read('Sfoglia gli articoli', 0, -1.3, 1.75)],
    furniture: [solid(-4.15, -4.95, 2.65, .7, 3.52), solid(4.15, -4.95, 2.65, .7, 3.52), solid(0, -1.3, 2.8, 1.3, 1.91)],
  },
  osteria: publicHouse('#d5bd91', '#6b8058', '#ac845e', 'Cerchi il capitano? Vedi i contatti'),
  taverna: publicHouse('#ab896d', '#6a4c44', '#896c54', 'Messaggi al capitano: Contatti'),
};

export function roomWalkable(layout, x, z) {
  return Math.abs(x) < 6.45 && z > -5.95 && z < 6.6 &&
    !layout.furniture.some(p => Math.abs(x - p.x) < p.width / 2 + .31 && Math.abs(z - p.z) < p.depth / 2 + .31);
}

export function roomNearby(layout, x, z) {
  let nearest;
  let distance = 2.13;
  for (const stop of [...layout.stops, roomExit]) {
    const d = Math.hypot(stop.x - x, stop.z - z);
    if (d < distance) {
      nearest = stop;
      distance = d;
    }
  }
  return nearest;
}
