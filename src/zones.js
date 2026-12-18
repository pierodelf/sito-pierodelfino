import { fort, hillTrail, pier, stalls, tavern, terrainHeight, zones } from './island.js';

export function sculptZones({ block, slab, column, gem, cone, roof, arch, ring, path, crate, lantern, awning }) {
  const cream = '#eddbb0';
  const wood = '#775841';
  const stone = '#b1a48b';
  const teal = '#528b84';
  const red = '#b3614e';
  const sand = '#eacb8f';
  const ivory = '#f2e2b9';

  function barrel(x, z, y = 0, scale = 1) {
    column(wood, x, y + .37 * scale, z, .345 * scale, .72 * scale, .345 * scale);
    column('#a07a50', x, y + .38 * scale, z, .37 * scale, .43 * scale, .37 * scale);
    for (const dy of [.17, .57]) column('#55534c', x, y + dy * scale, z, .376 * scale, .066 * scale, .376 * scale);
    column('#b78d5f', x, y + .733 * scale, z, .308 * scale, .03 * scale, .308 * scale);
  }
  path(0, 16.1, 0, 27.5, 3);
  block('#ad9775', 0, -.019, 23.35, 25.1, .115, 9.55);
  for (let row = 0; row < 10; row++) for (let i = 0; i < 23; i++) {
    const x = (i - 11) * 1.08 + (row % 2) * .43;
    block(['#bda582', '#b19b7c', '#c4aa85', '#ab9475'][(i * 3 + row * 5) % 4], x, .043, 19.1 + row * .96, 1.02, .037, .89);
  }
  for (const side of [-1, 1]) for (let i = 0; i < 9; i++) {
    block(stone, side * (5 + i * 1.09), -.19, 27.85 - i * .13, 1.05, .58, 1.2);
    block('#c5aa83', side * (5 + i * 1.09), .092, 27.85 - i * .13, 1.05, .15, 1.24);
  }
  const edge = pier.width / 2 - .28;
  for (let i = 0; i < 34; i++) {
    const z = pier.start + (i + .5) * (pier.end - pier.start) / 34;
    block(i % 5 ? '#a77b51' : '#8f6745', 0, pier.height - .065, z, pier.width, .13, .355);
    if (i % 6 === 0) for (const side of [-1, 1]) {
      block(wood, side * edge, .13, z, .27, 1.24, .28);
      block(cream, side * edge, .69, z, .29, .07, .29);
    }
  }
  for (const { x, z, color, stock } of stalls) {
    awning(x, 2.51 + .13 * (stock === 'rum'), z - .94, 3.7, 2.05, [color, ivory]);
    block(wood, x, .54, z, 3.05, 1, 1.13);
    block('#d4ae7d', x, 1.08, z, 3.14, .14, 1.26);
    block(color, x, .72, z - .585, 2.55, .23, .045);
    for (let i = 0; i < 6; i++) {
      const px = x + (i - 2.5) * .46;
      const pz = z + .15 * (i % 3 - 1);
      if (stock === 'pesce') {
        gem(i % 3 ? '#8ca9a6' : red, px, 1.17, pz, .22, .073, .11, -.24);
        gem('#b0bfaa', px - .18, 1.17, pz - .04, .085, .062, .07, .42);
      } else if (stock === 'spezie' || stock === 'frutta') {
        const hues = stock === 'spezie' ? ['#c78d3e', '#ad563e', '#88614d'] : ['#d39a49', '#a96241', '#827f48'];
        column('#795a43', px, 1.19, pz, .21, .11, .21);
        for (let n = 0; n < 4; n++) gem(hues[i % 3], px + Math.cos(n * 2.4) * .105, 1.27 + n * .016,
          pz + Math.sin(n * 2.4) * .096, .116, .105, .113);
      } else if (stock === 'stoffe') {
        block([teal, red, '#c7a55e'][i % 3], px, 1.25, pz, .38, .18, .65, .13 * (i % 2));
        block(ivory, px, 1.35, pz - .18, .38, .024, .049, .13 * (i % 2));
      } else if (i % 2 === 0) barrel(px + .12, pz, 1.16, .61);
    }
    crate(x + Math.sign(x) * 1.38, z + 1.22);
    if (stock === 'rum') for (const dx of [-1, -.18, .65]) barrel(x + dx, z + 1.4);
  }
  for (const side of [-1, 1]) {
    const x = side * 4.05, z = side < 0 ? 33.4 : 30.65;
    block(stone, x, .28, z, .91, .44, .91);
    block(wood, x, 2.31, z, .31, 4.4, .31);
    block(wood, x + side * .98, 4.48, z, 2.43, .27, .26);
    block(wood, x + side * .51, 3.76, z, .18, 1.65, .19, 0, -side * .71);
    block('#8c775a', x + side * 2.03, 3.15, z, .055, 2.53, .055);
    crate(x + side * 2.03, z, 1.79);
    lantern(x, 2.87, z + .24);
    barrel(x - side * .54, z + .78, pier.height);
  }
  {
    const { x, z, width, depth } = tavern;
    block(stone, x, .36, z, width, .71, depth);
    block('#caa784', x, 1.76, z, width, 2.23, depth);
    roof('#835344', x, 3.22, z, width + .36, .98, depth * .61);
    const front = z + depth / 2;
    for (const dx of [-2.36, -1.05, 1.05, 2.36]) block(wood, x + dx, 1.58, front + .04, .18, 2.64, .19);
    block(wood, x, 2.56, front + .06, width, .22, .23);
    block('#4f483c', x, 1.04, front + .08, 1.29, 1.97, .22);
    awning(x, 2.31, front + .08, 4.55, 1.1, ['#815146', '#ccb389']);
    block(wood, x + 1.42, 2.97, front + .53, 1.45, .39, .09);
    ring('#d8b278', x + 1.42, 2.99, front + .59, .14, .14, .08);
    block('#d8b278', x + 1.42, 2.87, front + .592, .048, .22, .026);
    block('#d8b278', x + 1.42, 2.821, front + .593, .33, .048, .026);
    lantern(x - 1.37, 2.14, front + .34);
    for (const dx of [-1.85, 1.83]) barrel(x + dx, front + .78, 0, .91);
  }
  {
    const { x, z, width } = fort;
    block('#a48e73', x, 2.33, z, width, 4.66, width);
    block(stone, x, 4.32, z, width + .23, .28, width + .23);
    for (let side = 0; side < 4; side++) for (const d of [-1.53, -.49, .53, 1.53]) {
      const a = side * Math.PI / 2;
      block(stone, x + Math.cos(a) * d + Math.sin(a) * 1.64, 4.81, z - Math.sin(a) * d + Math.cos(a) * 1.64,
        .55, .62, .56, a);
    }
    for (const dx of [-.9, .9]) block('#555045', x + dx, 3.41, z + width / 2 + .018, .18, .67, .046);
    block(wood, x, .95, z + width / 2 + .04, .77, 1.88, .14);
    lantern(x + .67, 2.24, z + width / 2 + .25);
    for (const dx of [-.88, .88]) {
      block(wood, x + dx, 4.75, z + .78, .56, .51, .87);
      block('#494642', x + dx, 5.11, z + 1.04, .37, .35, 1.52);
    }
  }
  for (const [x, z, a] of [[-4.2, 29.1, -.08], [4.75, 28.85, .21]]) {
    for (let i = 0; i < 6; i++) {
      block('#a58a61', x + (i - 2.5) * .25, .57, z, .025, 1.08, .039, a, .51);
      block('#a58a61', x + (i - 2.5) * .25, .57, z, .025, 1.08, .039, a, -.51);
    }
    for (let i = 0; i < 5; i++) gem(i % 2 ? '#daba7f' : '#bb7053', x + (i - 2) * .28, .1, z, .105, .15, .1);
  }
  for (const side of [-1, 1]) for (const z of [29.6, 39.05]) {
    column(wood, side * edge, .37, z, .14, .47, .14);
    ring(cream, side * edge, .51, z, .16, .16, .15);
  }
  column(wood, -14.75, .19, 26.7, .15, .38, .15);
  const anchorX = 3.11;
  const anchorZ = 27.43;
  ring('#55534b', anchorX, .85, anchorZ, .25, .25, .3);
  block('#55534b', anchorX, .44, anchorZ, .105, .72, .11);
  block('#55534b', anchorX, .57, anchorZ, .65, .11, .11);
  for (const side of [-1, 1]) block('#55534b', anchorX + side * .21, .18, anchorZ, .43, .13, .12, 0, side * .49);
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
  const lookout = zones.find(zone => zone.symbol === '△');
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
