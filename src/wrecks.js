import { wrecks } from './island.js';

export function sculptWrecks({ beam, block, column, crate, gem, triangle }) {
  for (const site of wrecks) {
    const { x, z, id, yaw } = site;
    const sin = Math.sin(yaw), cos = Math.cos(yaw);
    const at = (u, y, v) => [x + u * cos + v * sin, y, z - u * sin + v * cos];
    const rail = (color, a, b, width) => beam(color, at(...a), at(...b), width);
    const large = id === 'galleon', reef = id === 'reef', shoal = id === 'shoal';
    const length = large ? 12 : reef ? 8.5 : shoal ? 6.6 : 4.2;
    const width = large ? 2.05 : reef ? 1.48 : 1.02;
    const height = large ? 1.42 : reef ? .85 : shoal ? .10 : .61;
    const timber = shoal ? '#49877d' : '#694b39', oak = shoal ? '#6ca195' : '#997354';
    const bottom = large ? -.77 : reef ? -.37 : shoal ? -.17 : .07;
    const ribs = large ? 12 : 8;

    for (let i = 0; i < ribs; i++) {
      if (reef && (i === 3 || i === 4)) continue;
      const t = i / (ribs - 1);
      const v = (t - .5) * length;
      const bulge = width * (.25 + .75 * Math.sin(Math.PI * t));
      const nextV = v + length / (ribs - 1);
      const next = width * (.25 + .75 * Math.sin(Math.PI * (i + 1) / (ribs - 1)));
      const keel = bottom + (large ? v * .12 : reef ? Math.abs(v) * .10 : 0);
      for (const sign of [-1, 1]) {
        const roll = shoal ? 0 : sign * (large ? .31 : .13);
        const rim = keel + height + roll;
        const frame = shoal ? .075 : large ? .19 : .13;
        rail(oak, [0, keel, v], [bulge * sign, rim, v], frame);
        if (i === ribs - 1 || reef && i === 2) continue;
        const rise = large ? .12 * (nextV - v) : reef ? .10 * (Math.abs(nextV) - Math.abs(v)) : 0;
        for (let strake = 1; strake <= 3; strake++) {
          if ((i * 3 + strake + sign) % 7 === 0) continue;
          const band = strake / 3;
          rail(strake === 3 ? oak : timber, [bulge * sign * band, keel + (height + roll) * band, v],
            [next * sign * band, keel + rise + (height + roll) * band, nextV + .055], frame * (shoal ? 1.35 : 1.9));
        }
      }
      if (i % 2 === 0) rail(timber, [-bulge * .82, keel + height * .65, v], [bulge * .82, keel + height * .65, v], .15);
    }
    if (large) {
      rail(timber, [-.18, -.61, -4.8], [.13, -.13, 5.8], .34);
      rail(timber, [0, .31, .9], [1.22, 6.45, -.03], .31);
      rail(oak, [-.63, .55, 3.76], [-1.78, 4.22, 4.01], .24);
      rail(timber, [-2.02, 4.52, .55], [3.16, 5.24, -.14], .17);
      rail(timber, [-2.02, 4.52, .55], [-1.7, .63, 4.65], .036);
      rail(timber, [3.16, 5.24, -.14], [1.52, .4, -3.8], .035);
      const rag = [[-1.95, 4.48, .55], [3.12, 5.18, -.13], [2.66, 3.38, .41], [1.8, 3.95, .36],
        [1.3, 2.86, .37], [.68, 3.52, .49], [0, 3.08, .59], [-.52, 3.74, .63], [-1.29, 3.31, .78]];
      for (let i = 1; i < rag.length; i++) triangle(i % 2 ? '#c2b092' : '#ab9677',
        at(...rag[i - 1]), at(...rag[i]), at(.25, 4.49, .84), true);
    } else if (reef) {
      gem('#747e73', ...at(.3, .14, -.31), 2.7, 2.2, 2.4, yaw);
      gem('#889189', ...at(-1.92, .08, .28), 1.5, 1.45, 2.08, yaw + .3);
      rail(timber, [-1.16, .42, -2.2], [1.85, 2.6, -3.5], .23);
      rail(oak, [1.85, 2.6, -3.5], [2.35, 2.4, -2.7], .12);
    } else if (!shoal) {
      rail(oak, [-.34, .25, -.23], [1.55, .54, -2.6], .13);
      const cargo = at(-1.12, .27, 1.52);
      column(timber, ...cargo, .34, .53, .34);
      for (const dy of [-.16, .16]) column('#827763', cargo[0], cargo[1] + dy, cargo[2], .349, .055, .349);
      const [cx, , cz] = at(1.02, 0, .68);
      crate(cx, cz);
      block('#6a5140', ...at(-.84, .21, -1.16), .62, .4, .41, yaw);
      block('#bc9a5f', ...at(-.84, .42, -1.16), .66, .10, .45, yaw);
    } else {
      rail('#78a495', [0, -.09, -3], [.13, .14, 2.9], .13);
    }
  }
}
