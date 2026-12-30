import {
  BoxGeometry, BufferGeometry, CircleGeometry, Color, ConeGeometry, CylinderGeometry,
  Float32BufferAttribute, Fog, IcosahedronGeometry, InstancedMesh, Mesh,
  MeshLambertMaterial, MeshPhongMaterial, Object3D, PerspectiveCamera, Scene, TorusGeometry, Vector3, WebGLRenderer,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { brickNear, landing } from './adventure.js';
import { makeBuildingSigns, signMount } from './building-signs.js';
import { cameraArm, cameraBox, clampZoom, defaultZoom, zoomRange } from './camera.js';
import { makeHarbor } from './harbor.js';
import { makeInterior } from './interior.js';
import { chapel, coastPoint, destinations, doorstep, fort, groundHeight, hinterland, marketActs, nearby, nuraghi, nuragicLobes, places, scenicMarkers, spawn, stalls, terrainHeight, villageObstacles, walkable, zones } from './island.js';
import { makeWindmill, sculptHinterland } from './hinterland.js';
import { makePlayer, makeVillagers } from './people.js';
import { sculptNuraghi } from './nuraghi.js';
import { resolutionController } from './quality.js';
import { interiorSpawn, roomNearby, rooms, roomWalkable } from './rooms.js';
import { makeSigns } from './signs.js';
import { makeSharks } from './sharks.js';
import { makeSky } from './sky.js';
import { makeStuds, studDensity } from './studs.js';
import { makeTreasure } from './treasure.js';
import { makeTrabocchi, sculptTrabocchi } from './trabocchi.js';
import { sculptWestern } from './western.js';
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
const studShape = new CylinderGeometry(1, 1, 1, 8, 1, true);
const studTop = new CircleGeometry(1, 8).rotateX(-Math.PI / 2);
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
  const rings = Array.from({ length: 21 }, (_, i) => [i * .043, 0, i < 12 ? '#6baa40' : '#7bb547']);
  rings.push([.90, 0, '#ebcc79'], [1.025, -.32, '#f4d68b']);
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
  const material = new MeshPhongMaterial({ vertexColors: true, shininess: 60, specular: '#1c1c1c' });
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 platePoint;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nplatePoint = position.xz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 platePoint;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 p = platePoint * ${studDensity.toFixed(2)};
        vec2 stud = fract(p) - .5;
        vec2 plate = fract(p * .25);
        vec2 edge = min(plate, 1. - plate);
        float seam = 1. - smoothstep(.006, .017, min(edge.x, edge.y));
        float dome = 1. - smoothstep(.077, .097, dot(stud, stud));
        float shadow = 1. - smoothstep(.082, .118, dot(stud - vec2(.05, .07), stud - vec2(.05, .07)));
        float near = 1. - smoothstep(27., 68., gl_FragCoord.z / gl_FragCoord.w);
        diffuseColor.rgb *= 1. + near * (dome * (.20 - dot(stud, vec2(.45))) - shadow * .20 - seam * .24);
      `);
  };
  const mesh = new Mesh(geometry, material);
  mesh.receiveShadow = true;
  scene.add(mesh);
}

function plasticMaterial(night) {
  const material = new MeshPhongMaterial({ vertexColors: true, shininess: 72, specular: '#3d3d3d' });
  const lamps = ['#f4c882', '#484c40', '#3d5550'].map(color => `vec3(${new Color(color).toArray().map(value => value.toFixed(5)).join(',')})`);
  material.onBeforeCompile = shader => {
    shader.uniforms.night = night;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 brickPoint;\nvarying float faceUp;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nbrickPoint = position;\nfaceUp = normal.y;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float night;\nvarying vec3 brickPoint;\nvarying float faceUp;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (faceUp > .95 && brickPoint.y < .07) {
          vec2 tile = fract(brickPoint.xz * ${(studDensity / 2).toFixed(2)});
          vec2 edge = min(tile, 1. - tile);
          float near = 1. - smoothstep(22., 60., gl_FragCoord.z / gl_FragCoord.w);
          diffuseColor.rgb *= 1. - near * .26 * (1. - smoothstep(.012, .034, min(edge.x, edge.y)));
        }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float lamp = 0.;
        ${lamps.map(color => `lamp = max(lamp, step(distance(vColor.rgb, ${color}), .004));`).join('\n        ')}
        totalEmissiveRadiance += lamp * night * vec3(1., .56, .16);`);
  };
  return material;
}

