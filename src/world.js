import {
  AmbientLight, BoxGeometry, BufferGeometry, CircleGeometry, Color, ConeGeometry, CylinderGeometry,
  DirectionalLight, DoubleSide, Float32BufferAttribute, Fog, IcosahedronGeometry, InstancedMesh, Mesh,
  MeshLambertMaterial, Object3D, PerspectiveCamera, Scene, TorusGeometry, Vector3, WebGLRenderer,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { cameraArm, cameraBox, clampZoom, defaultZoom, zoomRange } from './camera.js';
import { makeHarbor } from './harbor.js';
import { makeInterior } from './interior.js';
import { chapel, coastPoint, destinations, doorstep, fort, groundHeight, hinterland, marketActs, nearby, nuraghi, nuragicLobes, places, scenicMarkers, spawn, stalls, terrainHeight, villageObstacles, walkable, zones } from './island.js';
import { makeWindmill, sculptHinterland } from './hinterland.js';
import { makePlayer, makeVillagers } from './people.js';
import { sculptNuraghi } from './nuraghi.js';
import { interiorSpawn, roomNearby, rooms, roomWalkable } from './rooms.js';
import { makeSigns } from './signs.js';
import { makeSharks } from './sharks.js';
import { makeTrabocchi, sculptTrabocchi } from './trabocchi.js';
import { sculptZones } from './zones.js';
import { sculptWrecks } from './wrecks.js';

const box = new BoxGeometry();
const round = new CylinderGeometry(1, 1, 1, 12);
const disk = new CircleGeometry(1, 20).rotateX(-Math.PI / 2);
const rock = new IcosahedronGeometry(1, 0);
const foliage = new IcosahedronGeometry(1, 1);
const cone = new ConeGeometry(1, 1, 7);
const ridge = new CylinderGeometry(1, 1, 1, 3).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2);
const arch = round.clone().rotateX(Math.PI / 2);
const ring = new TorusGeometry(1, .17, 6, 16);
const masonry = new ConvexGeometry([-.5, .5].flatMap((y, i) =>
  [[-.49, -.24], [-.25, -.49], [.45, -.39], [.46, .31], [.19, .47], [-.47, .33]]
    .map(([x, z], j) => new Vector3(x * (1 - i * .12), y + .054 * Math.sin(j * 4 + i), z * (1 - i * .14)))));
const colors = {
  ivory: '#f2e0b9', red: '#bc5440', green: '#385744', dark: '#30483e', teal: '#417875',
  wood: '#694d3a', path: '#e1c48b', stone: '#898b71', shadow: '#8a9065',
};

