import { BoxGeometry, BufferGeometry, Float32BufferAttribute, Group, LineBasicMaterial, LineSegments,
  Mesh, MeshLambertMaterial } from 'three';
import { groundHeight, trabocchi, traboccoPoint } from './island.js';

const oak = '#8e6948';
const timber = '#684e3c';
const rope = '#9c8968';

export const netHeight = (time, phase = 0) => .9 + Math.cos(time * .49 + phase) * 1.14;

export function sculptTrabocchi({ block, column, beam, lantern, stud }) {
  for (const site of trabocchi) {
    const { length, yaw, width } = site;
    const at = (side, y, forward) => {
      const { x, z } = traboccoPoint(site, side, forward);
      return [x, y, z];
    };
    const board = (color, side, y, forward, sx, sy, sz) => block(color, ...at(side, y, forward), sx, sy, sz, yaw);
    const span = (color, a, b, thick) => beam(color, at(...a), at(...b), thick);
    const steps = Math.ceil(length / .375);
    for (let i = 0; i < steps; i++) {
      const spacing = length / steps;
      const forward = (i + .5) * spacing;
      const { x, z } = traboccoPoint(site, 0, forward);
      const y = groundHeight(x, z);
      board(i % 4 ? oak : '#a78058', 0, y - .054, forward, width, .108, spacing - .01);
      if (i % 5 === 0) for (const side of [-1, 1]) {
        const rail = side * (width / 2 + .045);
        span(timber, [rail - side * .22, -1.54, forward + .22], [rail, y + .79, forward], .095);
        if (i > 0) {
          const p = traboccoPoint(site, 0, forward - 5 * spacing);
          span(rope, [rail, groundHeight(p.x, p.z) + .64, forward - 5 * spacing], [rail, y + .64, forward], .029);
        }
        if (i > 4) span(oak, [rail, -.83, forward], [-rail, y - .16, forward], .046);
      }
    }
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) board(i % 2 ? '#807e68' : '#93907a', side * (1.55 + i * .49), -.14, 2.6 + i * .83, 1.52, .89 + i * .08, 1.46);
      for (const d of [-.45, 1.5, 3.95]) {
        span(timber, [side * 2.76, -2.65, length + d - .3], [side * 2.91, 1.55, length + d], .14);
        span(oak, [side * 2.82, -1.44, length + d], [side * 2.82, .58, length + d + 1.14], .088);
      }
      span(timber, [side * 2.97, 1.41, length - .55], [side * 2.97, 1.41, length + 3.94], .075);
    }
    for (let i = 0; i < 14; i++) board(i % 4 ? '#a58155' : oak, 0, .635, length - .525 + i * .35, 6.3, .11, .334);
    for (let i = 0; i < 8; i++) board(i % 3 ? timber : oak, -1.34 + i * .377, 1.56, length + 3.25, .363, 1.72, .10);
    for (const side of [-1, 1]) for (let i = 0; i < 5; i++) {
      board(i % 3 ? oak : timber, side * 1.49, 1.53, length + 2.34 + i * .173, .115, 1.73, .164);
    }
    for (let row = 0; row < 3; row++) {
      const deep = 2.5 - row * .65;
      const y = 2.36 + row * .19;
      board(site.trim, 0, y, length + 2.76, 3.46, .18, deep);
      for (let i = -2; i <= 2; i++) for (const side of [-1, 1]) {
        stud(site.trim, ...at(i * .60, y + .09, length + 2.76 + side * deep * .38), .115);
      }
    }
    lantern(...at(1.18, 2.17, length + 2.29));
    span(oak, [-.35, 1.42, length + .82], [1.36, 1.42, length + .82], .18);
    for (const side of [-.38, 1.36]) {
      board(timber, side, 1.06, length + .82, .18, .69, .27);
      column(rope, ...at(side, 1.44, length + .82), .115, .086, .12);
    }
    for (const side of [-1, 1]) {
      const out = side * 3.63;
      span(timber, [side * 2.25, .78, length + 1.65], [out, 4.48, length + 11.1], .114);
      span(oak, [side * 1.85, .74, length + 1.85], [side * 3.19, 4.68, length + 5.19], .102);
      span(rope, [side * 1.5, 2.53, length + 2.95], [out, 4.48, length + 11.1], .033);
      span(rope, [side * 2.99, 1.38, length + 2.3], [side * 3.19, 4.68, length + 5.19], .026);
    }
    span(rope, [-3.63, 4.48, length + 11.1], [3.63, 4.48, length + 11.1], .024);
  }
}

export function makeTrabocchi(scene) {
  const netMaterial = new LineBasicMaterial({ color: '#a49773', transparent: true, opacity: .86 });
  const lineMaterial = new LineBasicMaterial({ color: rope });
  const frameMaterial = new MeshLambertMaterial({ color: '#9e8d6b' });
  const nets = trabocchi.map(site => {
    const local = new Group(), net = new Group();
    local.position.set(site.start.x, 0, site.start.z);
    local.rotation.y = site.yaw;
    scene.add(local);
    local.add(net);
    const width = 6.4, depth = 5.65, center = site.length + 8.13, divisions = 14;
    const sag = (x, z) => -.77 * Math.max(0, (1 - (2 * x / width) ** 2) * (1 - (2 * z / depth) ** 2));
    const grid = [];
    for (let i = 0; i <= divisions; i++) for (let j = 0; j < divisions; j++) {
      const a = i / divisions - .5, b = j / divisions - .5, c = (j + 1) / divisions - .5;
      grid.push(a * width, sag(a * width, b * depth), b * depth, a * width, sag(a * width, c * depth), c * depth);
      grid.push(b * width, sag(b * width, a * depth), a * depth, c * width, sag(c * width, a * depth), a * depth);
    }
    const mesh = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(grid, 3));
    net.add(new LineSegments(mesh, netMaterial));
    net.position.z = center;
    const rig = [];
    for (const side of [-1, 1]) {
      const long = new Mesh(new BoxGeometry(.053, .048, depth), frameMaterial);
      long.position.x = side * width / 2;
      net.add(long);
      const cross = new Mesh(new BoxGeometry(width, .048, .053), frameMaterial);
      cross.position.z = side * depth / 2;
      net.add(cross);
      for (const corner of [-1, 1]) {
        rig.push(side * (corner < 0 ? 3.19 : 3.63), corner < 0 ? 4.68 : 4.48, site.length + (corner < 0 ? 5.19 : 11.1),
          side * width / 2, 0, center + corner * depth / 2);
      }
    }
    const positions = new Float32BufferAttribute(rig, 3);
    const lines = new LineSegments(new BufferGeometry().setAttribute('position', positions), lineMaterial);
    lines.frustumCulled = false;
    local.add(lines);
    return { site, net, positions };
  });
  return time => {
    for (const { site, net, positions } of nets) {
      net.position.y = netHeight(time, site.phase);
      for (let i = 1; i < positions.count; i += 2) positions.setY(i, net.position.y);
      positions.needsUpdate = true;
    }
  };
}
