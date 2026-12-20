import { giantsTomb, nuraghi, nuragicHuts, nuragicLobes, nuragicWalls, sacredWell, terrainHeight } from './island.js';

const colors = ['#9b8b71', '#8c7e68', '#a89a80', '#817664', '#b0a086', '#766c5c'];
const tau = Math.PI * 2;
const fraction = n => n - Math.floor(n);
const variation = (i, j) => fraction(Math.sin(i * 31.7 + j * 11.9 + 2) * 8427.1);
const shade = (i, j) => colors[Math.floor(variation(i + 12, j + 4) * colors.length)];

export function sculptNuraghi({ masonry, block, cone, gem, slab, stud }) {
  function tower(x, z, radius, height, door = false, stoneOnly = false) {
    const y = terrainHeight(x, z);
    const rows = Math.ceil(height / .46);
    const rise = height / rows;
    for (let row = 0; row < rows; row++) {
      const r = radius * (1 - .29 * row / rows);
      const count = Math.ceil(tau * r / (stoneOnly ? .78 : 1.03));
      const step = tau / count;
      for (let i = 0; i < count; i++) {
        const a = (i + (row % 2) * .5) * step;
        const rr = r + (variation(i, row) - .5) * .14;
        const px = x + Math.sin(a) * rr, pz = z + Math.cos(a) * rr;
        const slit = door && row === rows - 4 && Math.cos(a) < -.86 && Math.abs(px - x) < .45;
        const opening = door && row * rise < 2.08 && Math.cos(a) > .68 && Math.abs(px - x) < 1.18 - row * .045;
        if (opening || slit) continue;
        const bottom = row ? y : Math.min(y, terrainHeight(px, pz)) - .07;
        const h = rise + y - bottom + .024;
        const color = shade(i, row);
        const pieceHeight = h * (.95 + variation(i + 3, row) * .10);
        masonry(color, px, bottom + row * rise + h / 2, pz,
          step * r * 1.085, pieceHeight, stoneOnly ? .62 : .79, a + (variation(i + 2, row) - .5) * .13);
        if (row === rows - 1) stud(color, px, bottom + row * rise + (h + pieceHeight) / 2, pz, .19);
      }
    }
    if (door) {
      masonry('#887b66', x, y + 2.24, z + radius * .884, 2.49, .45, .98, 0);
      for (let k = 0; k < 5; k++) {
        const h = 2 + k * .39, r = radius * (.53 - k * .084);
        for (let i = 0; i < 9; i++) {
          const a = tau * (i + k * .5) / 9;
          masonry(shade(i, k), x + Math.sin(a) * r, y + h, z + Math.cos(a) * r, r * .9, .43, .87, a);
        }
      }
      slab('#a99b7a', x, z + .88, .77, 2.1, 0, y + .02);
      for (const side of [-1, 1]) {
        for (let k = 0; k < 4; k++) masonry(shade(k, side), x + side * (1.34 - k * .037), y + .2 + k * .45,
          z + radius * .57, .77, .47, radius * .78, 0);
      }
    }
    slab('#766c5c', x, z, radius * .715, radius * .715, 0, y + height - .06);
  }

  for (const site of nuraghi) {
    tower(site.x, site.z, site.radius, site.height, true);
    if (!site.complex) continue;
    for (const lobe of nuragicLobes) tower(site.x + lobe.x, site.z + lobe.z, lobe.radius, 3.26);
    for (const wall of nuragicWalls) {
      const longX = wall.width > wall.depth;
      const size = longX ? wall.width : wall.depth;
      const yaw = longX ? 0 : Math.PI / 2;
      const columns = Math.ceil(size / .73);
      for (let row = 0; row < 6; row++) for (let i = 0; i < columns; i++) {
        const step = size / columns;
        const shift = (i - (columns - 1) / 2 + (row % 2 ? .15 : -.15)) * step;
        const x = site.x + wall.x + (longX ? shift : 0);
        const z = site.z + wall.z + (longX ? 0 : shift);
        const h = row === 0 ? .83 : .39;
        masonry(shade(i, row), x, terrainHeight(x, z) + (row ? row * .39 : .09), z, step * 1.11, h, 1.05 - row * .065, yaw);
      }
    }
  }
  for (const hut of nuragicHuts) {
    const { x, z, width } = hut, r = width * .49;
    const ground = terrainHeight(x, z);
    for (let j = 0; j < 3; j++) for (let i = 1; i < 12; i++) {
      const a = tau * (i + .12 * (j % 2)) / 12;
      masonry(shade(i, j), x + Math.sin(a) * r, ground + .19 + j * .34, z + Math.cos(a) * r, .67, .38, .53, a);
    }
    const y = ground + 1.51;
    cone('#ba9960', x, y, z, r + .32, 1.25, r + .32);
    cone('#9f814d', x, y - .37, z, r + .38, .48, r + .38);
    cone('#c3a16c', x, y + .29, z, r * .73, .81, r * .73);
  }
  {
    const { x, z } = sacredWell;
    const y = terrainHeight(x, z);
    slab('#3f514c', x, z - .65, .72, .81, 0, y + .055);
    for (let i = 0; i < 5; i++) {
      masonry(shade(i, 4), x, y + .025 + i * .07, z + .17 + i * .28, 1.39, .13 + i * .12, .32, 0);
    }
    for (let j = 0; j < 4; j++) for (let i = 0; i < 10; i++) {
      const a = (i - 4.5) * .41 + Math.PI;
      const r = .94 - j * .085;
      masonry(shade(i + 3, j), x + Math.sin(a) * r, y + .19 + j * .26, z - .53 + Math.cos(a) * r, .44, .28, .42, a);
    }
    for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {
      masonry(shade(i, side), x + side * .95, y + .37 + i * .035, z + i * .45, .48, .53, .51, side * .09);
    }
  }
  {
    const { x, z } = giantsTomb;
    const y = terrainHeight(x, z);
    for (const side of [-1, 1]) for (let i = 1; i < 5; i++) {
      masonry(shade(i, side), x + side * i * .41, y + .43 - i * .047, z + .075 * i * i, .52, .91 - i * .08, .35, -side * i * .13);
    }
    masonry('#a09479', x, y + .84, z, 1.12, 1.61, .51, 0);
    gem('#a09479', x, y + 1.49, z, .60, .52, .36);
    block('#4b4b3d', x, y + .16, z + .255, .32, .33, .055);
    for (let i = 0; i < 7; i++) masonry(shade(i, 8), x, y + .32, z - .38 - i * .42, 1.03, .63, .54, (i % 2 - .5) * .2);
  }
}
