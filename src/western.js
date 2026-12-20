import { chapel, destinations, hitchingRail, porchPosts, tavern, villageHouses, waterTrough } from './island.js';
import { signMount } from './building-signs.js';

const timber = '#855327', dark = '#49382c', chalk = '#f0e3c5';
const facades = {
  servizi: ['#ffedc9', '#007c80'],
  portfolio: ['#ffbf60', '#b43128'],
  'chi-sono': ['#f9dcaa', '#247cae'],
  risorse: ['#fff1c8', '#177640'],
  taverna: ['#ffbb61', '#a64024'],
  osteria: ['#ffe0a5', '#32844b'],
};

export function sculptWestern({ block, beam, slab, ring, column, lantern, stud }) {
  function coppi(x, z, width, depth, y, rise) {
    const count = Math.ceil(width / .72);
    for (let row = 0; row < 3; row++) {
      const step = rise / 3;
      const deep = depth * (1 - row * .29);
      const shade = ['#b22521', '#ce3320', '#e44b29'][row];
      block(shade, x, y + (row + .5) * step, z, width, step - .014, deep);
      for (let i = 0; i < count; i++) {
        const px = x + ((i + .5) / count - .5) * width;
        for (const side of [-1, 1]) stud(shade, px, y + (row + 1) * step, z + side * deep * .44, .142);
      }
    }
  }
  function cumbessia(lot, plaster, trim, porch) {
    const { x, z, width: w, depth: d } = lot;
    const eaves = porch ? 2.64 : 2.27;
    const front = z + d / 2;
    for (let row = 0; row < 6; row++) {
      const cols = Math.ceil(w / 1.35) + row % 2;
      for (let col = 0; col < cols; col++) {
        block(plaster, x + ((col + .5) / cols - .5) * w, (row + .5) * eaves / 6, z, w / cols - .023, eaves / 6 - .020, d);
      }
    }
    block('#b8a289', x, .17, z, w + .035, .34, d + .04);
    coppi(x, z, w + .23, d + .3, eaves, .38);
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
    if (lot.id !== 'osteria') {
        block(timber, x, 2.98, front + .027, w + .043, .85, .18);
        block(trim, x, 3.02, front + .129, w - .20, .72, .045);
        block(timber, x, 3.46, front + .07, w + .24, .17, .24);
    }
    const mount = signMount(lot);
    block(dark, x, mount.y, mount.z - .065, mount.width + .12, .69, .12);
    lantern(x + .78, 1.96, front + .14);
  }
  for (const lot of destinations) {
    if (lot.id === 'contatti') continue;
    const [plaster, trim] = facades[lot.id];
    cumbessia(lot, plaster, trim, true);
  }
  villageHouses.forEach((lot, i) => {
    cumbessia(lot, ['#efdfbd', '#ffc581', '#e7dcc0'][i % 3], ['#198874', '#b54132', '#2277ac'][i % 3], false);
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
