import { hillTrail, pier, terrainHeight, zones } from './island.js';

export function sculptZones({ block, slab, column, gem, cone, roof, arch, ring, path, crate, lantern, awning }) {
  const cream = '#eddbb0';
  const wood = '#775841';
  const stone = '#b1a48b';
  const teal = '#528b84';
  const red = '#b3614e';
  const sand = '#eacb8f';
  const ivory = '#f2e2b9';

  path(0, 20.1, 0, 30.1, 3);
  path(0, 24.1, -7.45, 25.4, 2.6);
  path(0, 24.1, 7.45, 25.4, 2.6);
  slab(sand, 0, 28, 10.4, 3.75, 0, .031);
  for (let i = 0; i < 34; i++) {
    const z = pier.start + (i + .5) * (pier.end - pier.start) / 34;
    block(i % 5 ? '#ae8862' : '#987452', 0, pier.height - .065, z, pier.width, .13, .355);
    if (i % 6 === 0) for (const side of [-1, 1]) {
      block(wood, side * 3.15, .13, z, .22, 1.24, .22);
      block(cream, side * 3.15, .69, z, .238, .07, .238);
    }
  }
  for (const side of [-1, 1]) {
    const x = side * 6;
    const z = 26.1;
    const color = side === -1 ? teal : red;
    awning(x, 2.47, z - .73, 4.33, 1.66, [color, ivory]);
    block(wood, x, .52, z, 3.87, 1.02, 1.14);
    block('#d4ae7d', x, 1.04, z, 4.08, .14, 1.3);
    block('#3e5c57', x, .71, z - .609, 2.35, .23, .045);
    for (let i = 0; i < 7; i++) {
      const px = x + (i - 3) * .47;
      const pz = z + .12 * (i % 3 - 1);
      gem(i > 4 ? '#c17558' : '#8ca9a6', px, 1.155, pz, .24, .07, .096, -.26);
      gem('#b0bfaa', px - .22, 1.17, pz - .04, .105, .075, .042, .42);
    }
    crate(x - side * 1.78, z - .89); crate(x + side * 2.21, z + .77);
    column('#bf9862', side * 3.56, .37, 28.3, .31, .74, .3);
    lantern(side * 3.55, 1.28, 28.3);
  }
  for (const [x, z, a] of [[-4.2, 29.1, -.08], [4.75, 28.85, .21]]) {
    for (let i = 0; i < 6; i++) {
      block('#a58a61', x + (i - 2.5) * .25, .57, z, .025, 1.08, .039, a, .51);
      block('#a58a61', x + (i - 2.5) * .25, .57, z, .025, 1.08, .039, a, -.51);
    }
    for (let i = 0; i < 5; i++) gem(i % 2 ? '#daba7f' : '#bb7053', x + (i - 2) * .28, .1, z, .105, .15, .1);
  }
  const ropes = [[-3.05, 34.65, -4.82, 35.4], [3.06, 36.1, 4.9, 37.85], [3.05, 34.55, 6.54, 34.6]];
  for (const [ax, az, bx, bz] of ropes) {
    block('#a88d62', (ax + bx) / 2, .34, (az + bz) / 2, .036, .036, Math.hypot(bx - ax, bz - az), Math.atan2(bx - ax, bz - az));
    ring(cream, ax, .42, az, .18, .18, .17);
  }
  for (const [x, z] of [[-2.22, 32.6], [2.38, 30.55], [-2.4, 35.55]]) {
    crate(x, z, pier.height + .24);
  }

  path(0, 12.6, 22.35, 12.6, 2.35);
  slab('#edd098', 24.1, 13.9, 8.45, 5.7, -.12, .034);
  slab('#e5be83', 24.8, 13.8, 6.15, 3.6, -.12, .041);
  for (const [x, z, color] of [[21.6, 14.7, '#ba644e'], [25.15, 10.7, '#5b8c88'], [28.5, 13.2, '#bc945f']]) {
    column(wood, x, .97, z, .047, 1.9, .047);
    cone(color, x, 1.95, z, 1.38, .52, 1.38);
    cone(ivory, x, 1.994, z, .75, .46, .75);
    gem(wood, x, 2.24, z, .079, .089, .079);
    slab('#c9a877', x + .4, z - .35, 1.18, .47, -.32, .049);
    block(color, x, .041, z + 1.43, .84, .045, 1.46, -.22);
    for (let j = 0; j < 4; j++) block(ivory, x + .11, .072, z + .93 + j * .27, .67, .014, .044, -.22);
  }
  block('#ad8b60', 22.5, .37, 12.29, .8, .76, .64, -.1);
  gem('#ecb36e', 26.91, .25, 16.1, .29, .29, .29);

  path(-10, 6.74, -19.85, 5.34, 2.5);
  slab('#b2a483', -20.12, 4.28, 5.65, 4.5, 0, .032);
  slab('#dfc9a1', -20.12, 4.28, 5.35, 4.22, 0, .037);
  for (let i = 0; i < 9; i++) {
    block('#c2ae8a', -20.11, .043, .91 + i * .72, i % 8 === 0 ? 6.3 : 8.8, .018, .026);
  }
  const cx = -20;
  const cz = -.85;
  block(stone, cx, .27, cz, 6.7, .47, 4.2);
  block('#dec498', cx, 1.56, cz, 5.48, 3.02, 3.65);
  roof('#a75f4b', cx, 3.43, cz, 5.75, .88, 2.47);
  block(cream, cx, .18, 1.38, 1.8, .31, .82);
  block('#71847b', cx, 1.05, 1.01, 1.13, 1.79, .11);
  arch('#71847b', cx, 1.91, 1.04, .565, .49, .16);
  arch('#bca482', cx, 2.86, 1.01, .42, .42, .14);
  arch('#78938b', cx, 2.87, 1.11, .31, .31, .06);
  const tower = cx - 2.58;
  block('#c9b08b', tower, 2.56, cz - .57, 1.43, 5.13, 1.48);
  block('#e0c99e', tower, 4.28, cz - .57, 1.68, .16, 1.62);
  block('#665c4d', tower, 4.91, cz + .185, .57, .92, .065);
  arch('#665c4d', tower, 5.31, cz + .204, .29, .27, .067);
  column('#be9562', tower, 4.87, cz + .237, .24, .34, .18);
  block(cream, tower, 5.52, cz - .57, 1.67, .24, 1.62);
  cone('#927059', tower, 5.94, cz - .57, 1.08, .73, 1.08);
  gem('#d2b86f', tower, 6.36, cz - .57, .113, .16, .113);
  const fountain = [-20.04, 5.19];
  for (const [color, y, radius, h] of [[stone, .16, 1.56, .3], ['#c8b797', .36, 1.4, .24], ['#72a8a0', .492, 1.22, .034], ['#d9c6a3', .69, .29, .48], ['#c6ae8a', .96, .71, .14], ['#8bb4aa', 1.041, .59, .028], ['#ddc8a2', 1.13, .16, .18]]) {
    column(color, fountain[0], y, fountain[1], radius, h, radius);
  }
  for (const side of [-1, 1]) {
    const x = -20.1 + side * 3.65;
    block(wood, x, .4, 6.37, 1.82, .16, .55);
    block(wood, x, .68, 6.62, 1.82, .39, .12);
    for (const s of [-1, 1]) block(stone, x + s * .63, .19, 6.38, .13, .38, .44);
    lantern(x, 2.18, 4.03);
    column(wood, x, 1.16, 4, .055, 2.26, .055);
  }

  for (let i = 0; i + 1 < hillTrail.length; i++) {
    const [ax, az] = hillTrail[i], [bx, bz] = hillTrail[i + 1];
    const distance = Math.hypot(bx - ax, bz - az);
    for (let j = 0; j <= Math.ceil(distance * 2); j++) {
      const t = j / Math.ceil(distance * 2);
      const x = ax + (bx - ax) * t, z = az + (bz - az) * t;
      slab('#d5bb83', x, z, .97, .66, Math.atan2(bx - ax, bz - az), terrainHeight(x, z) + .145);
    }
  }
  const lookout = zones[3];
  const top = terrainHeight(lookout.x, lookout.z);
  slab('#cabb8a', lookout.x, lookout.z, 2.43, 1.9, -.24, top + .07);
  for (let i = 0; i < 7; i++) {
    const angle = Math.PI * (.12 + .125 * i);
    const x = lookout.x - Math.sin(angle) * 2.05, z = lookout.z + Math.cos(angle) * 1.73;
    const y = terrainHeight(x, z);
    block(wood, x, y + .62, z, .13, 1.24, .13);
    if (i < 6) block('#987751', x - Math.cos(angle) * .34, y + 1.06, z - Math.sin(angle) * .34, .75, .1, .096, angle);
  }
  column('#755f47', lookout.x + .65, top + .43, lookout.z - .63, .09, .86, .09);
  block('#aa8353', lookout.x + .65, top + .95, lookout.z - .63, .79, .22, .3, -.67);
}
