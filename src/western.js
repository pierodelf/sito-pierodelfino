import { chapel, destinations, hitchingRail, porchPosts, tavern, villageHouses, waterTrough } from './island.js';

const timber = '#75533a', dark = '#49382c', copper = '#9d573e', chalk = '#f0e3c5';
const facades = {
  servizi: ['#e8d9b9', '#3f706b', 'OFFICINA'],
  portfolio: ['#e0bd8a', '#794940', 'GALLERIA'],
  'chi-sono': ['#f0e3ca', '#427286'],
  risorse: ['#d4cdb6', '#506b4d', 'BIBLIOTECA'],
  taverna: ['#d9b788', '#794539', 'SALOON'],
  osteria: ['#eee0bb', '#4d694b', 'OSTERIA'],
};
const glyphs = {
  A: [14, 17, 31, 17, 17], B: [30, 17, 30, 17, 30], C: [15, 16, 16, 16, 15],
  E: [31, 16, 30, 16, 31], F: [31, 16, 30, 16, 16], G: [15, 16, 19, 17, 15],
  I: [31, 4, 4, 4, 31], L: [16, 16, 16, 16, 31], N: [17, 25, 21, 19, 17],
  O: [14, 17, 17, 17, 14], R: [30, 17, 30, 18, 17], S: [15, 16, 14, 1, 30], T: [31, 4, 4, 4, 4],
};