function randomizer() {
  let seed = 28051;
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function makeLandscape(scene) {
  const rings = Array.from({ length: 21 }, (_, i) => [i * .043, 0, i < 12 ? '#a6af72' : '#a0ab6e']);
  rings.push([.90, 0, '#e6ca96'], [1.025, -.32, '#ebce97']);
  const sectors = 64;
  const points = rings.map(([fraction, y]) => Array.from({ length: sectors }, (_, i) => {
    const p = coastPoint(i * 2 * Math.PI / sectors, fraction);
    return [p.x, y + terrainHeight(p.x, p.z), p.z];
  }));
  const positions = [];
  const colors = [];
  const random = randomizer();
  for (let j = 1; j < rings.length; j++) {
    for (let i = 0; i < sectors; i++) {
      const k = (i + 1) % sectors;
      const triangles = [[points[j - 1][i], points[j][k], points[j][i]]];
      if (j > 1) triangles.push([points[j - 1][i], points[j - 1][k], points[j][k]]);
      for (const triangle of triangles) {
        const hill = (triangle[0][1] + triangle[1][1] + triangle[2][1]) / 3;
        const c = new Color(rings[j][2]).lerp(new Color('#909572'), Math.max(0, hill) * .16).multiplyScalar(.94 + random() * .11);
        positions.push(...triangle.flat());
        colors.push(c.r, c.g, c.b, c.r, c.g, c.b, c.r, c.g, c.b);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  scene.add(new Mesh(geometry, new MeshLambertMaterial({ vertexColors: true })));
}

function sculpt(scene) {
  const random = randomizer();
  const batches = new Map();
  const staticMaterial = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide, flatShading: true });
  const staticColor = new Color();
  const staticIdentity = new Object3D().matrix;
  function batch(shape, matrix, color, x, z) {
    const key = Math.floor(x / 16) + ':' + Math.floor(z / 16);
    const geometry = (shape.index ? shape.toNonIndexed() : shape.clone()).applyMatrix4(matrix);
    geometry.deleteAttribute('uv');
    const rgb = new Float32Array(geometry.attributes.position.count * 3);
    staticColor.set(color);
    for (let i = 0; i < rgb.length; i += 3) staticColor.toArray(rgb, i);
    geometry.setAttribute('color', new Float32BufferAttribute(rgb, 3));
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key).push(geometry);
  }
  function piece(shape, color, x, y, z, sx, sy, sz, yaw = 0, lean = 0) {
    const mesh = new Mesh(shape);
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    mesh.rotation.set(0, yaw, lean);
    mesh.updateMatrix();
    batch(shape, mesh.matrix, color, x, z);
  }
  const block = (...args) => piece(box, ...args);
  const slab = (color, x, z, sx, sz, yaw = 0, y = .025) => piece(disk, color, x, y, z, sx, 1, sz, yaw);
  function path(ax, az, bx, bz, width) {
    const length = Math.hypot(bx - ax, bz - az);
    const yaw = Math.atan2(bx - ax, bz - az);
    block(colors.path, (ax + bx) / 2, .018, (az + bz) / 2, width, .028, length + .04, yaw);
    slab(colors.path, bx, bz, width / 2, width / 2);
  }
  path(0, 21, 0, 4, 2.6);
  path(0, 5.9, -10, 6.75, 1.95);
  path(0, 5.9, 8, 5.95, 1.95);
  path(0, 5, 0, -8.2, 2);
  path(0, -3.6, -10, -4.9, 1.8);
  path(0, -4, 14, -6.45, 1.8);
  slab('#d5b77c', 0, 5.8, 3, 2.6);
  slab('#e9d3a3', 0, 5.8, 2.1, 1.84, 0, .034);
  piece(round, '#b7ad8d', 0, .25, 5.8, .75, .5, .75);
  piece(round, '#618e83', 0, .51, 5.8, .66, .035, .66);
  piece(round, '#c5c3a4', 0, .72, 5.8, .12, .55, .12);

  function cypress(x, z, h) {
    slab(colors.shadow, x + .35, z - .14, .55 * h, .25 * h, -.35, .009);
    block(colors.wood, x, h * .19, z, .16 * h, .38 * h, .16 * h);
    piece(foliage, '#52774e', x, h * .66, z, h * .23, h * .65, h * .22, random() * 6);
    piece(rock, '#6b8957', x - h * .07, h * .8, z + h * .04, h * .155, h * .44, h * .15);
  }
  function palm(x, z, h, side = 1) {
    slab(colors.shadow, x + .55, z - .32, h * .65, h * .24, -.5, .012);
    piece(round, '#886247', x + .15 * side, h * .46, z, .12 * h, .98 * h, .12 * h, 0, -.13 * side);
    for (let j = 0; j < 7; j++) {
      const angle = j * 2 * Math.PI / 7;
      piece(rock, j % 2 ? '#58834e' : '#729b56', x + .3 * side + Math.cos(angle) * h * .37, h, z + Math.sin(angle) * h * .37, h * .54, h * .11, h * .17, -angle);
    }
  }
  for (const [x, z, h] of [[-15, 5, 2.6], [-6, 2, 2.2], [-16, -3, 3.25], [-14, -4, 2.4], [-6, -6, 2.85], [-13.5, -9, 2.8], [-4, -11, 3], [3.8, -10, 2.55], [6, -8, 2.9], [17, -8, 3.05], [13, 0, 2.6], [10, -2, 2.2], [-6, 10, 1.9], [2.8, 3.1, 1.8], [3.2, -2.5, 2]]) cypress(x, z, h);
  for (const [x, z, h, d] of [[-15, 10, 2.8, 1], [-13, 13, 2.4, -1], [-17, 13, 3.2, 1], [22.5, 10, 3.1, -1], [14.5, 10, 2.8, 1], [16.5, 7, 3.1, 1], [16.8, 4.5, 2.4, -1]]) palm(x, z, h, d);

  for (const [x, z, w, h] of [[-15, -12, 5.5, 4.2], [-7, -16, 6.3, 5.4], [-1, -18, 5.1, 4.4], [4, -17, 4.2, 3.4], [10, -16, 3.6, 2.5], [-20, -6, 3.2, 2.1]]) {
    piece(rock, '#929b77', x, .1, z, w, h, w * .71, random() * 3);
    piece(rock, '#abb295', x - w * .19, h * .21, z + w * .25, w * .74, h * .84, w * .51, random() * 3);
  }
  for (let i = 0; i < 112; i++) {
    const angle = random() * Math.PI * 2;
    const { x, z } = coastPoint(angle, .69 + .25 * random());
    if (!walkable(x, z) || (Math.abs(x) < 3 && z > 9)) continue;
    const s = .14 + random() * .53;
    const hue = random() > .6 ? '#b8ac8a' : random() > .5 ? '#839664' : '#718853';
    piece(rock, hue, x, s * .18, z, s * 1.25, s * .62, s, angle);
  }
  for (const [angle, radius, spread, height] of [[.17, 1.04, 4.8, 2], [.52, 1.2, 3.1, 1.65], [1.96, 1.06, 5.35, 1.65],
    [2.52, 1.04, 5, 2.6], [3.14, 1.11, 4.4, 2.9], [3.94, 1.07, 4.6, 2.65], [4.63, 1.13, 3.9, 2.25], [5.53, 1.04, 5.3, 2.75]]) {
    const edge = coastPoint(angle, radius);
    for (let i = 0; i < 8; i++) {
      const tangent = (random() - .5) * spread * 1.75;
      const offset = (random() - .5) * 2.9;
      const x = edge.x + Math.sin(angle) * tangent + Math.cos(angle) * offset;
      const z = edge.z - Math.cos(angle) * tangent + Math.sin(angle) * offset;
      const radius = .47 + random() * 1.3;
      const rise = .31 + random() * height;
      const yaw = random() * Math.PI;
      piece(rock, i % 2 ? '#858b7d' : '#a59d88', x, .06, z, radius * 1.55, rise, radius, yaw, -.2);
      piece(rock, '#b2ab95', x - .16, rise * .39, z - .2, radius, rise * .64, radius * .78, yaw + .33, .24);
    }
  }

  function windowAt(x, y, z, w, h, shutters = colors.teal) {
    block('#efe2bc', x, y, z, w + .12, h + .12, .1);
    block('#3d5550', x, y, z + .065, w, h, .04);
    block(shutters, x - w * .64, y, z + .1, w * .25, h, .11);
    block(shutters, x + w * .64, y, z + .1, w * .25, h, .11);
    block('#d8cfaf', x, y - h * .5, z + .1, w * 1.25, .08, .17);
  }
  function crate(x, z, y = .25, shade = '#9d7753') {
    block(shade, x, y, z, .66, .48, .55);
    for (const side of [-1, 1]) {
      block('#bb956a', x + side * .26, y, z + .29, .085, .5, .04);
      block('#805e44', x, y + side * .09, z + .287, .55, .03, .037);
    }
  }
  function lantern(x, y, z) {
    block('#4c594e', x, y + .25, z - .1, .07, .11, .34);
    block('#4c594e', x, y + .13, z, .28, .11, .23);
    block('#f4c882', x, y - .03, z, .21, .25, .17);
    block('#4c594e', x, y - .18, z, .23, .07, .19);
  }
  function awning(x, y, z, width, deep, shades) {
    for (let i = 0; i < 7; i++) {
      const ax = x + ((i - 3) * width) / 7;
      block(shades[i % 2], ax, y, z + deep / 2, width / 7 + .015, .07, deep);
      block(shades[i % 2], ax, y - .094, z + deep, width / 7 + .015, .14, .07);
    }
    for (const side of [-1, 1]) block(colors.wood, x + side * width * .47, y * .49, z + deep * .92, .08, y, .08);
  }
  for (const p of places) {
    const { x, z, width: w, depth: d, height: h, color, roof } = p;
    slab(colors.shadow, x + .55, z - .35, w * .77, d * .84, .15, .01);
    slab('#cfb880', x, z + d / 2 + .4, w * .6, 1.18);
    const front = z + d / 2;
    if (p.id === 'contatti') {
      piece(round, '#a09a84', x, .29, z, 2.17, .58, 2.17);
      piece(round, '#cfc3a2', x, .56, z, 1.99, .28, 1.99);
      for (let j = 0; j < 6; j++) {
        const radius = 1.61 - j * .062;
        piece(round, j === 1 || j === 4 ? '#b26150' : color, x, .58 + j * .94 + .47, z, radius, .94, radius);
      }
      piece(round, '#f0d8af', x, 6.37, z, 1.5, .35, 1.5);
      piece(round, '#3e6560', x, 6.99, z, 1.04, .9, 1.04);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        block('#ecd8b0', x + Math.cos(a) * 1.04, 7, z + Math.sin(a) * 1.04, .07, .85, .07);
        block('#456865', x + Math.cos(a) * 1.46, 6.63, z + Math.sin(a) * 1.46, .066, .42, .066);
        block('#456865', x + Math.cos(a + .39) * 1.36, 6.81, z + Math.sin(a + .39) * 1.36, 1.11, .055, .055, -a - 1.96);
      }
      piece(cone, roof, x, 7.81, z, 1.35, .85, 1.35);
      piece(rock, '#e8c483', x, 8.28, z, .13, .17, .13);
      block('#456865', x, .89, z + 1.63, .82, 1.73, .14);
      piece(arch, '#456865', x, 1.71, z + 1.63, .41, .38, .16);
      lantern(x + .68, 1.75, z + 1.51);
      windowAt(x, 3.02, z + 1.45, .31, .55, '#a15b4a');
      windowAt(x, 4.85, z + 1.34, .31, .55, '#a15b4a');
    } else {
      block('#ccb68e', x, .22, z, w + .23, .44, d + .2);
      const roofRise = p.id === 'servizi' ? .71 : p.id === 'chi-sono' ? 1.36 : 1.02;
      const eaves = h - roofRise;
      block(color, x, eaves / 2, z, w, eaves, d);
      block('#e7cfa9', x, eaves - .045, z, w + .17, .16, d + .19);
      for (const side of [-1, 1]) {
        for (let i = 0; i < 5; i++) {
          block(i % 2 ? '#b69a76' : '#cfb28a', x + side * (w / 2 - .17 - .105 * (i % 2)),
            .54 + .221 * i, front + .025, .34 + .21 * (i % 2), .19, .14);
        }
        if (p.id === 'servizi' || p.id === 'chi-sono') {
          block('#765542', x + side * (w / 2 - .19), (eaves + .47) / 2, front + .047, .15, eaves - .47, .14);
        }
      }
      if (p.id === 'portfolio') {
        piece(ridge, roof, x, eaves + roofRise / 2 - .05, z, (w + .52) / 1.74, roofRise, d + .5, Math.PI / 2);
        for (const side of [-1, 1]) block('#9c5d46', x, eaves + .48, z + side * .99, w + .52, .095, .07);
      } else if (p.id === 'risorse') {
        block('#72897d', x, eaves + .22, z, w + .44, .34, d + .45);
        for (const side of [-1, 1]) {
          block(color, x + side * (w / 2 - .12), eaves + .55, z, .25, .65, d + .21);
          block('#e2d6b2', x, eaves + .9, z + side * (d / 2), w + .2, .13, .23);
        }
        block(color, x, eaves + .55, front, w, .65, .19);
      } else {
        piece(ridge, roof, x, eaves + roofRise / 2 - .025, z, w + .42, roofRise, (d + .56) / 1.74);
      }
      const door = p.id === 'servizi' ? '#466d69' : p.id === 'portfolio' ? '#6d6150' : p.id === 'risorse' ? '#536e83' : '#8e554a';
      const double = p.id === 'portfolio' || p.id === 'servizi';
      block(colors.wood, x, .87, front + .015, double ? 1.37 : 1, 1.75, .09);
      block(door, x, .86, front + .075, double ? 1.18 : .82, 1.59, .05);
      if (double) block('#dac597', x, .86, front + .105, .038, 1.6, .017);
      piece(rock, '#ebcd87', x + .18, .83, front + .118, .045, .045, .045);
      block('#8f8367', x, .1, front + .31, 1.12, .2, .55);
      if (p.id === 'servizi') {
        awning(x, 2.24, front, 4.82, 1.07, ['#d9d1a5', '#688e83']);
        windowAt(x - 1.83, 1.37, front, .71, .7);
        windowAt(x + 1.82, 1.37, front, .71, .7);
        crate(x - 2.72, front + 1.01); crate(x - 2.58, front + .48, .68);
        for (let i = 0; i < 6; i++) {
          block('#a18761', x + 1.03 + i * .24, 1.74, front + .115, .028, .99, .035, 0, .4);
          block('#a18761', x + 1.03 + i * .24, 1.74, front + .12, .028, .99, .035, 0, -.4);
        }
        for (let i = 0; i < 4; i++) piece(rock, i % 2 ? '#bd694d' : '#e6ba6e', x + 1.3 + i * .3, 1.04 - i * .07, front + .19, .12, .17, .12);
      } else if (p.id === 'portfolio') {
        for (const side of [-1, 1]) {
          const wx = x + side * 1.94;
          const shade = '#605e50';
          piece(arch, '#f1d6ac', wx, 1.95, front + .08, .64, .64, .14);
          block('#f1d6ac', wx, 1.46, front + .09, 1.29, .99, .18);
          block(shade, wx, 1.48, front + .2, 1.01, .88, .06);
          piece(arch, shade, wx, 1.86, front + .18, .51, .57, .07);
          block('#b58c59', wx, 1.68, front + .23, .045, 1.46, .04);
        }
        awning(x, 2.63, front, 2.25, .8, ['#b46e53', '#e5bd88']);
        windowAt(x, 3.19, front, .62, .43, '#8d594e');
        lantern(x + 1.25, 2.13, front + .21);
      } else if (p.id === 'chi-sono') {
        windowAt(x - 1.35, 1.61, front, .57, .78, '#55766a');
        windowAt(x + 1.35, 1.61, front, .57, .78, '#55766a');
        windowAt(x - .8, 3.72, front, .59, .99, '#55766a');
        windowAt(x + .8, 3.72, front, .59, .99, '#55766a');
        block('#d8b894', x, 3.05, front + .39, 3.44, .21, .94);
        block('#46655e', x, 3.76, front + .84, 3.44, .075, .075);
        for (let i = 0; i < 11; i++) block('#46655e', x - 1.62 + i * .324, 3.44, front + .84, .053, .64, .055);
        block('#604438', x - 1.31, h - .52, z - .65, .46, .98, .51);
        block('#a77c58', x - 1.31, h + .01, z - .65, .57, .16, .64);
        lantern(x + .72, 1.96, front + .18);
      } else {
        for (const side of [-1, 1]) {
          windowAt(x + side * 1.55, 1.75, front, .7, 1.03, '#63777b');
          windowAt(x + side * 1.08, 3.31, front, .64, .62, '#718386');
          block('#d0b287', x + side * .595, 1.06, front + .18, .16, 1.94, .32);
        }
        piece(arch, '#d0b287', x, 1.96, front + .13, .68, .54, .34);
        piece(arch, door, x, 1.94, front + .33, .48, .36, .03);
        lantern(x + .89, 2.53, front + .19);
      }
    }
  }

  function beam(color, a, b, width) {
    const direction = new Vector3(...b).sub(new Vector3(...a));
    const mesh = new Mesh();
    mesh.position.set(...a).addScaledVector(direction, .5);
    mesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), direction.clone().normalize());
    mesh.scale.set(width, direction.length(), width);
    mesh.updateMatrix();
    batch(box, mesh.matrix, color, mesh.position.x, mesh.position.z);
  }
  const stoneSites = [[], []];
  const shapes = { block, slab, path, crate, lantern, awning, beam,
    sail(color, a, b, c) {
      const geo = new BufferGeometry();
      geo.setAttribute('position', new Float32BufferAttribute([...a, ...b, ...c], 3));
      geo.computeVertexNormals();
      batch(geo, staticIdentity, color, c[0], c[2]);
      geo.dispose();
    },
    masonry: (...stone) => stoneSites[Number(stone[1] > 0)].push(stone),
    column: (...args) => piece(round, ...args),
    gem: (...args) => piece(rock, ...args),
    cone: (...args) => piece(cone, ...args),
    roof: (...args) => piece(ridge, ...args),
    arch: (...args) => piece(arch, ...args),
    ring: (...args) => piece(ring, ...args),
  };
  sculptZones(shapes);
  sculptTrabocchi(shapes);
  sculptHinterland(shapes);
  sculptNuraghi(shapes);
  const stoneTransform = new Object3D();
  sculptWrecks(shapes);
  const stoneMaterial = new MeshLambertMaterial({ color: '#ffffff', flatShading: true });
  const stoneColor = new Color();
  const stoneMeshes = stoneSites.map(site => {
    const mesh = new InstancedMesh(masonry, stoneMaterial, site.length);
    site.forEach(([color, x, y, z, sx, sy, sz, yaw], i) => {
      stoneTransform.position.set(x, y, z);
      stoneTransform.rotation.y = yaw;
      stoneTransform.scale.set(sx, sy, sz);
      stoneTransform.updateMatrix();
      mesh.setMatrixAt(i, stoneTransform.matrix);
      mesh.setColorAt(i, stoneColor.set(color));
    });
    mesh.computeBoundingSphere();
    scene.add(mesh);
    return mesh;
  });

  for (const geometries of batches.values()) {
    const merged = mergeGeometries(geometries);
    const mesh = new Mesh(merged, staticMaterial);
    mesh.matrixAutoUpdate = false;
    scene.add(mesh);
    geometries.forEach(geometry => geometry.dispose());
  }
  return camera => {
    for (const mesh of stoneMeshes) {
      const distance = camera.position.distanceToSquared(mesh.boundingSphere.center);
      if (distance < 38 ** 2) mesh.geometry = masonry;
      else if (distance > 42 ** 2) mesh.geometry = box;
    }
  };
}