function sculpt(scene, night, flatShadows) {
  const random = randomizer();
  const batches = new Map();
  const tiles = [];
  const staticMaterial = plasticMaterial(night);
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
  const block = (color, x, y, z, sx, sy, sz, yaw = 0, lean = 0) => {
    if (y + sy / 2 < .1 && Math.min(sx, sz) > .3) tiles.push({ x, z, sx, sz, yaw });
    piece(box, color, x, y, z, sx, sy, sz, yaw, lean);
  };
  function stud(color, x, y, z, radius) {
    const height = radius * .39;
    piece(studShape, color, x, y + height / 2, z, radius, height, radius);
    piece(studTop, color, x, y + height, z, radius, 1, radius);
  }
  const slab = (color, x, z, sx, sz, yaw = 0, y = .025) => {
    if (color === colors.shadow && !flatShadows) return;
    if (color !== colors.shadow && y < .1) tiles.push({ x, z, sx, sz, yaw, round: true });
    piece(disk, color, x, y, z, sx, 1, sz, yaw);
  };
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
    const yaw = random() * .14;
    for (let row = 0; row < 3; row++) {
      const size = h * (.38 - row * .083);
      block(['#258646', '#36a341', '#57ba49'][row], x, h * (.44 + row * .19), z, size, h * .184, size, yaw);
    }
    stud('#57ba49', x, h * .912, z, h * .078);
  }
  function palm(x, z, h, side = 1) {
    slab(colors.shadow, x + .55, z - .32, h * .65, h * .24, -.5, .012);
    piece(round, '#886247', x + .15 * side, h * .46, z, .12 * h, .98 * h, .12 * h, 0, -.13 * side);
    for (let j = 0; j < 7; j++) {
      const angle = j * 2 * Math.PI / 7;
      block(j % 2 ? '#239649' : '#60b344', x + .3 * side + Math.cos(angle) * h * .37, h, z + Math.sin(angle) * h * .37, h * .54, h * .065, h * .17, -angle);
    }
  }
  for (const [x, z, h] of [[-15, 5, 2.6], [-6, 2, 2.2], [-16, -3, 3.25], [-14, -4, 2.4], [-6, -6, 2.85], [-13.5, -9, 2.8], [-4, -11, 3], [3.8, -10, 2.55], [6, -8, 2.9], [17, -8, 3.05], [13, 0, 2.6], [10, -2, 2.2], [-6, 10, 1.9], [2.8, 3.1, 1.8], [3.2, -2.5, 2]]) cypress(x, z, h);
  for (const [x, z, h, d] of [[-15, 10, 2.8, 1], [-13, 13, 2.4, -1], [-17, 13, 3.2, 1], [22.5, 10, 3.1, -1], [14.5, 10, 2.8, 1], [16.5, 7, 3.1, 1], [16.8, 4.5, 2.4, -1]]) palm(x, z, h, d);

  for (const [x, z, w, h] of [[-15, -12, 5.5, 4.2], [-7, -16, 6.3, 5.4], [-1, -18, 5.1, 4.4], [4, -17, 4.2, 3.4], [10, -16, 3.6, 2.5], [-20, -6, 3.2, 2.1]]) {
    const yaw = random() * .5, shift = random() * .16;
    for (let layer = 0; layer < 3; layer++) {
      const width = w * (.94 - layer * .21);
      const y = (layer + 1) * h * .34;
      const shade = ['#77816e', '#8e9986', '#a1ab92'][layer];
      block(shade, x - width * shift, y - h * .29, z + layer * .10, width, h * .55, width * .68, yaw);
      if (layer === 2) for (const side of [-1, 1]) {
        stud(shade, x - width * shift + side * width * .25, y - h * .015, z + layer * .10, width * .15);
      }
    }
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
      block(i % 2 ? '#798595' : '#a3a9a4', x, .06, z, radius * 2, rise, radius * 1.55, yaw);
      block('#abb5bc', x - .16, rise * .55, z - .2, radius * 1.42, rise * .42, radius * 1.13, yaw + .12);
      stud('#abb5bc', x - .16, rise * .76, z - .2, radius * .24);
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
  function lighthouse(lot) {
    const { x, z, width: w, depth: d, color, roof } = lot;
    slab(colors.shadow, x + .55, z - .35, w * .77, d * .84, .15, .01);
    slab('#cfb880', x, z + d / 2 + .4, w * .6, 1.18);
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
    const mount = signMount(lot);
    block('#13394c', x, mount.y, mount.z - .09, mount.width + .12, .69, .17);
  }
  lighthouse(places.find(({ id }) => id === 'contatti'));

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
  const shapes = { block, slab, path, crate, lantern, awning, beam, stud,
    triangle(color, a, b, c, twoSided = false) {
      const geo = new BufferGeometry();
      geo.setAttribute('position', new Float32BufferAttribute(twoSided ? [...a, ...b, ...c, ...c, ...b, ...a] : [...a, ...b, ...c], 3));
      geo.computeVertexNormals();
      batch(geo, staticIdentity, color, c[0], c[2]);
      geo.dispose();
    },
    masonry: (...stone) => stoneSites[Number(stone[1] > 0)].push(stone),
    column: (...args) => piece(round, ...args),
    gem(color, x, y, z, sx, sy, sz, yaw = 0, lean = 0) {
      if (Math.min(sx, sz) < .55) return piece(rock, color, x, y, z, sx, sy, sz, yaw, lean);
      const shade = new Color(color);
      [[1.62, -.42, .84], [1.28, .22, .62], [.8, .7, .42]].forEach(([size, rise, height], i) => {
        const tone = '#' + shade.clone().multiplyScalar(.9 + i * .1).getHexString();
        block(tone, x, y + rise * sy, z, sx * size, sy * height, sz * size, yaw);
        if (i === 2) stud(tone, x, y + (rise + height / 2) * sy, z, Math.min(sx, sz) * .24);
      });
    },
    cone: (...args) => piece(cone, ...args),
    roof: (...args) => piece(ridge, ...args),
    ring: (...args) => piece(ring, ...args),
  };
  sculptZones(shapes);
  sculptWestern(shapes);
  sculptTrabocchi(shapes);
  sculptHinterland(shapes);
  sculptNuraghi(shapes);
  const stoneTransform = new Object3D();
  sculptWrecks(shapes);
  const stoneMaterial = new MeshPhongMaterial({ color: '#ffffff', shininess: 60, specular: '#333333' });
  const stoneColor = new Color();
  for (const site of stoneSites) {
    const mesh = new InstancedMesh(box, stoneMaterial, site.length);
    site.forEach(([color, x, y, z, sx, sy, sz, yaw], i) => {
      stoneTransform.position.set(x, y, z);
      stoneTransform.rotation.y = yaw;
      stoneTransform.scale.set(sx, sy, sz);
      stoneTransform.updateMatrix();
      mesh.setMatrixAt(i, stoneTransform.matrix);
      mesh.setColorAt(i, stoneColor.set(color));
    });
    mesh.computeBoundingSphere();
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
  }

  for (const geometries of batches.values()) {
    const merged = mergeGeometries(geometries);
    const mesh = new Mesh(merged, staticMaterial);
    mesh.matrixAutoUpdate = false;
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
    geometries.forEach(geometry => geometry.dispose());
  }
  return tiles;
}

