import { fort, fountain, hillTrail, marketActs, osteria, osteriaTables, pier, signpost, stalls, tavern, tavernTable, terrainHeight, zones } from './island.js';

export function sculptZones({ block, beam, slab, column, gem, cone, roof, arch, ring, path, crate, lantern, awning }) {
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
  function outdoorTable({ x, z, width, depth, height }) {
    block('#a47750', x, height - .065, z, width, .13, depth);
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      block(wood, x + a * (width / 2 - .12), height / 2, z + b * (depth / 2 - .12), .12, height, .12);
    }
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
      } else if (stock === 'pane') {
        if (i < 2) column('#d5ae59', px, 1.25, pz, .19, .17, .19);
        else if (i < 4) gem('#a15f48', px, 1.23, pz, .16, .09, .25, -.32);
        else {
          gem('#c78c49', px, 1.25, pz, .21, .13, .25, -.26);
          for (const d of [-.09, .09]) block('#ecd5a0', px, 1.367, pz + d, .19, .02, .024, .35);
        }
      } else if (stock === 'ceramica') {
        const hue = [red, '#b78b56', teal][i % 3];
        gem(hue, px, 1.34, pz, .151, .18 + .08 * (i % 2), .14);
        column(hue, px, 1.50 + .07 * (i % 2), pz, .07, .12, .07);
        column(ivory, px, 1.57 + .07 * (i % 2), pz, .083, .033, .083);
        if (i % 2) for (const side of [-1, 1]) ring(hue, px + side * .13, 1.48, pz, .057, .09, .04);
      } else if (stock === 'carte' && i < 4) {
        block(i % 2 ? '#dfc18a' : '#d1ab76', px, 1.16, pz, .36, .026, .59, .27);
        beam('#a15d48', [px - .11, 1.176, pz - .12], [px + .1, 1.176, pz + .12], .023);
        if (i % 2) beam('#a15d48', [px + .07, 1.176, pz - .08], [px - .075, 1.176, pz + .089], .019);
      } else if (stock === 'carte') {
        block(i % 2 ? red : teal, px, 1.22, pz, .40, .13, .65, .16);
        for (const d of [-.20, .20]) block(ivory, px, 1.29, pz + d, .31, .028, .04, .16);
        block('#ac6b53', px, .59, z - .64, .39, 1.04, .062);
      } else if (stock === 'cambusa' && i < 3) {
        beam('#b6bdaf', [px - .16, 1.21, z + .42], [px + .04, 1.22, z - .37], .07);
        beam('#a78251', [px - .15, 1.23, z + .29], [px + .04, 1.23, z + .32], .048);
        beam(wood, [px - .16, 1.23, z + .46], [px - .12, 1.23, z + .31], .068);
      } else if (i % 2 === 0) barrel(px + .12, pz, 1.16, .61);
    }
    crate(x + Math.sign(x) * 1.38, z + 1.22);
    if (stock === 'rum') for (const dx of [-1, -.18, .65]) barrel(x + dx, z + 1.4);
    if (stock === 'pesce') for (let i = 0; i < 4; i++) {
      const px = x - .91 + i * .45, y = 2.07 + i % 2 * .09;
      beam(wood, [px, y, z - .94], [px, 2.43, z - .94], .022);
      gem(i % 2 ? '#a7ae98' : '#688c84', px, y - .15, z - .94, .105, .215, .075);
      gem('#a6ad99', px, y + .013, z - .94, .099, .065, .05);
    }
    if (stock === 'cambusa') {
      const px = x + .83, pz = z + .07;
      column(wood, px, 1.17, pz, .29, .10, .29);
      column(wood, px, 1.87, pz, .29, .075, .29);
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5;
        block('#a08054', px + Math.cos(a) * .264, 1.52, pz + Math.sin(a) * .264, .023, .69, .023);
      }
      gem('#538466', px, 1.45, pz, .104, .15, .091);
      gem('#af5945', px, 1.58, pz + .048, .098, .096, .082);
      gem('#d8b461', px, 1.56, pz + .126, .043, .049, .055);
      beam('#526d62', [px, 1.46, pz - .07], [px, 1.30, pz - .18], .049);
      const bx = x + 1.16, bz = z - 1.16;
      barrel(bx, bz);
      column('#e4d5ae', bx, .754, bz, .295, .025, .295);
      for (let i = 0; i < 4; i++) gem('#77968f', bx + (i - 1.5) * .12, .79, bz, .048, .045, .14, -.2);
    }
  }
  {
    const { x, z, width, depth } = marketActs.tent;
    const fabric = '#78576d';
    block(fabric, x, 1.29, z + depth / 2, width, 2.58, .11);
    for (const side of [-1, 1]) {
      block(fabric, x + side * width / 2, 1.29, z, .11, 2.58, depth);
      block('#a47786', x + side * 1.42, 1.19, z - depth / 2, .85, 2.37, .10);
    }
    roof(fabric, x, 2.86, z, width + .32, 1.13, depth * .64);
    block(wood, x, .58, z + .32, 1.55, 1.13, .72);
    gem('#a4b9a5', x, 1.30, z + .32, .21, .2, .21);
    lantern(x - 1.15, 2.19, z - depth / 2 - .1);
    lantern(x + 1.15, 2.19, z - depth / 2 - .1);
  }
  {
    const { x, z } = marketActs.auction;
    block(wood, x, .18, z, 2.65, .35, 1.82);
    crate(x + .73, z + .36, .36);
    crate(x - .93, z + .45, .36);
    barrel(x - 1.52, z + .92);
    block('#dfc48d', x, 1.24, z + .65, .68, .38, .08);
    block(wood, x, .72, z + .67, .11, .81, .11);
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
    lantern(x - 1.37, 2.14, front + .34);
    lantern(x + 1.37, 2.14, front + .34);
    for (const side of [-1, 1]) {
      block(wood, x + side * 1.99, .51, front + .55, .94, .14, .41);
      for (const dx of [-.31, .31]) block(stone, x + side * 1.99 + dx, .24, front + .55, .11, .48, .24);
      beam(wood, [x + side * .85, 3.08, front + .28], [x + side * .85, 3.21, front + .27], .05);
    }
    barrel(x + 2.62, front + 1.44);
    barrel(x - 2.42, front + .98, 0, 1.12);
    outdoorTable(tavernTable);
  }
  {
    const { x, z, width, depth } = osteria;
    const front = z + depth / 2;
    block('#b9ac87', x, .47, z, width, .94, depth);
    block('#dfc7a0', x, 1.86, z, width, 2.3, depth);
    roof('#ab7055', x, 3.04, z, width + .38, 1.16, depth * .66);
    block('#3e4939', x, 1.02, front + .04, 1.29, 2.04, .09);
    for (const side of [-1, 1]) {
      block('#577057', x + side * 1.79, 1.66, front + .08, 1.05, .88, .14);
      block('#e8d7af', x + side * 1.79, 1.21, front + .18, 1.12, .09, .26);
      block(wood, x + side * 2.53, 1.23, front + 2.75, .16, 2.46, .16);
      block(wood, x + side * 2.53, 2.41, front + 1.39, .19, .15, 2.84);
      beam(wood, [x + side * .98, 3.12, front + .15], [x + side * .98, 3.3, front + .09], .052);
      lantern(x + side * .92, 2.10, front + .16);
      barrel(x + side * 2.87, front + .56);
    }
    slab('#ceb386', x, front + 1.62, 3.06, 2.23);
    for (let i = 0; i < 9; i++) {
      const px = x - 2.48 + i * .62;
      block(wood, px, 2.46, front + 1.38, .089, .13, 2.91);
      for (let j = 0; j < 4; j++) {
        const pz = front + .45 + j * .67 + .12 * Math.sin(i * 4);
        gem(['#63804e', '#849357', '#506c4b'][(i + j) % 3], px, 2.54 - .11 * (j === 3), pz, .46, .15, .45, i);
        if (j === 3 && i % 2) gem('#6f5159', px, 2.27, pz, .12, .18, .11);
      }
    }
    for (const table of osteriaTables) {
      outdoorTable(table);
      column('#a0654a', table.x - .22, 1.02, table.z, .09, .18, .09);
    }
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
  block(wood, signpost.x, signpost.height / 2, signpost.z, .21, signpost.height, .22, -.18);
  column(stone, signpost.x, .16, signpost.z, .33, .33, .33);
  gem('#cfab71', signpost.x, signpost.height, signpost.z, .155, .16, .155, .2);
  for (const [color, y, radius, h] of [[stone, .16, 1.56, .3], ['#c8b797', .36, 1.4, .24], ['#72a8a0', .492, 1.22, .034], ['#d9c6a3', .69, .29, .48], ['#c6ae8a', .96, .71, .14], ['#8bb4aa', 1.041, .59, .028], ['#ddc8a2', 1.13, .16, .18]]) {
    column(color, fountain.x, y, fountain.z, radius, h, radius);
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
