import { BoxGeometry, Group, Mesh, MeshLambertMaterial } from 'three';
import { coastPoint, hinterland, terrainHeight, trabocchi } from './island.js';

export function sculptHinterland({ block, beam, slab, column, gem, cone, lantern, crate }) {
  const wood = '#765c44', cream = '#e5d0a3', stone = '#a79a7d', sand = '#e6ca96';
  const { olives, vineyard, windmill, ruins, cove, yard } = hinterland;
  function trail(points) {
    for (let i = 1; i < points.length; i++) {
      const [ax, az] = points[i - 1], [bx, bz] = points[i];
      const total = Math.ceil(Math.hypot(bx - ax, bz - az));
      for (let j = 0; j < total; j++) {
        const x = ax + (bx - ax) * j / total, z = az + (bz - az) * j / total;
        slab(sand, x, z, 1.02, .79, Math.atan2(az - bz, bx - ax), terrainHeight(x, z) + .18);
        if (j % 8 === 2) {
          block(wood, x + 1.14, terrainHeight(x + 1.14, z) + .76, z, .08, 1.52, .08);
          lantern(x + 1.14, terrainHeight(x + 1.14, z) + 1.49, z);
        }
      }
    }
  }
  const east = trabocchi[0].start, west = trabocchi[1].start;
  trail([[24, 13], [29, 13], [34, 10], [east.x, east.z]]);
  trail([[-23, 3], [-28, 0], [-34, 1], [-36, -3], [-37, -8], [west.x, west.z]]);
  trail([[-23, -15], [-23, -20], [-16, -25], [-7, -28], [cove.x, cove.z], [11, -29], [17, -25], [23, -19], [24, -13], [17, -9]]);
  for (let row = 0; row < 3; row++) for (let i = 0; i < 5; i++) {
    const x = olives.x - 5.6 + i * 2.8 + (row % 2) * .9, z = olives.z - 3 + row * 2.75;
    const y = terrainHeight(x, z);
    column(wood, x, y + .69, z, .24, 1.43, .21, i, .13);
    for (let j = 0; j < 4; j++) {
      const a = i + j * 2.4, px = x + Math.sin(a) * .62, pz = z + Math.cos(a) * .69;
      beam(wood, [x, y + .83, z], [px, y + 1.63, pz], .115);
      gem(['#6b7952', '#829067', '#9ba174'][j % 3], px, y + 1.76 + .18 * (j % 2), pz, .95, .69, .81, a);
    }
  }
  for (let row = 0; row < 4; row++) {
    const z = vineyard.z - 7 + row * 2, y = .17 + (3 - row) * .13;
    slab('#a9946b', 20, z, 6.3, 1.10, 0, y);
    for (let i = 0; i < 11; i++) {
      const x = 14.8 + i * 1.01;
      block(i % 2 ? stone : '#b8ab89', x, y / 2, z + .77, .96, y + .06, .24);
      if (i % 2 === 0) block(wood, x, y + .45, z, .09, .94, .10);
      gem(i % 3 ? '#526e44' : '#788748', x, y + .60, z, .59, .29, .42, i);
      if (i % 2) gem('#735361', x + .2, y + .43, z + .24, .12, .15, .09);
    }
    beam(wood, [14.8, y + .43, z], [24.9, y + .43, z], .031);
  }
  {
    const { x, z } = windmill;
    column(stone, x, .26, z, 1.70, .53, 1.70);
    column(cream, x, 1.86, z, 1.46, 3.05, 1.46);
    cone('#805b48', x, 4.07, z, 1.72, 1.58, 1.72);
    block('#4b4435', x, .70, z + 1.43, .67, 1.31, .12);
    block(wood, x, 2.97, z + 1.5, .91, .62, .18);
    lantern(x - .65, 1.76, z + 1.35);
  }
  {
    const { x, z } = ruins, y = terrainHeight(x, z) - .38;
    for (let course = 0; course < 7; course++) for (let i = 0; i < 12; i++) {
      if ((i > 0 && i < 3 && course < 4) || (i * 7 + course * 3) % 13 < course - 1) continue;
      const a = (i + (course % 2) * .35) * Math.PI / 6;
      block(i % 3 ? stone : '#888773', x + Math.cos(a) * 1.48, y + course * .43, z + Math.sin(a) * 1.48, .71, .405, .52, -a + Math.PI / 2);
    }
  }
  {
    const p = coastPoint(-1.51, .967);
    slab(sand, cove.x, cove.z - 1, 6.9, 3.9, .1, .065);
    for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
      gem(i % 2 ? stone : '#848879', p.x + side * (4.6 + i * 1.01), .2 + (i % 3) * .49, p.z + .17 * i, 2.1, 2.32, 1.85, i + .3);
    }
    const x = p.x + 6.6, z = p.z + .62;
    for (const side of [-1, 1]) gem('#707568', x + side * 1.25, .64, z, .78, 1.1, 1.1, .12);
    gem('#8c8d79', x, 1.78, z, 2.12, .73, 1.05, .36);
    block('#313d36', x, .60, z - .66, 1.83, 1.43, .14);
    beam('#524635', [p.x - 2.25, -.17, p.z + .2], [p.x + 2.73, 1.14, p.z - 2.6], .31);
    for (let i = 0; i < 7; i++) {
      const px = p.x - 1.9 + i * .63, pz = p.z - .24 - i * .35, y = .02 + i * .12;
      beam(wood, [px, y, pz], [px + .28, y + .71, pz + .88], .13);
      beam('#624f3d', [px, y, pz], [px - .54, y + .84, pz - .84], .13);
    }
    beam(wood, [p.x + .22, .47, p.z - 1.28], [p.x - 1.38, 2.25, p.z - 1.7], .17);
  }
  {
    const { x, z } = yard;
    slab(sand, x, z, 6.1, 3.5, -.22);
    for (let i = 0; i < 9; i++) {
      const px = x - 3.8 + i * .94, w = 1.42 * Math.sin(Math.PI * (i + 1) / 10);
      for (const side of [-1, 1]) beam(wood, [px, .45, z], [px, 1.71 + (i - 4) ** 2 * .018, z + side * w], .16);
      if (i % 2 === 0) block('#987453', px, .22, z, .19, .44, 2.7);
    }
    for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {
      beam(i % 2 ? '#ad8153' : wood, [x - 4.2, 1.34 + i * .17, z + side * .5], [x + 4.2, 1.55 + i * .17, z + side * .6], .16);
    }
    beam('#75593d', [x + 1, .62, z], [x + 1.55, 2.82, z], .20);
    crate(x + 2.7, z + 2.1);
    crate(x + 1.7, z + 2.2);
  }
  for (let i = 0; i <= 10; i++) {
    const x = -34 + i * .72, z = 5.12;
    block(wood, x, .42, z, .11, .84, .14);
    if (i < 10) for (const y of [.26, .57]) block(wood, x + .37, y, z, .75, .079, .075);
  }
  for (const [x, z, type] of [[-32.8, 3.6, 0], [-30.5, 3.8, 1], [-28.6, 4.2, 1]]) {
    const shade = type ? '#d0bd99' : '#817b70', s = type ? .72 : 1;
    gem(shade, x, .75 * s, z, .35 * s, .32 * s, .69 * s);
    for (const dx of [-.2, .2]) for (const dz of [-.41, .39]) beam(shade, [x + dx * s, .75 * s, z + dz * s], [x + dx * s, .03, z + dz * s], .112 * s);
    gem(shade, x, 1.14 * s, z + .61 * s, .224 * s, .28 * s, .31 * s);
    for (const side of [-1, 1]) beam(type ? '#887354' : shade, [x + side * .11 * s, 1.27 * s, z + .62 * s], [x + side * .19 * s, 1.66 * s, z + (type ? .38 : .67) * s], .095 * s);
  }
  for (const [x, z] of [[-30.1, -.9], [17.6, -14.9]]) {
    column(stone, x, .28, z, .64, .56, .64);
    column('#474e46', x, .57, z, .51, .028, .51);
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5;
      block(cream, x + Math.sin(a) * .59, .58, z + Math.cos(a) * .59, .4, .12, .15, a);
    }
    for (const side of [-1, 1]) block(wood, x + side * .57, .91, z, .105, 1.82, .107);
    block(wood, x, 1.79, z, 1.24, .12, .12);
  }
  for (const [x, z] of [[-27.3, 2.9], [27.3, 4.6]]) {
    block(wood, x, .54, z, .96, .25, 1.4);
    for (const side of [-1, 1]) {
      beam('#604b39', [x + side * .47, .37, z], [x + side * .64, .37, z], .55);
      beam(wood, [x + side * .32, .51, z - .43], [x + side * .43, .46, z - 1.30], .092);
    }
  }
  beam('#957857', [-8.15, 2.8, 3.1], [-9, 2.5, -5.69], .03);
  for (let i = 0; i < 6; i++) {
    block(['#e0c59d', '#a45c4c', '#6e8d82'][i % 3], -8.23 - i * .123, 2.46 - i * .043, 2.25 - i * 1.26, .068, .57, .72);
  }
  for (let i = 0; i < 38; i++) {
    const x = i % 2 ? -25 - i % 12 : 15 + i % 12, z = (i * 7 % 11) - 7 + Math.sin(i * 5.17) * .4;
    gem(['#b57567', '#e0d8ad', '#c39b53'][i % 3], x, .14, z, .095, .13, .092);
    gem('#75834f', x, .06, z, .14, .09, .12);
  }
}

export function makeWindmill(scene) {
  const sails = new Group();
  sails.position.set(hinterland.windmill.x, 3.12, hinterland.windmill.z + 1.76);
  scene.add(sails);
  const timber = new MeshLambertMaterial({ color: '#75593d' });
  const cloth = new MeshLambertMaterial({ color: '#e0c99b' });
  const spar = new BoxGeometry(.10, 2.66, .10);
  const sheet = new BoxGeometry(.43, 1.81, .045);
  for (let i = 0; i < 4; i++) {
    const arm = new Group();
    arm.rotation.z = i * Math.PI / 2;
    const pole = new Mesh(spar, timber);
    const canvas = new Mesh(sheet, cloth);
    pole.position.y = 1.27;
    canvas.position.set(.25, 1.57, -.03);
    arm.add(pole, canvas);
    sails.add(arm);
  }
  return time => { sails.rotation.z = -.19 * time + .39; };
}