export function createWorld(canvas, container, onFrame, reducedMotion, quality, game) {
  const renderer = new WebGLRenderer({ canvas, antialias: !quality.compact, powerPreference: 'low-power' });
  const resolution = resolutionController({ ...quality, compact: true });
  renderer.setPixelRatio(quality.ceiling);
  const scene = new Scene();
  scene.background = new Color();
  scene.fog = new Fog('#ffffff', quality.low ? 57 : 78, quality.low ? 163 : 210);
  const sky = makeSky(scene);
  renderer.shadowMap.enabled = true;
  sky.sun.castShadow = game.shadows;
  sky.sun.shadow.mapSize.setScalar(2048);
  sky.sun.shadow.bias = -.0004;
  sky.sun.shadow.normalBias = .045;
  const camera = new PerspectiveCamera(43, 1, .08, quality.low ? 180 : 260);
  const { player, pose, gild } = makePlayer();
  const shadow = new Mesh(disk, new MeshLambertMaterial({ color: colors.shadow }));
  shadow.scale.set(.67, 1, .46);
  scene.add(player, shadow);
  player.position.set(spawn.x, .02, spawn.z);
  player.rotation.y = Math.PI;
  makeLandscape(scene);
  const studs = makeStuds(scene, sculpt(scene, sky.night, Boolean(quality.compact)), quality.low);
  const treasure = makeTreasure(scene);
  makeBuildingSigns(scene);
  makeSigns(scene);
  const harbor = makeHarbor(scene, quality.low ? 4 : undefined, sky.sea);
  const fishing = makeTrabocchi(scene);
  const windmill = makeWindmill(scene);
  const sharks = makeSharks(scene, quality.low ? 2 : undefined);
  const villagers = makeVillagers(scene, undefined, quality.low);
  let rowboat = harbor(0);
  const outdoorTargets = [...destinations, ...zones, ...scenicMarkers];
  const interiors = new Map();
  const patrons = new Map();
  const zooms = new Map();
  const exteriorArm = cameraArm([
    ...destinations, ...villageObstacles, chapel, { ...fort, height: 5.1 }, marketActs.tent,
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
  let hop = 0;
  let climb = 0;
  let airborne = false;
  let running = false;
  let stride = 0;
  let slowFrames = 0;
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
    if (document.hidden) return;
    const x = player.position.x;
    const z = player.position.z;
    const ground = room ? 0 : groundHeight(x, z);
    player.position.y = ground + .025 + hop;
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
      studs(playing ? x : spawn.x, playing ? z : spawn.z);
      const wide = !playing || zoom > .66;
      scene.fog.near = wide ? 125 : quality.low ? 57 : 78;
      scene.fog.far = wide ? 330 : quality.low ? 163 : 210;
      treasure.show(ambientTime, game.found);
      sky.follow(camera, player.position, wide, playing && zoom < .7, ambientTime);
      shadow.visible = !sky.sun.castShadow;
      fishing(ambientTime);
      windmill(ambientTime);
      sharks(ambientTime, camera);
      villagers.paint(ambientTime, camera, rowboat, playing, player.position, animated());
    } else {
      shadow.visible = true;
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
        gap: room ? 0 : p.symbol && !playing ? Infinity : Math.hypot(p.x - x, p.z - z),
      };
    }) });
  }

  function animated() {
    return ambient && !reducedMotion.matches && !paused && !document.hidden;
  }

  const busy = () => airborne || treasure.busy || sky.changing;

  function requestFrame() {
    if (!frame && !paused && !document.hidden && (busy() || (playing && (stepped || zoom !== zoomTarget() || Math.hypot(inputX, inputZ) > .035)) || animated())) {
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
      if (!reducedMotion.matches) yaw = (yaw - inputX * delta * .75) % (2 * Math.PI);
      const step = delta * (room ? 4.6 : running ? 9.6 : 6) / Math.max(1, length);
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
    if (airborne) {
      climb -= 15 * delta;
      hop += climb * delta;
      if (hop <= 0) {
        hop = climb = 0;
        airborne = false;
        game.onEvent('land');
      }
    }
    stride += traveled;
    if (stride > 1.15) {
      stride = 0;
      if (!airborne) game.onEvent('step');
    }
    if (playing && !room) {
      const brick = brickNear(player.position.x, player.position.z, game.found);
      if (brick >= 0) {
        treasure.burst(player.position.x, player.position.y, player.position.z, 14);
        game.onEvent('brick', brick);
      }
    }
    sky.advance(delta);
    treasure.advance(delta);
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
    if (moving || settling || repaintAmbient || zooming || busy()) {
      if (game.autoShadows && sky.sun.castShadow && delta) {
        slowFrames = delta > .04 ? slowFrames + 1 : Math.max(0, slowFrames - 2);
        if (slowFrames > 90) {
          sky.sun.castShadow = false;
          game.onEvent('shadows', false);
        }
      }
      if ((quality.compact || !sky.sun.castShadow) && renderTime) {
        const ratio = resolution.sample(time - renderTime);
        if (ratio !== renderer.getPixelRatio()) renderer.setPixelRatio(ratio);
      }
      renderTime = time;
      draw();
    }
    requestFrame();
    if (!frame) {
      previous = renderTime = 0;
      resolution.reset();
    }
  }

  let renderTime = 0;
  let needsResize = false;
  function resize(force = false) {
    if (document.hidden || (paused && !force)) {
      needsResize = true;
      return;
    }
    needsResize = false;
    width = Math.max(1, container.clientWidth);
    height = Math.max(1, container.clientHeight);
    camera.aspect = width / height;
    camera.fov = room ? (camera.aspect < .85 ? 59 : 47) : playing && camera.aspect < .85 ? 51 : 43;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    draw();
  }
  const observer = new ResizeObserver(() => resize());
  observer.observe(container);
  const wake = () => {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = previous = renderTime = 0;
      resolution.reset();
      return;
    }
    if (needsResize && !paused) resize();
    requestFrame();
  };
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
        previous = renderTime = 0;
        resolution.reset();
      } else {
        if (needsResize) resize();
        requestFrame();
      }
    },
    setAmbient(value) {
      ambient = value;
      requestFrame();
    },
    move(x, z, run = false) {
      running = run;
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
    setMood(name) {
      sky.setMood(name, reducedMotion.matches || !playing);
      if (reducedMotion.matches || !ambient) draw(false);
      requestFrame();
    },
    setShadows(value) {
      sky.sun.castShadow = value;
      needsResize = true;
      if (!paused) resize();
    },
    setGold(value) {
      gild(value);
      pose(0, 0, 0);
    },
    jump() {
      if (airborne || paused || !playing) return;
      airborne = true;
      climb = 5.4;
      game.onEvent('jump');
      requestFrame();
    },
    celebrate() {
      treasure.burst(player.position.x, player.position.y, player.position.z, 90);
      requestFrame();
    },
    photo() {
      draw(false);
      return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    },
    travel(key) {
      const spot = landing(key);
      if (!spot) return;
      if (room) this.exit();
      player.position.set(spot.x, .02, spot.z);
      player.rotation.y = Math.PI;
      yaw = hop = climb = 0;
      airborne = false;
      lift = 7.2;
      zooms.set('island', defaultZoom);
      zoom = defaultZoom;
      resize(true);
    },
    enter(place) {
      if (room || !rooms[place.id]) return;
      const position = doorstep(place);
      outside = { ...position, rotation: player.rotation.y, yaw, lift };
      if (!interiors.has(place.id)) {
        const interior = makeInterior(place.id, () => {
          if (room?.id === place.id && !document.hidden) {
            if (paused) needsResize = true;
            else draw(false);
          }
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
      resize(true);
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
      resize(true);
    },
    dispose() {
      observer.disconnect();
      document.removeEventListener('visibilitychange', wake);
      reducedMotion.removeEventListener('change', wake);
      cancelAnimationFrame(frame);
      const shared = [box, round, disk, rock, foliage, cone, ridge, arch, ring, studShape, studTop];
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
