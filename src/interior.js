import {
  AmbientLight, BoxGeometry, Color, CylinderGeometry, DirectionalLight, IcosahedronGeometry,
  Group, Mesh, MeshBasicMaterial, MeshPhongMaterial, PlaneGeometry, Scene, SRGBColorSpace, TextureLoader,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rooms } from './rooms.js';

const box = new BoxGeometry().toNonIndexed();
const round = new CylinderGeometry(1, 1, 1, 12).toNonIndexed();
const ball = new IcosahedronGeometry(1);
const wood = '#704d3d';
const cream = '#f3dfb6';
const brass = '#c69755';
const bookColors = ['#96584c', '#d7ac68', '#5e7778', '#a5816f', '#82916d'];

export function makeInterior(id, redraw) {
  const layout = rooms[id];
  const { wall, trim, floor } = layout;
  const scene = new Scene();
  scene.background = new Color('#273d3a');
  const light = new DirectionalLight('#fff0cc', 2.15);
  light.position.set(-5, 9, 6);
  scene.add(new AmbientLight('#e7e8d5', 1.3), light);
  const front = new Group();
  const left = new Group();
  const right = new Group();
  const partitions = new Map([scene, front, left, right].map(group => [group, new Map()]));
  scene.add(front, left, right);
  scene.userData.cutaway = camera => {
    front.visible = camera.position.z < 6.19;
    left.visible = camera.position.x > -6.49;
    right.visible = camera.position.x < 6.49;
  };
  let batchGroup = scene;
  function part(shape, color, x, y, z, sx, sy, sz, yaw = 0, tilt = 0) {
    const matrix = part.transform;
    matrix.position.set(x, y, z);
    matrix.scale.set(sx, sy, sz);
    matrix.rotation.set(0, yaw, tilt);
    matrix.updateMatrix();
    const geometry = shape.clone().applyMatrix4(matrix.matrix);
    geometry.deleteAttribute('uv');
    const batches = partitions.get(batchGroup);
    if (!batches.has(color)) batches.set(color, []);
    batches.get(color).push(geometry);
  }
  part.transform = new Mesh();
  const block = (...args) => part(box, ...args);
  const cylinder = (...args) => part(round, ...args);
  const gem = (...args) => part(ball, ...args);
  block(floor, 0, -.22, 0, 14, .44, 13.7);
  for (let i = 0; i < 16; i++) {
    const x = -6.55 + i * .873;
    block(i % 4 === 1 ? '#d0aa80' : i % 3 ? floor : '#c39b76', x, .01, 0, .84, .018, 13.2);
  }
  block(wall, 0, 2.55, -6.7, 14, 5.1, .38);
  block(trim, 0, .18, -6.44, 13.6, .32, .13);
  block(wood, 0, 4.85, -6.4, 13.7, .28, .28);
  for (const y of [.39, .76, 1.14]) for (let i = 0; i < 15; i++) {
    const x = -6.33 + i * .86 + (y === .76 ? .3 : 0);
    block(i % 4 === 0 ? '#b49a77' : '#c4ae88', x, y, -6.473, .81, .32, .09);
  }
  for (const x of [-6.48, -3.4, 0, 3.4, 6.48]) {
    block(wood, x, 4.86, -5.43, .2, .2, 2.25);
  }
  for (const side of [-1, 1]) {
    batchGroup = side < 0 ? left : right;
    block(wall, side * 6.82, 1.15, -3.8, .36, 2.3, 5.6);
    block(wall, side * 6.82, .49, 2.95, .36, .98, 7.9);
    block(trim, side * 6.73, .18, 0, .17, .3, 13.4);
    block(wood, side * 6.77, 2.33, -3.8, .42, .14, 5.7);
    block(wood, side * 6.77, 1.02, 2.95, .42, .14, 7.9);
    batchGroup = front;
    block(wall, side * 3.99, .42, 6.58, 5.71, .84, .25);
    block(trim, side * 1.06, 1.52, 6.56, .19, 3.04, .29);
  }
  block(trim, 0, 3.02, 6.56, 2.3, .18, .29);
  block(wood, -1.47, 1.43, 6.1, 1.26, 2.83, .13, -.86);
  gem(brass, -1.76, 1.45, 5.64, .09, .09, .09);
  batchGroup = scene;
  block('#c7a97e', 0, .055, 6.5, 2.1, .08, .53);

  function windowAt(x, y, width, height) {
    block(wood, x, y, -6.46, width + .33, height + .29, .21);
    block('#86babc', x, y, -6.31, width, height, .1);
    block('#c1d9ce', x, y + height * .23, -6.24, width * .98, height * .45, .045);
    block('#629595', x, y - height * .24, -6.23, width * .96, .13, .048);
    block(cream, x, y, -6.19, width, .08, .12);
    block(cream, x, y, -6.19, .08, height, .13);
    block(trim, x, y - height * .52, -6.19, width + .53, .14, .43);
  }
  function rug(x, z, width, depth, color) {
    block(color, x, .045, z, width, .026, depth);
    for (const side of [-1, 1]) {
      block(cream, x + side * (width / 2 - .17), .062, z, .05, .014, depth - .17);
      block(cream, x, .062, z + side * (depth / 2 - .17), width - .31, .014, .05);
    }
  }
  function table({ x, z, width, depth }, top = 1.18, color = wood) {
    block(color, x, top, z, width, .17, depth);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      block(wood, x + sx * (width / 2 - .22), top / 2, z + sz * (depth / 2 - .15), .14, top, .14);
    }
  }
  function plant(x, z, height = 1) {
    cylinder('#a66449', x, height * .22, z, height * .33, height * .44, height * .33);
    for (let i = 0; i < 5; i++) {
      const angle = i * Math.PI * .4;
      gem(i % 2 ? '#638767' : '#829160', x + Math.cos(angle) * height * .29, height * .68, z + Math.sin(angle) * height * .29, height * .22, height * .42, height * .17, angle, .36);
    }
  }
  function chart(x, z, y, width = 1.55) {
    block('#d6b483', x, y + .035, z, width, .034, .78, .08);
    block('#79938a', x - .08, y + .057, z - .032, width * .73, .012, .55, .08);
    for (let i = 0; i < 4; i++) gem('#cbb183', x + (i - 1.5) * width * .143, y + .063,
      z + .11 * Math.sin(i * 1.7), width * .11, .015, .14, i * .55);
    for (const side of [-1, 1]) block(cream, x + side * width * .481, y + .059, z, .067, .09, .82);
    cylinder('#716452', x + width * .33, y + .084, z + .21, .085, .044, .085);
    cylinder(brass, x + width * .33, y + .112, z + .21, .063, .019, .063);
  }
  function books(x, z, y, count, size = 1) {
    for (let i = 0; i < count; i++) {
      const h = (.29 + ((i * 19) % 13) * .034) * size;
      const bx = x + i * .22 * size;
      block(bookColors[i % 5], bx, y + h / 2, z, .186 * size, h, .36 * size);
      block(cream, bx, y + h * .64, z + .184 * size, .13 * size, .035 * size, .012);
    }
  }
  function shelf({ x, z, width, depth }, levels = 4) {
    const top = .42 + levels * .76;
    for (const s of [-1, 1]) block(wood, x + s * width / 2, top / 2, z, .16, top, depth);
    block('#86624c', x, top / 2, z - depth * .43, width, top, .12);
    for (let row = 0; row <= levels; row++) {
      const y = .34 + row * .76;
      block(wood, x, y, z, width, .11, depth);
      if (row < levels) books(x - width / 2 + .22, z + .08, y + .06, Math.floor((width - .35) / .22));
    }
  }
  function lamp(x, z, y) {
    cylinder(wood, x, y + .06, z, .18, .12, .18);
    cylinder(brass, x, y + .37, z, .045, .63, .045);
    cylinder('#e4bc77', x, y + .67, z, .26, .22, .26);
    cylinder('#fae2aa', x, y + .53, z, .252, .059, .252);
  }
  function bench(x, z, width, depth, color) {
    block(wood, x, .31, z, width, .62, depth);
    block(color, x, .67, z, width + .09, .18, depth + .09);
    block(color, x, 1.07, z - depth * .41, width + .09, .68, .18);
  }
  function frame(x, y, z, project) {
    block(wood, x, y, z - .12, 2.43, 2.43, .2);
    block(cream, x, y, z, 2.26, 2.26, .08);
    block(brass, x, y - 1.33, z - .05, 1, .13, .16);
    const texture = new TextureLoader().load(`${import.meta.env.BASE_URL}galleria/${project}.webp`, redraw);
    texture.colorSpace = SRGBColorSpace;
    const image = new Mesh(new PlaneGeometry(2.1, 2.1), new MeshBasicMaterial({ map: texture }));
    image.position.set(x, y, z + .052);
    scene.add(image);
  }
  function print(x, y, width, height) {
    block(wood, x, y, -6.38, width + .15, height + .15, .12);
    block('#edc993', x, y, -6.3, width, height, .06);
    block('#588987', x, y - height * .26, -6.26, width * .85, height * .33, .02);
    gem('#ad8a61', x - width * .14, y - height * .15, -6.23, width * .31, height * .22, .028);
    gem('#b66a48', x + width * .24, y + height * .21, -6.225, height * .11, height * .11, .029);
  }

  const items = layout.furniture;
  if (id === 'servizi') {
    windowAt(0, 3.15, 2.9, 1.76);
    print(-4.4, 3, 1.7, 1.25);
    rug(0, 1.78, 3.35, 5.25, '#65827b');
    table(items[0], 1.22); table(items[1], 1.22);
    chart(-3.98, -2.66, 1.315, 1.74);
    for (let i = 0; i < 5; i++) {
      block(i % 2 ? '#c29768' : wood, 2.82 + i * .18, 1.342 + i * .037, -2.67, .13, .05, .8 - i * .09, -.22);
    }
    gem('#986847', 3.64, 1.48, -2.53, .37, .15, .13, .17);
    block(wood, 3.64, 1.67, -2.53, .053, .41, .052);
    block(cream, 3.73, 1.73, -2.53, .21, .25, .043, 0, -.28);
    block(wood, -2.4, 1.354, -2.61, .72, .08, .12, -.15);
    block('#5d5c50', -2.69, 1.426, -2.61, .19, .15, .11);
    lamp(4.87, -2.72, 1.31);
    shelf({ ...items[2], z: 2.55 }, 2);
    plant(-5.85, -4.65, 1.06); plant(5.7, -5, 1.4);
  } else if (id === 'portfolio') {
    for (const stop of layout.stops.filter(stop => stop.project)) frame(stop.x, 2.72, -6.25, stop.project);
    print(-2.15, 3.25, 1.42, 1.87); print(2.15, 3.25, 1.42, 1.87);
    rug(0, -.88, 10.1, 7.3, '#ab6853');
    table(items[0], 1.04, trim);
    chart(-.14, -1.1, 1.135, 1.68);
    lamp(.94, -1.35, 1.135);
    bench(items[1].x, items[1].z, items[1].width, items[1].depth, '#c38c68');
    bench(items[2].x, items[2].z, items[2].width, items[2].depth, '#c38c68');
    plant(-6.02, -4.7, 1.28); plant(6.02, -4.7, 1.28);
  } else if (id === 'chi-sono') {
    windowAt(-.9, 3.23, 2.5, 1.78); print(-4.22, 3.17, 1.46, 1.18);
    rug(-2.8, -1.13, 4.8, 4.5, '#8a634d');
    bench(items[1].x, items[1].z, items[1].width, items[1].depth, '#7b9583');
    block('#d7ae74', -4.35, 1.02, -2.99, .55, .47, .18, .16);
    block('#f0ca9c', -2.72, 1.02, -3.02, .55, .47, .18, -.14);
    table(items[2], .53); books(-3.5, -.8, .62, 2, .65);
    table(items[0]); chart(3.4, -3.05, 1.275); lamp(4.9, -3.1, 1.28);
    print(4.37, 3.12, 1.7, 2.11);
    plant(5.71, -5.05, 1.38);
  } else if (id === 'contatti') {
    windowAt(0, 3.01, 3.89, 1.7);
    rug(.28, -.7, 4.88, 6.1, '#5f8787');
    table(items[0], 1.24, trim);
    block(wood, .4, .72, -1.8, 3.71, .98, .12);
    lamp(-.95, -2.52, 1.31);
    block(cream, .58, 1.39, -2.24, 1, .12, .56, .09);
    block('#96594b', 1.62, 1.41, -2.49, .42, .19, .47);
    table(items[1], 1.09); chart(4.15, -4.49, 1.185, 1.49);
    cylinder('#687978', -4.6, .55, -3.8, 1.03, 1.1, .73);
    cylinder('#ddb776', -4.6, 1.28, -3.8, .73, .38, .57);
    cylinder('#668781', -4.6, 1.55, -3.8, .89, .16, .66);
    print(4.5, 3.5, 1.6, 1.2); plant(5.72, -.2);
  } else if (id === 'osteria' || id === 'taverna') {
    const inn = id === 'osteria';
    const [counter, longTable, smallTable, hearth, stock, sideTable] = items;
    windowAt(.25, 3.22, 2.38, 1.86);
    rug(.1, .75, 3.12, 5.37, inn ? '#78825c' : '#92594a');
    table(counter, 1.28, trim);
    block(wood, counter.x, .65, counter.z + .61, counter.width - .09, 1.15, .14);
    for (let i = 0; i < 8; i++) {
      block(inn ? '#a47f54' : '#8a5d46', 1.66 + .48 * i, .67, counter.z + .697, .25, 1.06, .04);
      cylinder(i % 2 ? '#57694d' : '#a47555', 1.68 + .49 * i, 1.51, counter.z - .22, .085, .30, .085);
      cylinder('#c8a671', 1.68 + .49 * i, 1.68, counter.z - .22, .04, .09, .04);
    }
    for (const item of [longTable, smallTable, sideTable]) {
      table(item, 1.06, inn ? '#99704d' : wood);
      for (const [dx, dz] of [[-.31, .12], [.39, -.19]]) {
        cylinder(inn ? '#a4694e' : '#9b805a', item.x + dx, 1.25, item.z + dz, .106, .21, .106);
        cylinder('#544237', item.x + dx, 1.36, item.z + dz, .084, .024, .084);
      }
      lamp(item.x - .16, item.z - .32, 1.16);
    }
    block('#77624e', hearth.x, 1.07, hearth.z, 2.49, 2.11, 1.2);
    block('#9d8365', hearth.x, 2.12, hearth.z, 2.72, .19, 1.31);
    block('#9a8062', hearth.x, 3.24, hearth.z - .25, 1.55, 2.15, .67);
    block('#372c27', hearth.x, .82, hearth.z + .62, 1.69, 1.26, .09);
    for (let i = -2; i <= 2; i++) {
      gem('#ac5342', hearth.x + i * .29, .27 + .02 * i, hearth.z + .723, .32, .24, .19);
      gem(i % 2 ? '#d79b56' : '#e2ad62', hearth.x + i * .25, .52 + .092 * (i % 3), hearth.z + .74, .16, .34, .105, i * .4, i * .12);
    }
    for (const dx of [-.61, .19, .70]) {
      cylinder('#9e744d', stock.x + dx, .57, stock.z, .36, 1.1, .36);
      for (const y of [.23, .88]) cylinder('#5f5146', stock.x + dx, y, stock.z, .378, .09, .378);
    }
    if (inn) {
      plant(-5.82, -4.79, 1.66);
      plant(5.64, 4.85, 1.18);
      for (let i = 0; i < 5; i++) {
        gem('#7f8959', -1.65 + .41 * i, 3.95 - .08 * i, -6.23, .35, .32, .10);
        gem('#6d5260', -1.65 + .41 * i, 3.72 - .08 * i, -6.18, .14, .21, .105);
      }
    } else {
      print(4.67, 3.27, 1.95, 1.34);
      chart(-1.25, -6.25, 2.62, 1.07);
      block('#583e36', -1.45, 3.31, -6.26, .71, .18, .11, 0, .3);
    }
  } else {
    windowAt(0, 3, 2.55, 1.75);
    shelf(items[0]); shelf(items[1]);
    rug(0, -1.04, 6.9, 6.3, '#757888');
    table(items[2], 1.06); lamp(-.91, -1.56, 1.14);
    chart(.12, -1.28, 1.156, 1.64);
    block('#bf8d69', .76, 1.19, -1.42, .62, .12, .5, .06);
    print(-2.03, 3.41, 1.42, 1.93); print(2.03, 3.41, 1.42, 1.93);
    plant(-5.52, .3, 1.35); plant(5.64, -.6, 1.16);
  }
  part.transform.material.dispose();
  for (const [group, batches] of partitions) {
    for (const [color, geometries] of batches) {
      group.add(new Mesh(mergeGeometries(geometries), new MeshPhongMaterial({ color, shininess: 38, specular: '#262626' })));
      geometries.forEach(geometry => geometry.dispose());
    }
  }
  return scene;
}