export function sculptWestern({ block, beam, slab, roof, gem, ring, column, lantern, triangle }) {
  function coppi(x, z, width, depth, y, rise) {
    roof(copper, x, y + rise / 3, z, width, rise * 2 / 3, depth / Math.sqrt(3));
    const rows = Math.ceil(width / .26);
    for (let i = 0; i < rows; i++) {
      const px = x + ((i + .5) / rows - .5) * width;
      const tile = ['#ac6547', '#bb7354', '#bd7b58', '#a76044'][((i * 13) ^ (i >> 1)) % 4];
      for (const side of [-1, 1]) {
        const lip = z + side * depth / 2;
        const a = [px, y + .065, lip], b = [px, y + rise + .06, z];
        for (const edge of [-1, 1]) {
          const c = [px + edge * .081, y + rise + .008, z], d = [px + edge * .081, y + .008, lip];
          if (side * edge < 0) {
            triangle(tile, a, b, c);
            triangle(tile, a, c, d);
          } else {
            triangle(tile, a, c, b);
            triangle(tile, a, d, c);
          }
        }
      }
    }
    block('#b77a55', x, y + rise + .025, z, width + .04, .12, .15);
  }
  function sign(title, x, y, front, color, maxWidth) {
    const pixel = Math.min(.084, maxWidth / (title.length * 6 + 2));
    const width = (title.length * 6 + 2) * pixel;
    block(dark, x, y, front, width + .1, .6, .105);
    block(color, x, y, front + .064, width, .49, .037);
    for (let i = 0; i < title.length; i++) {
      glyphs[title[i]].forEach((row, r) => {
        for (let start = 0; start < 5; start++) {
          if (!(row & (16 >> start))) continue;
          let end = start + 1;
          while (end < 5 && (row & (16 >> end))) end++;
          const left = x + (i * 6 + start - (title.length * 6 - 1) / 2) * pixel;
          const right = left + (end - start) * pixel;
          const top = y + (2.5 - r) * pixel, bottom = top - pixel * .95;
          const a = [left, bottom, front + .086], b = [right, bottom, front + .086];
          const c = [right, top, front + .086], d = [left, top, front + .086];
          triangle(chalk, a, b, c);
          triangle(chalk, a, c, d);
          start = end - 1;
        }
      });
    }
  }
  function cumbessia(lot, plaster, trim, title, porch) {
    const { x, z, width: w, depth: d } = lot;
    const eaves = porch ? 2.64 : 2.27;
    const front = z + d / 2;
    block(plaster, x, eaves / 2, z, w, eaves, d);
    block('#b8a289', x, .17, z, w + .035, .34, d + .04);
    coppi(x, z, w + .23, d + .3, eaves, .38);
    for (let i = 0; i < 7; i++) {
      const px = x + Math.sin(i * 8.2 + x) * w * .44;
      gem(i % 2 ? '#c5ae8a' : '#ddd0b2', px, .21 + (i * .361 % .59), front + .012, .31, .11, .027, i * .2);
    }
    const offset = porch ? 0 : -.45;
    block(dark, x + offset, .89, front + .021, .98, 1.8, .06);
    for (let i = -2; i <= 2; i++) block(trim, x + offset + i * .16, .88, front + .062, .15, 1.68, .029);
    block('#b9965d', x + offset + .22, .89, front + .087, .065, .075, .038);
    for (const side of (porch ? [-1, 1] : [1])) {
      const at = x + side * w * .30;
      block(chalk, at, 1.38, front + .027, .65, .65, .05);
      block('#484c40', at, 1.38, front + .06, .49, .50, .042);
      block(timber, at, 1.38, front + .09, .036, .50, .03);
      block(timber, at, 1.38, front + .09, .49, .038, .03);
      for (const shutter of [-1, 1]) {
        block(trim, at + shutter * .39, 1.38, front + .07, .224, .60, .068);
        block(dark, at + shutter * .39, 1.47, front + .11, .214, .025, .018);
      }
    }
    if (!porch) {
      block('#a59478', x + offset, .049, front + .15, 1.12, .09, .32);
      return;
    }
    for (let i = 0; i < 5; i++) block(i % 2 ? '#9f7b54' : '#ae8b60', x, .059, front + .13 + i * .17, w + .04, .108, .163);
    for (const post of porchPosts(lot)) {
      block(timber, post.x, 1.07, post.z, post.width, 1.99, post.depth);
      beam(timber, [post.x, 1.68, post.z], [post.x - Math.sign(post.x - x) * .37, 2.028, post.z], .082);
    }
    block(timber, x, 2.05, front + .89, w + .22, .13, .13);
    for (let i = 0; i < 5; i++) block(i % 2 ? '#99714e' : '#ad8860', x, 2.20 - i * .019,
      front + .10 + i * .20, w + .26, .067, .205);
    if (title) {
      if (title !== 'OSTERIA') {
        block(timber, x, 2.98, front + .027, w + .043, .85, .18);
        block(trim, x, 3.02, front + .129, w - .20, .72, .045);
        block(timber, x, 3.46, front + .07, w + .24, .17, .24);
      }
      sign(title, x, title === 'OSTERIA' ? 2.46 : 3.02, front + .20, trim, w - .58);
    }
    lantern(x + .78, 1.96, front + .14);
  }
  for (const lot of destinations) {
    if (lot.id === 'contatti') continue;
    const [plaster, trim, title] = facades[lot.id];
    cumbessia(lot, plaster, trim, title, true);
  }
  villageHouses.forEach((lot, i) => {
    cumbessia(lot, ['#efdfbd', '#e0c59b', '#e7dcc0'][i % 3], ['#52716b', '#914e3d', '#466b82'][i % 3], '', false);
  });

  const { x, z, width, depth } = chapel;
  const front = z + depth / 2;
  block('#efe5ce', x, 1.38, z, width - .2, 2.76, depth);
  block('#d6c6a6', x, .13, z, width, .25, depth + .11);
  coppi(x, z, width + .03, depth + .22, 2.76, .52);
  block(chalk, x, 2.22, front + .08, 2.45, 2.02, .28);
  block(chalk, x, .77, front + .26, 2.17, 1.52, .45);
  block('#526f65', x, .96, front + .51, 1.09, 1.9, .074);
  block('#8eae97', x, .97, front + .56, .043, 1.88, .02);
  slab('#d4b985', x, front + .53, 1.34, .67);
  for (const side of [-1, 1]) {
    block(chalk, x + side * .36, 3.59, front + .03, .29, .85, .32);
    beam(chalk, [x + side * .57, 3.91, front + .03], [x, 4.25, front + .03], .20);
    block('#a99772', x + side * .43, .85, front + .52, .048, 1.66, .012);
  }
  column('#9a6941', x, 3.58, front + .05, .16, .27, .14);
  block(dark, x, 4.41, front + .03, .063, .37, .07);
  block(dark, x, 4.44, front + .03, .25, .055, .07);

  const { x: railX, z: railZ } = hitchingRail;
  for (const dx of [-.93, .93]) block(timber, railX + dx, .47, railZ, .15, .94, .16);
  block(timber, railX, .74, railZ, 2.18, .15, .14);
  const { x: troughX, z: troughZ } = waterTrough;
  block('#ae997e', troughX, .21, troughZ, 1.38, .40, .63);
  block('#668e88', troughX, .413, troughZ, 1.17, .014, .48);
  for (const side of [-1, 1]) {
    block('#cab696', troughX + side * .642, .433, troughZ, .11, .07, .64);
    block('#cab696', troughX, .433, troughZ + side * .28, 1.27, .07, .09);
  }
  const wheelX = tavern.x + 2.22, wheelZ = tavern.z + tavern.depth / 2 + .14;
  ring(dark, wheelX, .49, wheelZ, .43, .43, .19);
  for (let i = 0; i < 4; i++) {
    const a = Math.PI * i / 4;
    beam(timber, [wheelX - .4 * Math.cos(a), .49 - .4 * Math.sin(a), wheelZ],
      [wheelX + .4 * Math.cos(a), .49 + .4 * Math.sin(a), wheelZ], .048);
  }
}
