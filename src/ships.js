import {
  BoxGeometry, BufferGeometry, CylinderGeometry, DoubleSide, Float32BufferAttribute,
  Group, Mesh, MeshLambertMaterial, MeshPhongMaterial, Quaternion, Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const box = new BoxGeometry().toNonIndexed();
const cylinder = new CylinderGeometry(1, 1, 1, 7).toNonIndexed();
const up = new Vector3(0, 1, 0);
const plank = '#73482f';
const oak = '#a4774b';
const gold = '#c39853';
const rope = '#887555';
const ink = '#302c29';

function vessel(scene, { x, z, yaw, scale, accent, sails, pirate, masts, tie }) {
  const ship = new Group();
  const colors = new Map();
  const mesh = new Mesh();
  function add(color, geometry) {
    geometry.deleteAttribute('uv');
    if (!colors.has(color)) colors.set(color, []);
    colors.get(color).push(geometry);
  }
  function part(shape, color, x, y, z, sx, sy, sz, rotation = 0) {
    mesh.position.set(x, y, z);
    mesh.rotation.set(0, rotation, 0);
    mesh.scale.set(sx, sy, sz);
    mesh.updateMatrix();
    add(color, shape.clone().applyMatrix4(mesh.matrix));
  }
  const block = (...args) => part(box, ...args);
  const pole = (...args) => part(cylinder, ...args);
  function line(a, b, radius, color) {
    const start = new Vector3(...a), end = new Vector3(...b);
    const delta = end.clone().sub(start);
    mesh.position.copy(start).lerp(end, .5);
    mesh.quaternion.copy(new Quaternion().setFromUnitVectors(up, delta.clone().normalize()));
    mesh.scale.set(radius, delta.length(), radius);
    mesh.updateMatrix();
    add(color, cylinder.clone().applyMatrix4(mesh.matrix));
  }
  function surface(color, rows) {
    const vertices = [];
    for (let i = 1; i < rows.length; i++) for (let j = 1; j < rows[i].length; j++) {
      const [a, b, c, d] = [rows[i - 1][j - 1], rows[i - 1][j], rows[i][j], rows[i][j - 1]];
      vertices.push(...a, ...b, ...c, ...a, ...c, ...d);
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
    geometry.computeVertexNormals();
    add(color, geometry);
  }
  const frames = [[-4.9, .92, 1.96], [-4, 1.38, 1.82], [-2.9, 1.65, 1.57], [0, 1.72, 1.42],
    [2.55, 1.5, 1.48], [4.1, .87, 1.79], [5.4, .07, 2.25]];
  for (const side of [-1, 1]) {
    const row = (width, height) => frames.map(([z, x, y]) => [side * x * width, height(y), z]);
    surface(plank, [row(.31, () => -.63), row(.76, () => -.18), row(.98, y => y * .45)]);
    surface(accent, [row(.98, y => y * .45), row(1, y => y - .19)]);
    surface(gold, [row(1, y => y - .19), row(1, y => y - .105)]);
    surface(plank, [row(1, y => y - .105), row(1, y => y)]);
    surface(oak, [row(1, y => y), frames.map(([z, , y]) => [0, y - .09, z])]);
    surface(plank, [[row(.31, () => -.63)[0], row(1, y => y)[0]], [[0, -.63, -4.9], [0, 1.96, -4.9]]]);
    for (const z of [-2.45, -1.42, -.39, .64, 1.67, 2.56]) {
      block(ink, side * (1.72 - Math.abs(z) * .029 - (z > 2 ? .09 : 0)), 1.04, z, .14, .28, .41, side * -.085);
    }
    block(gold, side * 1.35, 2.12, -3.69, .10, .14, .42);
    line([side * .46, 1.13, -4.93], [side * .46, 2.07, -4.93], .035, gold);
  }
  block(plank, 0, 1.83, -3.72, 2.55, .64, 1.86);
  block(accent, 0, 2.19, -3.72, 2.68, .17, 1.96);
  for (const x of [-.91, -.30, .30, .91]) for (const z of [-4.29, -3.67, -3.05]) {
    pole(accent, x, 2.34, z, .19, .15, .19);
  }
  for (const side of [-1, 1]) for (const [z, x, y] of frames.slice(1, -1)) {
    block(accent, side * (x - .03), y * .66, z, .20, .29, .81);
  }
  for (const x of [-.81, -.28, .28, .81]) {
    block(gold, x, 1.93, -4.86, .37, .37, .09);
    block(ink, x, 1.93, -4.92, .25, .24, .055);
  }
  for (const x of [-.99, .99]) {
    pole(ink, x, 2.29, -4.68, .15, .12, .15);
    pole('#e6b971', x, 2.42, -4.68, .125, .24, .125);
    pole(ink, x, 2.57, -4.68, .17, .10, .17);
  }
  line([0, 1.89, 4.16], [0, 2.92, 7.05], .09, oak);
  for (const [index, [mz, tip, width]] of masts.entries()) {
    const yard = tip - .75;
    pole(oak, 0, (tip + 1.32) / 2, mz, .108, tip - 1.32, .105);
    pole(plank, 0, yard + .10, mz, .23, .13, .23);
    line([-width, yard, mz], [width, yard, mz], .064, oak);
    line([0, tip - .12, mz], [0, 1.7, index ? masts[index - 1][0] : -4.4], .025, rope);
    for (const side of [-1, 1]) {
      for (const dz of [-.82, .65]) line([0, yard - .13, mz], [side * 1.44, 1.52, mz + dz], .023, rope);
      line([0, yard + .86, mz], [side * width, yard, mz], .019, rope);
    }
    if (sails[index]) {
      surface(sails[index], Array.from({ length: 5 }, (_, i) => Array.from({ length: 9 }, (_, j) => {
        const u = j / 4 - 1, v = i / 4;
        return [u * width * (.94 + v * .05), yard - v * (width * 1.48) + Math.abs(u) * v * .31,
          mz + .04 + Math.sin(v * Math.PI * .88) * (1 - u * u * .86) * .76];
      })));
      for (const u of [-.5, .5]) {
        const points = Array.from({ length: 5 }, (_, i) => {
          const v = i / 4;
          return [u * width * (.94 + v * .05), yard - v * width * 1.48 + Math.abs(u) * v * .31, mz + .056 + Math.sin(v * Math.PI * .88) * .785 * .76];
        });
        for (let i = 1; i < points.length; i++) line(points[i - 1], points[i], .018, '#bca57b');
      }
    } else {
      line([-width * .91, yard - .075, mz + .045], [width * .91, yard - .075, mz + .045], .146, '#c0a679');
      for (const dx of [-.8, -.37, .37, .8]) block(rope, dx * width, yard - .075, mz + .045, .052, .29, .29);
    }
  }
  line([0, masts.at(-1)[1] - .5, masts.at(-1)[0]], [0, 2.82, 6.78], .028, rope);
  const [mz, tip] = masts.reduce((a, b) => a[1] > b[1] ? a : b);
  surface(pirate ? ink : accent, [
    [[.05, tip, mz], [.84, tip - .04, mz + .055], [1.67, tip - .1, mz]],
    [[.05, tip - .88, mz], [.84, tip - .85, mz + .055], [1.67, tip - .82, mz]],
  ]);
  if (pirate) {
    block('#e8d8b0', .86, tip - .32, mz + .065, .34, .26, .036);
    block('#e8d8b0', .86, tip - .475, mz + .065, .19, .09, .04);
    for (const side of [-1, 1]) {
      block(ink, .86 + side * .081, tip - .354, mz + .088, .056, .056, .016);
      line([.58, tip - .77 + side * .08, mz + .072], [1.14, tip - .77 - side * .08, mz + .072], .034, '#e8d8b0');
    }
  }
  for (const [color, pieces] of colors) {
    ship.add(new Mesh(mergeGeometries(pieces), new MeshPhongMaterial({ color, side: DoubleSide, shininess: 38, specular: '#292929' })));
    for (const geometry of pieces) geometry.dispose();
  }
  ship.position.set(x, 0, z);
  ship.rotation.y = yaw;
  ship.scale.setScalar(scale);
  scene.add(ship);
  const lines = tie.map(([anchor, cleat]) => {
    const geometry = new CylinderGeometry(.043, .043, 1, 6);
    const mesh = new Mesh(geometry, new MeshLambertMaterial({ color: rope }));
    scene.add(mesh);
    return { mesh, start: new Vector3(...anchor), end: new Vector3(...cleat) };
  });
  const delta = new Vector3(), point = new Vector3();
  return t => {
    ship.position.y = .02 + Math.sin(t * 1.24 + x) * .103;
    ship.rotation.x = Math.sin(t * 1.1 + x) * .018;
    ship.rotation.z = Math.cos(t * 1.28 + z) * .028;
    ship.updateMatrixWorld();
    for (const { mesh, start, end } of lines) {
      point.copy(end).applyMatrix4(ship.matrixWorld);
      delta.subVectors(point, start);
      mesh.position.copy(start).lerp(point, .5);
      mesh.scale.y = delta.length();
      mesh.quaternion.setFromUnitVectors(up, delta.normalize());
    }
  };
}

export function makeShips(scene) {
  const fleet = [
    { x: 8.3, z: 34, yaw: .18, scale: 1.24, accent: '#3f514a', pirate: true,
      masts: [[-3.09, 5.2, 1.45], [-.64, 7.25, 2.11], [2.27, 6.18, 1.73]], sails: [null, '#e2c998', '#d3b481'],
      tie: [[[4.47, .58, 29.6], [-1.15, 1.71, -3.92]], [[4.47, .58, 39.05], [-.91, 1.74, 3.5]]] },
    { x: -8.1, z: 33.5, yaw: -.23, scale: 1.01, accent: '#984f42',
      masts: [[-1.88, 6.2, 1.9], [1.43, 5.73, 1.58]], sails: ['#b9835d', null],
      tie: [[[-4.47, .58, 29.6], [1.15, 1.71, -3.92]], [[-4.47, .58, 39.05], [.91, 1.74, 3.5]]] },
    { x: -18.1, z: 29.7, yaw: .89, scale: .77, accent: '#83644b',
      masts: [[.12, 6.9, 1.96]], sails: ['#ddc597'],
      tie: [[[-14.75, .32, 26.7], [1.13, 1.65, 3.55]]] },
  ].map(options => vessel(scene, options));
  return time => fleet.forEach(update => update(time));
}