export function createWorld(canvas, container, onFrame, reducedMotion) {
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  const scene = new Scene();
  scene.background = new Color('#b9d9cf');
  scene.fog = new Fog('#b9d9cf', 78, 210);
  const sun = new DirectionalLight('#fff0c8', 2.3);
  sun.position.set(-22, 42, 27);
  scene.add(new AmbientLight('#e5ebd7', 1.15), sun);
  const camera = new PerspectiveCamera(43, 1, .08, 260);
  const { player, pose } = makePlayer();
  const shadow = new Mesh(disk, new MeshLambertMaterial({ color: colors.shadow }));
  shadow.scale.set(.67, 1, .46);
  scene.add(player, shadow);
  player.position.set(spawn.x, .02, spawn.z);
  player.rotation.y = Math.PI;
  makeLandscape(scene);
  const detailStones = sculpt(scene);
  makeSigns(scene);
  const harbor = makeHarbor(scene);
  const fishing = makeTrabocchi(scene);
  const windmill = makeWindmill(scene);
  const sharks = makeSharks(scene);
  const villagers = makeVillagers(scene);
  let rowboat = harbor(0);
  const outdoorTargets = [...destinations, ...zones, ...scenicMarkers];
  const interiors = new Map();
  const patrons = new Map();
  const zooms = new Map();
  const exteriorArm = cameraArm([
    ...destinations, ...villageObstacles, { ...chapel, height: 5.3 }, { ...fort, height: 5.1 }, marketActs.tent,
    hinterland.windmill, hinterland.ship, { ...hinterland.ruins, bottom: terrainHeight(hinterland.ruins.x, hinterland.ruins.z) },
    ...nuraghi.flatMap(site => [
      ...[-1, 1].map(side => ({ x: site.x + side * (site.radius + 1) / 2, z: site.z, width: site.radius - 1,
        depth: site.radius * 1.46, bottom: terrainHeight(site.x, site.z), height: site.height })),
      ...(site.complex ? nuragicLobes.map(lobe => {
        const x = site.x + lobe.x, z = site.z + lobe.z;
        return { x, z, width: lobe.radius * 1.48, depth: lobe.radius * 1.48, bottom: terrainHeight(x, z), height: 3.26 };
      }) : []),
    ]),
    ...stalls.map(stall => ({ ...stall, width: 3.7, depth: 2.05, bottom: 2.35, height: .32 })),
    ...stalls.map(stall => ({ ...stall, width: 3.15, depth: 1.3, height: 1.28 })),
  ].map(cameraBox));
  const interiorArms = new Map();
  const origin = new Vector3();
  const ideal = new Vector3();
  const aim = new Vector3();

  let playing = false;
  let paused = false;
  let ambient = true;
  let ambientTime = 0;
  let ambientFrame = 0;
  let room;
  let activeScene = scene;
  let outside;
  let frame = 0;
  let previous = 0;
  let gait = 0;
  let stepped = false;
  let yaw = 0;
  let lift = 7.2;
  let zoom = defaultZoom;
  let inputX = 0;
  let inputZ = 0;
  let width = 1;
  let height = 1;
  const projected = new Vector3();
  const zoomTarget = () => zooms.get(room?.id ?? 'island') ?? defaultZoom;

  function project(x, y, z, limit = .84) {
    projected.set(x, y, z).project(camera);
    return {
      x: (projected.x + 1) * width / 2,
      y: (1 - projected.y) * height / 2,
      visible: projected.z > -1 && projected.z < 1 && Math.abs(projected.x) < limit && Math.abs(projected.y) < .86,
    };
  }

  function draw(updateLabels = true) {
    const x = player.position.x;
    const z = player.position.z;
    const ground = room ? 0 : groundHeight(x, z);
    player.position.y = ground + .025;
    shadow.position.set(x + .16, room ? .075 : ground + .043, z - .06);
    if (playing) {
      const sin = Math.sin(yaw), cos = Math.cos(yaw);
      const portrait = camera.aspect < .85;
      const overview = room ? 0 : Math.max(0, (zoom - .57) / .43) ** 2;
      const distance = room ? zoomRange(zoom, 1.8, portrait ? 6.8 : 7.5, 13)
        : zoomRange(zoom, 1.82, 9.5, Math.max(94, 58 / camera.aspect));
      const rise = room ? zoomRange(zoom, 1.88, lift, 14) : zoomRange(zoom, 1.88, lift, Math.max(67, 45 / camera.aspect));
      const ahead = room ? zoomRange(zoom, 1.55, 2.15, .8) : zoomRange(zoom, 2.5, 5.6, 0);
      const shoulder = zoomRange(zoom, .49, 0, 0);
      const centerX = x * (1 - overview);
      const centerZ = z * (1 - overview) + 9 * overview;
      origin.set(x, ground + 1.49, z);
      ideal.set(centerX + sin * distance + cos * shoulder, ground * (1 - overview) + rise,
        centerZ + cos * distance - sin * shoulder);
      aim.set(centerX - sin * ahead + cos * shoulder, room ? 1.4 : (ground + zoomRange(zoom, 1.56, 1.8, .5)) * (1 - overview), centerZ - cos * ahead - sin * shoulder);
      if (room) {
        interiorArms.get(room.id)(origin, ideal, camera.position);
        activeScene.userData.cutaway(camera);
      } else {
        exteriorArm(origin, ideal, camera.position);
      }
      if (camera.position.distanceToSquared(aim) < .01) aim.set(x - sin, ground + 1.49, z - cos);
      camera.lookAt(aim);
    } else {
      const zoom = Math.max(1.50, 1.9 / camera.aspect);
      camera.position.set(17 * zoom, 54 * zoom, 76 * zoom);
      camera.lookAt(5, 0, 3.7);
    }
    if (!room) {
      detailStones(camera);
      fishing(ambientTime);
      windmill(ambientTime);
      sharks(ambientTime, camera);
      villagers.paint(ambientTime, camera, rowboat, playing, player.position, animated());
    } else {
      patrons.get(room.id)?.paint(ambientTime, camera, null, true, player.position, animated());
    }
    renderer.render(activeScene, camera);
    if (!updateLabels) return;
    const targets = room ? rooms[room.id].stops : outdoorTargets;
    const person = playing && (room ? patrons.get(room.id) : villagers)?.hint(x, z, ambientTime);
    const speech = person && { ...project(person.x, person.y, person.z, .63), text: person.text };
    onFrame({ x, z, yaw, room, speech, target: room ? roomNearby(rooms[room.id], x, z) : playing ? nearby(x, z) : undefined, projections: targets.map((p, i) => {
      const portraitRoom = room && camera.aspect < .85;
      const labelHeight = room ? (portraitRoom && p.project ? 1.18 : p.y) : p.height + .58 + groundHeight(p.x, p.z);
      return {
        ...project(p.x, labelHeight, p.z, portraitRoom ? .71 : .84),
        label: room ? p.label : p.name,
        number: room ? '◇' : p.symbol ?? String(i + 1).padStart(2, '0'),
        zone: Boolean(p.symbol),
      };
    }) });
  }

  function animated() {
    return ambient && !reducedMotion.matches && !paused && !document.hidden;
  }

  function requestFrame() {
    if (!frame && !paused && !document.hidden && ((playing && (stepped || zoom !== zoomTarget() || Math.hypot(inputX, inputZ) > .035)) || animated())) {
      frame = requestAnimationFrame(tick);
    }
  }

  function tick(time) {
    frame = 0;
    if (paused || document.hidden) {
      previous = 0;
      return;
    }
    const delta = previous ? Math.min((time - previous) / 1000, .042) : 0;
    previous = time;
    const zooming = zoom !== zoomTarget();
    if (zooming) {
      const gap = zoomTarget() - zoom;
      zoom = reducedMotion.matches || Math.abs(gap) < .002 ? zoomTarget() : zoom + gap * (1 - Math.exp(-delta * 14));
    }
    const length = playing ? Math.hypot(inputX, inputZ) : 0;
    const moving = length > .035;
    let traveled = 0;
    if (moving) {
      const cos = Math.cos(yaw);
      const sin = Math.sin(yaw);
      const step = delta * (room ? 4.6 : 6) / Math.max(1, length);
      const dx = (inputX * cos + inputZ * sin) * step;
      const dz = (inputZ * cos - inputX * sin) * step;
      const canWalk = room ? (x, z) => roomWalkable(rooms[room.id], x, z) : walkable;
      const ax = canWalk(player.position.x + dx, player.position.z) ? dx : 0;
      player.position.x += ax;
      const az = canWalk(player.position.x, player.position.z + dz) ? dz : 0;
      player.position.z += az;
      traveled = Math.hypot(ax, az);
      if (traveled > 0) {
        const facing = Math.atan2(ax, az) - player.rotation.y;
        player.rotation.y += Math.atan2(Math.sin(facing), Math.cos(facing)) * (reducedMotion.matches ? 1 : 1 - Math.exp(-delta * 14));
      }
    }
    gait = reducedMotion.matches ? 0 : gait + ((traveled > 0 ? 1 : 0) - gait) * (1 - Math.exp(-delta * 15));
    if (gait < .002) gait = 0;
    const ambientOn = animated();
    if (ambientOn && (!room || patrons.has(room.id))) ambientTime += delta;
    const repaintAmbient = ambientOn && (moving || time - ambientFrame >= 32);
    const settling = !moving && (stepped || gait > 0);
    stepped = moving;
    if (moving || settling || (playing && repaintAmbient)) {
      pose(reducedMotion.matches ? 0 : traveled, gait, ambientOn ? Math.sin(time / 430) : 0);
    }
    if (repaintAmbient) {
      if (!room) rowboat = harbor(ambientTime);
      ambientFrame = time;
    }
    if (moving || settling || repaintAmbient || zooming) draw(moving || settling || zooming || repaintAmbient);
    requestFrame();
    if (!frame) previous = 0;
  }

  function resize() {
    width = Math.max(1, container.clientWidth);
    height = Math.max(1, container.clientHeight);
    camera.aspect = width / height;
    camera.fov = room ? (camera.aspect < .85 ? 59 : 47) : playing && camera.aspect < .85 ? 51 : 43;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    draw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  const wake = () => requestFrame();
  document.addEventListener('visibilitychange', wake);
  reducedMotion.addEventListener('change', wake);
  resize();

  return {
    play() { playing = true; resize(); requestFrame(); },
    pause(value) {
      paused = value;
      if (value) {
        cancelAnimationFrame(frame);
        frame = 0;
        previous = 0;
      } else requestFrame();
    },
    setAmbient(value) {
      ambient = value;
      requestFrame();
    },
    move(x, z) {
      inputX = x;
      inputZ = z;
      requestFrame();
    },
    zoomBy(amount) {
      zooms.set(room?.id ?? 'island', clampZoom(zoomTarget() + amount));
      requestFrame();
    },
    look(dx, dy = 0) {
      if (paused) return;
      yaw = (yaw + dx) % (2 * Math.PI);
      lift = room ? Math.max(4.2, Math.min(9, lift + dy)) : Math.max(5, Math.min(13, lift + dy));
      draw();
    },
    enter(place) {
      if (room || !rooms[place.id]) return;
      const position = doorstep(place);
      outside = { ...position, rotation: player.rotation.y, yaw, lift };
      if (!interiors.has(place.id)) {
        const interior = makeInterior(place.id, () => {
          if (room?.id === place.id && !document.hidden) draw(false);
        });
        interiors.set(place.id, interior);
        if (place.id === 'osteria' || place.id === 'taverna') {
          const inn = place.id === 'osteria';
          patrons.set(place.id, makeVillagers(interior, [
            { action: 'sell', x: 3.3, z: -4.16, yaw: .03, shirt: inn ? '#70825e' : '#966450', pants: '#65554a', hat: 'apron',
              hint: inn ? 'Accomodati vicino al fuoco, viandante.' : 'Accomodati, marinaio. Hai una storia da raccontare?' },
            { action: 'drink', x: -3.58, z: 1.75, yaw: Math.PI, shirt: '#a27754', pants: '#596459', hat: 'cap' },
            { action: 'chat', x: -2.3, z: -1.85, yaw: .47, shirt: inn ? '#a75d51' : '#5f7e76', pants: '#726056', hat: inn ? 'cap' : 'tricorn' },
          ]));
        }
        interiorArms.set(place.id, cameraArm([
          { x: 0, z: -6.7, width: 14, depth: .38, height: 5.1 },
          ...rooms[place.id].furniture.map(item => ({ ...item, height: item.cameraHeight })),
        ].map(cameraBox)));
      }
      activeScene = interiors.get(place.id);
      activeScene.add(player, shadow);
      shadow.material.color.set('#98735a');
      room = place;
      zoom = zoomTarget();
      player.position.set(interiorSpawn.x, .025, interiorSpawn.z);
      player.rotation.y = Math.PI;
      yaw = 0;
      lift = 5.85;
      resize();
    },
    exit() {
      if (!room) return;
      room = undefined;
      zoom = zoomTarget();
      activeScene = scene;
      scene.add(player, shadow);
      shadow.material.color.set(colors.shadow);
      player.position.set(outside.x, .02, outside.z);
      player.rotation.y = outside.rotation;
      yaw = outside.yaw;
      lift = outside.lift;
      resize();
    },
    dispose() {
      observer.disconnect();
      document.removeEventListener('visibilitychange', wake);
      reducedMotion.removeEventListener('change', wake);
      cancelAnimationFrame(frame);
      const shared = [box, round, disk, rock, foliage, cone, ridge, arch, ring, masonry];
      for (const model of [scene, ...interiors.values()]) model.traverse(node => {
        if (!node.isMesh) return;
        if (!shared.includes(node.geometry)) node.geometry.dispose();
        node.material.map?.dispose();
        node.material.dispose();
        if (node.isInstancedMesh) node.dispose();
      });
      renderer.dispose();
    },
  };
}
