import {
  BoxGeometry, Color, CylinderGeometry, Frustum, Group, IcosahedronGeometry, InstancedBufferAttribute, InstancedMesh,
  LatheGeometry, Matrix4, MeshPhongMaterial, Object3D, Quaternion, Sphere, SphereGeometry, TorusGeometry, Vector2, Vector3,
} from 'three';
import { groundHeight, marketActs, nuraghi, stalls, tavernTable, trabocchi, traboccoPoint, wreckLookout } from './island.js';
import { stride } from './locomotion.js';

const tau = Math.PI * 2;
const skinShades = ['#ffc928', '#ffca29', '#ffbd20', '#ffd43d'];
const hairShades = ['#49372f', '#584236', '#83776b', '#362e2a', '#885537', '#54423c', '#b19876'];
const shared = [new BoxGeometry(), new IcosahedronGeometry(1, 0), new CylinderGeometry(1, .64, 1, 8),
  new SphereGeometry(1, 16, 10), new CylinderGeometry(.7, 1, 1, 8),
  new LatheGeometry([[0, -.50], [.72, -.50], [.91, -.44], [1, -.31], [1, .33], [.91, .44], [.72, .5], [0, .5]]
    .map(([r, y]) => new Vector2(r, y)), 12), new SphereGeometry(1, 8, 5),
  new CylinderGeometry(1, 1, 1, 10),
  new CylinderGeometry(Math.SQRT1_2, .54, 1, 4).rotateY(Math.PI / 4),
  new TorusGeometry(.71, .335, 4, 8, Math.PI * 1.53).rotateZ(Math.PI * .235)];
const material = new MeshPhongMaterial({ color: '#ffffff', shininess: 45, specular: '#333333' });
const colors = new Map();
material.onBeforeCompile = shader => {
  shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float instanceLod;\nvarying float vLod;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLod = instanceLod;');
  shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLod;')
    .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      if (abs(vLod) < 1.) {
        vec2 cell = mod(floor(gl_FragCoord.xy), 4.);
        vec2 low = mod(cell, 2.);
        vec2 high = floor(cell * .5);
        float threshold = (.5 + 4. * (2. * mod(low.x + low.y, 2.) + low.y)
          + 2. * mod(high.x + high.y, 2.) + high.y) / 16.;
        if (vLod > 0. ? threshold >= vLod : threshold < 1. + vLod) discard;
      }`);
};
const tint = new Color();
const sides = [-1, 1];
const limb = Array.from({ length: 3 }, () => [0, 0, 0]);
const stashWidth = 20;
const barrelRims = [-.146, .146];
const jugglingColors = ['#ad5d44', '#d5ae57', '#638976'];
const catLegs = [-.15, .15], chickenLegs = [.005];
const fishingLine = [.13, -.13, 2.26], ropeEnd = [.3, -.05, 2.8], tailBase = [0, .23, -.22];
const luteNeck = [[.09, 1.08, .42], [-.46, 1.37, .43], [.12, 1.09, .475], [-.46, 1.37, .475]];
function point(out, x, y, z) { out[0] = x; out[1] = y; out[2] = z; }
function pair(out, lx, ly, lz, rx, ry, rz) {
  point(out[0], lx, ly, lz);
  point(out[1], rx, ry, rz);
}

export function lodCoverage(distance) {
  const near = Math.max(0, Math.min(1, (18 - distance) / 5));
  return near * near * (3 - 2 * near);
}

function crowdBatch(capacity) {
  const group = new Group();
  const meshes = shared.map(shape => {
    const geometry = shape.clone();
    geometry.setAttribute('instanceLod', new InstancedBufferAttribute(new Float32Array(capacity), 1));
    const mesh = new InstancedMesh(geometry, material, capacity);
    mesh.frustumCulled = false;
    mesh.castShadow = true;
    mesh.matrixAutoUpdate = false;
    mesh.count = 0;
    group.add(mesh);
    return mesh;
  });
  const basis = new Object3D();
  const matrix = new Matrix4();
  const segmentStart = new Vector3();
  const segmentEnd = new Vector3();
  const direction = new Vector3();
  const up = new Vector3(0, 1, 0);
  const rotation = new Quaternion();
  let capture;
  let root, fade = 1, headX, headY, headZ, turn, sin, cos;

  function write(shape, color) {
    const mesh = meshes[shape];
    const i = mesh.count++;
    mesh.setMatrixAt(i, matrix.multiplyMatrices(root, basis.matrix));
    let rgb = colors.get(color);
    if (!rgb) colors.set(color, rgb = new Color(color));
    mesh.setColorAt(i, rgb);
    mesh.geometry.attributes.instanceLod.array[i] = fade;
    if (capture) {
      const at = capture.count++ * stashWidth;
      matrix.toArray(capture.parts, at);
      rgb.toArray(capture.parts, at + 16);
      capture.parts[at + 19] = shape;
    }
  }
  return {
    group,
    begin() { for (const mesh of meshes) mesh.count = 0; },
    transform(matrix, coverage = 1) { root = matrix; fade = coverage; },
    head(x, y, z, angle) {
      headX = x; headY = y; headZ = z; turn = angle; sin = Math.sin(angle); cos = Math.cos(angle);
    },
    face(shape, color, x, y, z, sx, sy, sz, tilt) {
      part(shape, color, x * cos + z * sin + headX, headY + y, headZ - x * sin + z * cos, sx, sy, sz, tilt, turn);
    },
    capture(cache) { capture = cache; if (cache) cache.count = 0; },
    replay(cache) {
      for (let i = 0; i < cache.count * stashWidth; i += stashWidth) {
        const mesh = meshes[cache.parts[i + 19]];
        const index = mesh.count++;
        mesh.setMatrixAt(index, matrix.fromArray(cache.parts, i));
        mesh.setColorAt(index, tint.fromArray(cache.parts, i + 16));
        mesh.geometry.attributes.instanceLod.array[index] = 1;
      }
    },
    commit() {
      for (const mesh of meshes) {
        if (!mesh.count) continue;
        mesh.instanceMatrix.clearUpdateRanges();
        mesh.instanceMatrix.addUpdateRange(0, mesh.count * 16);
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) {
          mesh.instanceColor.clearUpdateRanges();
          mesh.instanceColor.addUpdateRange(0, mesh.count * 3);
          mesh.instanceColor.needsUpdate = true;
        }
        const lod = mesh.geometry.attributes.instanceLod;
        lod.clearUpdateRanges();
        lod.addUpdateRange(0, mesh.count);
        lod.needsUpdate = true;
      }
    },
    part, segment,
  };
  function part(shape, color, x, y, z, sx, sy, sz, tilt = 0, yaw = 0, pitch = 0) {
    basis.position.set(x, y, z);
    basis.rotation.set(pitch, yaw, tilt);
    basis.scale.set(sx, sy, sz);
    basis.updateMatrix();
    write(shape, color);
  }
  function segment(color, a, b, width, shape = 0, depth = width) {
    segmentStart.fromArray(a);
    segmentEnd.fromArray(b);
    direction.subVectors(segmentEnd, segmentStart);
    const length = direction.length();
    basis.position.copy(segmentStart).lerp(segmentEnd, .5);
    basis.scale.set(width, length, depth);
    basis.quaternion.copy(rotation.setFromUnitVectors(up, direction.normalize()));
    basis.updateMatrix();
    write(shape, color);
  }
}

function skeleton(batch, palette, pose, detail, style) {
  const [skin, hair, shirt, pants, shoes, accessory] = palette;
  const seated = pose.knees !== undefined;
  const hip = seated ? Math.max(.33, pose.hip) : .79;
  const lean = pose.lean ?? 0;
  const shoulder = hip + .55;
  const { part, segment, face } = batch;
  part(0, pants, 0, hip + .064, 0, .43, .18, .29);
  part(8, shirt, 0, hip + .346, lean * .4, .49, .48, .30);
  part(0, accessory === 'apron' ? '#f8e9c7' : '#302420', 0, hip + .167, .142, .411, .065, .029);
  part(0, '#f3ba4e', 0, hip + .169, .166, .075, .06, .023);
  if (detail) {
    for (const side of sides) part(0, accessory === 'captain' ? '#f5c058' : style.vest,
      side * .112, hip + .358, lean * .4 + .154, .061, .272, .015, side * .24);
    if (accessory === 'apron') part(0, '#fff1d7', 0, hip + .33, .168, .244, .276, .02);
    part(0, '#f5ebd2', 0, shoulder - .012, lean * .4 + .155, .13, .082, .023);
  }
  part(7, skin, 0, shoulder + .052, lean, .083, .14, .083);
  batch.head(0, shoulder + .236, lean, pose.turn ?? 0);
  face(detail ? 5 : 7, skin, 0, .012, 0, .167, .295, .167);
  face(7, skin, 0, .186, 0, .093, .062, .093);
  if (detail) {
    for (const side of sides) {
      face(6, '#211818', side * .054, .042, .154, .018, pose.blink ? .006 : .022, .010);
      if (!pose.blink) face(6, '#fff9e7', side * .053 - .005, .048, .162, .005, .006, .004);
      face(0, hair, side * .055, .080, .149, .047, .012, .016, -side * .15);
      face(0, '#713c23', side * .032, -.04, .161, .04, .019, .012, side * .27);
    }
    face(0, '#713c23', 0, -.05, .168, .043, .018 + (pose.speech ?? 0) * .018, .012);
    if (style.beard) face(6, hair, 0, style.beard === 'full' ? -.083 : -.027, .152, .083, .017, .024);
  }
  if (accessory === 'captain' || accessory === 'tricorn' || accessory === 'guard') {
    const hat = accessory === 'guard' ? '#5c3524' : '#282a37';
    face(7, hat, 0, .196, 0, .215, .065, .206);
    face(7, hat, 0, .25, 0, .151, .11, .151);
    for (const side of sides) face(0, hat, side * .113, .234, .068, .181, .113, .122, side * -.42);
    face(0, '#f7c65c', 0, .21, .175, .143, .024, .032);
  } else if (accessory === 'cap') {
    face(7, style.sash, 0, .163, -.011, .179, .068, .176);
    face(0, style.sash, .13, .094, -.063, .059, .14, .072, -.22);
  } else {
    face(7, hair, 0, .135, -.032, .169, .049, .149);
    if (style.hair === 'tied') face(0, hair, 0, .025, -.156, .085, .19, .061, .17);
  }
  const [pivot, end, grip] = limb;
  for (let i = 0; i < 2; i++) {
    const side = sides[i];
    const swing = (pose.walk ?? 0) * side;
    const angle = seated ? 1.22 : swing * .87;
    point(pivot, side * .114, hip, 0);
    point(end, pivot[0], hip - Math.cos(angle) * .70, Math.sin(angle) * .70);
    segment(pants, pivot, end, .194, 0, .237);
    part(0, shoes, end[0], end[1] + .01 - Math.sin(angle) * .045, end[2] + Math.cos(angle) * .045, .196, .155, .327, 0, 0, -angle);

    point(pivot, side * .243, shoulder - .049, lean * .42);
    const aim = pose.hands?.[i];
    const dx = aim ? aim[0] - pivot[0] : side * .075;
    const dy = aim ? aim[1] - pivot[1] : -.53;
    const dz = aim ? aim[2] - pivot[2] : -swing * .61;
    const scale = .48 / Math.max(.001, Math.hypot(dx, dy, dz));
    point(end, pivot[0] + dx * scale, pivot[1] + dy * scale, pivot[2] + dz * scale);
    segment(shirt, pivot, end, .139, 0, .156);
    point(grip, end[0] + dx * scale * .16, end[1] + dy * scale * .16, end[2] + dz * scale * .16);
    part(detail ? 9 : 7, skin, ...grip, .071, .071, .071, .35 * side);
    if (pose.grips) point(pose.grips[i], ...grip);
  }
}

const identity = new Matrix4();
const playerPalette = ['#ffca27', '#493732', '#c32926', '#1b5380', '#202332', 'captain'];
const playerColors = [...playerPalette];
const goldColors = ['#ffd54a', '#d99a12', '#f5b81c', '#e0a010', '#b87a08', 'captain'];
const playerStyle = { age: 'adult', hair: 'wave', iris: '#596b5a' };

export function makePlayer() {
  const batch = crowdBatch(52);
  const rig = { distance: 0, activity: 0, hip: .915, walk: 0, lean: 0, breath: 0, cloth: 0 };
  function pose(traveled, activity, still) {
    rig.distance = (rig.distance + traveled / 1.08) % stride;
    const phase = rig.distance / stride * tau;
    rig.activity = activity;
    rig.hip = .904 + (Math.abs(Math.sin(phase)) * .031 - .012) * activity + still * .009;
    rig.walk = Math.cos(phase) * activity * .64;
    rig.lean = activity * .055 + still * .018;
    rig.breath = still;
    rig.cloth = Math.sin(phase - .53) * activity;
    batch.begin();
    batch.transform(identity);
    skeleton(batch, playerPalette, rig, true, playerStyle);
    batch.commit();
  }
  pose(0, 0, 0);
  batch.group.scale.setScalar(1.08);
  function gild(on) {
    playerPalette.splice(0, playerPalette.length, ...(on ? goldColors : playerColors));
  }
  return { player: batch.group, pose, gild };
}

const cast = [
  { action: 'fish', x: -2.42, z: 36.9, yaw: -1.4, shirt: '#668b89', pants: '#566460', hat: 'cap' },
  { action: 'fish', x: 2.36, z: 38.1, yaw: 1.23, shirt: '#9a664a', pants: '#5c7275', hat: 'cap' },
  { action: 'mend', x: -4.1, z: 28.4, yaw: -.21, shirt: '#807754', pants: '#756354', hat: 'cap' },
  { action: 'mend', x: 4.58, z: 28.05, yaw: .09, shirt: '#a15748', pants: '#67685b' },
  { action: 'carry', x: -3.2, z: 25.8, dx: 1.25, dz: 4.7, shirt: '#587c7b', pants: '#665342' },
  { action: 'pull', x: 3.57, z: 34.26, yaw: 1.28, shirt: '#bc855e', pants: '#63747a', hat: 'cap' },
  { action: 'row', x: -9.4, z: 39, shirt: '#b17552', pants: '#66716d', hat: 'cap' },
  { action: 'chat', x: -16.62, z: 4.62, yaw: 1.4, shirt: '#c48662', pants: '#6c6657' },
  { action: 'chat', x: -15.42, z: 4.68, yaw: -1.7, shirt: '#687d88', pants: '#684f4c' },
  { action: 'kid', x: -21.65, z: 7.42, dx: 1.5, dz: .72, shirt: '#aa6655', pants: '#66827b', scale: .68, ball: true },
  { action: 'kid', x: -21.05, z: 7.65, dx: 1.3, dz: .62, shirt: '#d6a357', pants: '#646c89', scale: .63 },
  { action: 'walk', x: -8.65, z: 9.15, dx: 6, dz: .28, shirt: '#9d775a', pants: '#617c73', hat: 'bag' },
  { action: 'walk', x: 12.2, z: 12.5, dx: 5.3, dz: .26, shirt: '#bd835e', pants: '#5d6b76' },
  { action: 'sun', x: 21.65, z: 16.12, yaw: -.22, shirt: '#b86251', pants: '#688487' },
  { action: 'walk', x: 23.8, z: 17.6, dx: 2.6, dz: .07, shirt: '#c99867', pants: '#69736c' },
  { action: 'chat', x: -7.05, z: 7.16, yaw: .15, hint: 'Cerchi aiuto con un sito? Passa dall’officina.', shirt: '#7d8e69', pants: '#685d56' },
  { action: 'chat', x: 10.55, z: 6.3, yaw: -.65, hint: 'Nella galleria trovi i progetti di Piero.', shirt: '#bc9065', pants: '#6b707f' },
  { action: 'chat', x: 12.5, z: -5.6, yaw: -.7, hint: 'Nel faro trovi i contatti di Piero.', shirt: '#81968a', pants: '#746455', hat: 'cap' },
  ...trabocchi.map(site => ({
    action: 'winch', ...traboccoPoint(site, .64, site.length + .23), yaw: site.yaw,
    netPhase: site.phase, scale: 1, shirt: site.trim, pants: '#61584c', hat: 'cap',
    hint: 'Questa è una rete a bilancia: con l’argano la caliamo in mare e la issiamo piano.',
  })),
  { action: 'music', ...marketActs.music, yaw: 1.13, shirt: '#826058', pants: '#626f62', hat: 'tricorn',
    hint: 'Una moneta per una canzone di mare?' },
  { action: 'juggle', ...marketActs.juggling, yaw: -.91, shirt: '#ab7952', pants: '#5f6a75', hat: 'cap' },
  { action: 'sell', ...marketActs.auction, yaw: .62, rise: .35, shirt: '#9d6c4b', pants: '#586055', hat: 'tricorn',
    hint: 'Tre sacchi e un barile! All’asta: chi offre di più?' },
  { action: 'haggle', x: -15.0, z: 24.8, yaw: -2.49, shirt: '#718574', pants: '#685c50' },
  { action: 'haggle', x: -16.1, z: 25.36, yaw: 3, shirt: '#b48860', pants: '#616978' },
  { action: 'chat', x: 17.8, z: 17.68, yaw: Math.PI, shirt: '#895669', pants: '#514c67',
    hint: 'La chiromante legge la mano, ma il vento non dice tutto!' },
  ...stalls.flatMap(({ x, z, color, cry }, i) => [
    { action: 'sell', x: x - .39, z: z + .97, yaw: Math.PI, shirt: color, pants: '#615247', hat: 'apron', hint: cry },
    { action: 'haggle', x: x + .23 * (i % 2 ? 1 : -1), z: z - 1.53, yaw: .11 * (i % 2 ? -1 : 1),
      shirt: ['#a17d55', '#557978', '#a45f4a'][i % 3], pants: '#655a4d', hat: i % 3 ? 'cap' : 'tricorn' },
  ]),
  { action: 'carry', x: 2, z: 24.2, dx: .72, dz: 4.45, shirt: '#807e58', pants: '#61574f', hat: 'cap', cargo: 'sack' },
  { action: 'carry', x: -2.3, z: 21.4, dx: .4, dz: 3.75, shirt: '#90705c', pants: '#555858', hat: 'cap', cargo: 'barrel' },
  { action: 'chase', x: .5, z: 21.65, shirt: '#a07151', pants: '#65504a', hat: 'cap', chase: 0 },
  { action: 'chase', x: .5, z: 21.65, shirt: '#577075', pants: '#645346', hat: 'guard', chase: -.43 },
  { action: 'stagger', x: -10.1, z: 20.5, yaw: .5, shirt: '#aa684e', pants: '#635c4d', hat: 'tricorn',
    hint: 'Hic! È il selciato che ondeggia, mica io.' },
  { action: 'drink', x: -14.55, z: 20.32, yaw: -.28, shirt: '#777650', pants: '#684d42', hat: 'cap' },
  { action: 'sleep', x: -10.98, z: 21.38, yaw: .03, shirt: '#776966', pants: '#6d6455', hat: 'cap' },
  { action: 'sing', x: tavernTable.x, z: tavernTable.z, rise: tavernTable.height,
    yaw: .45, shirt: '#8e514d', pants: '#5d6559', hat: 'tricorn', hint: 'Su, cantate anche voi! Il mare ci sente!' },
  { action: 'argue', x: -13.34, z: 22.65, yaw: 1.21, shirt: '#916447', pants: '#817258', hat: 'cap',
    hint: 'Hai promesso un giro a tutta la ciurma!' },
  { action: 'argue', x: -11.92, z: 23.13, yaw: -1.89, shirt: '#667b76', pants: '#655245', hat: 'tricorn',
    hint: 'Una storia di mare sì, un giro non ricordo!' },
  { action: 'chat', x: nuraghi[0].x + 1.82, z: nuraghi[0].z + 6.55, yaw: .19, shirt: '#897a56', pants: '#6a6654', hat: 'bag',
    hint: 'I nuraghi sono torri dell’età del Bronzo. Le pietre erano posate a secco, senza malta.' },
  { action: 'chat', ...wreckLookout, yaw: .28, shirt: '#81776c', pants: '#565a51', hat: 'cap',
    hint: 'Vedi gli alberi storti oltre la cala? Gli squali girano al largo del galeone.' },
];

export function makeVillagers(scene, indoorCast, lowDetail = false) {
  const people = indoorCast ?? (lowDetail ? cast.filter((person, i) => person.hint || i % 2 === 0) : cast);
  const floorAt = indoorCast ? () => 0 : groundHeight;
  const batch = crowdBatch(people.length * 56 + 32);
  const hands = [[0, 0, 0], [0, 0, 0]], elbows = [[0, 0, 0], [0, 0, 0]];
  const grips = [[0, 0, 0], [0, 0, 0]];
  const pose = { hands, elbows, grips, hip: 0, lean: 0, knees: undefined, feet: undefined, ankles: undefined,
    distance: undefined, walk: 0, activity: 0, speech: 0, breath: 0, turn: 0, blink: false };
  const aPoint = [0, 0, 0], bPoint = [0, 0, 0];
  const spot = { x: 0, z: 0, yaw: 0 };
  const speech = { x: 0, y: 0, z: 0, text: '' };
  const { part: prop, segment: link } = batch;
  const actor = new Object3D();
  const props = new Matrix4();
  const frustum = new Frustum();
  const bounds = new Sphere(new Vector3(), 1.49);
  const projectionView = new Matrix4();
  scene.add(batch.group);
  const villagers = people.map((person, i) => {
    const age = person.action === 'kid' ? 'child' : i % 6 === 2 ? 'older' : 'adult';
    return {
      ...person, phase: i * 1.37, scale: person.scale ?? (.91 + .036 * (i % 5)),
      build: [.89, 1.03, 1.19, .97, 1.1][i % 5],
      turn: 0,
      cache: { parts: new Float32Array(56 * stashWidth), count: 0, sample: -1 },
      motion: 0, lastX: person.x, lastZ: person.z, lastTime: undefined,
      palette: [skinShades[i % skinShades.length], age === 'older' ? hairShades[2] : hairShades[(i + 2) % 7],
        person.shirt, person.pants, '#58483c', person.hat],
      style: {
        age, hair: ['wave', 'tied', 'cropped'][i % 3], iris: ['#596b5a', '#594538', '#49666b'][i % 3],
        beard: age !== 'child' && (i % 5 === 0 ? 'full' : i % 5 === 2 ? 'moustache' : ''),
        vest: ['#987a53', '#5d675a', '#794f42', '#6c5951'][i % 4], sash: ['#963f36', '#526b63', '#9c6842'][i % 3],
        skirt: (person.action === 'haggle' || person.action === 'sell') && i % 4 === 0,
      },
    };
  });

  function wander(time, p) {
    const angle = time * .61 + p.phase;
    spot.x = p.x + Math.sin(angle) * .62 + Math.sin(time * 3.4 + p.phase) * .13;
    spot.z = p.z + Math.cos(angle) * 1.08;
    spot.yaw = Math.atan2(Math.cos(angle) * .62, -Math.sin(angle) * 1.08) + Math.sin(time * 2.5 + p.phase) * .23;
    return spot;
  }

  function paint(time, camera, rowboat, playing, player, animated) {
    batch.begin();
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(projectionView.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    for (const p of villagers) {
      const t = time + p.phase;
      let x = p.x, z = p.z, yaw = p.yaw ?? 0;
      let pitch = 0, roll = 0, lean = 0;
      const wave = Math.sin(t * 2.8);

      if (p.dx) {
        const cycle = t * (p.action === 'kid' ? 1.42 : .46);
        x += Math.sin(cycle) * p.dx;
        z += Math.sin(cycle) * p.dz;
        yaw = Math.atan2(p.dx * Math.cos(cycle), p.dz * Math.cos(cycle));
        lean = .044;
      }
      if (p.action === 'chase') {
        const a = time * 1.18 + p.chase;
        x += Math.sin(a) * 2.68;
        z += Math.cos(a) * 3.91;
        yaw = Math.atan2(Math.cos(a) * 2.68, -Math.sin(a) * 3.91);
        lean = .112;
      }
      if (p.action === 'stagger') {
        ({ x, z, yaw } = wander(time, p));
        lean = .12;
        roll = Math.sin(t * 3.2) * .16;
      }
      let y = floorAt(x, z) + .022 + (p.rise ?? 0);
      if (p.action === 'row') { x = rowboat.position.x; z = rowboat.position.z; y = rowboat.position.y + .16; }
      const distance = camera.position.distanceToSquared(actor.position.set(x, y, z));
      if (playing && distance > (lowDetail ? 40 : 58) ** 2) continue;
      bounds.center.set(x, y + .98, z);
      if (!frustum.intersectsSphere(bounds)) continue;
      const far = !playing || distance >= 21 ** 2;
      const sample = Math.floor(time * (distance >= 35 ** 2 ? 3 : 5) + p.phase) * 2 + Number(animated);
      if (far && p.cache.sample === sample) {
        batch.replay(p.cache);
        continue;
      }
      pose.hip = .92 + wave * .009;
      pose.lean = lean || wave * .015;
      pose.knees = pose.feet = pose.ankles = pose.distance = pose.hands = pose.elbows = undefined;
      pose.walk = pose.activity = pose.speech = 0;
      if (p.dx || p.action === 'chase' || p.action === 'stagger') {
        const elapsed = time - (p.lastTime ?? time);
        const travel = elapsed > 0 && elapsed < .55 ? Math.hypot(x - p.lastX, z - p.lastZ) : 0;
        p.motion = (p.motion + travel / p.scale) % stride;
        pose.distance = p.motion;
        pose.activity = animated ? Math.min(1, travel / Math.max(elapsed * .72, .0001)) : 0;
        pose.walk = Math.cos(p.motion / stride * tau) * pose.activity * .65;
        pose.hip = .901 + Math.abs(pose.walk) * .025;
        p.lastX = x; p.lastZ = z; p.lastTime = time;
      }
      if (p.action === 'fish') {
        pair(pose.hands = hands, -.13, 1.09 + wave * .022, .37, .22, 1.16 + wave * .06, .41);
        pair(pose.elbows = elbows, -.31, 1.13, .14, .35, 1.17, .15);
      } else if (p.action === 'mend') {
        pose.hip = .66;
        pose.lean = .18;
        pose.knees = .26;
        pair(pose.hands = hands, -.13 + wave * .08, .83, .53, .14, .77 + wave * .1, .43);
        pair(pose.elbows = elbows, -.32, .82, .22, .33, .85, .2);
      } else if (p.action === 'carry' || p.action === 'pull') {
        pose.lean = p.action === 'pull' ? -.1 + wave * .065 : .047;
        pair(pose.elbows = elbows, -.31, 1.1, .12, .31, 1.1, .12);
        pair(pose.hands = hands, -.27, 1.1, .43, .27, 1.1, .43);
      } else if (p.action === 'sell') {
        pair(pose.elbows = elbows, -.33, 1.11, .28, .31, 1.18, .20);
        const call = Math.max(0, Math.sin(t * 1.4));
        pair(pose.hands = hands, -.2, 1.12, .54, .19 + wave * .13, 1.24 + call * .29, .55 - call * .23);
        pose.speech = call * Math.abs(Math.sin(t * 12));
      } else if (p.action === 'chat' || p.action === 'haggle' || p.action === 'argue') {
        pair(pose.elbows = elbows, -.29, 1.15, .06, .32, 1.18, .18);
        pair(pose.hands = hands, -.28, .95, .14, .30 + wave * .11, 1.14 + wave * .16, p.action === 'haggle' ? .52 : .38);
        pose.speech = Math.max(0, Math.sin(t * 2.2)) * Math.abs(Math.sin(t * 13));
        if (p.action === 'argue') {
          pose.hands[1][1] += .22;
          pose.lean = .15 + wave * .055;
        }
      } else if (p.action === 'winch') {
        const angle = time * .49 + p.netPhase;
        pose.lean = .065;
        pair(pose.elbows = elbows, -.31, .99, .08, .31, 1.005, .13);
        pair(pose.hands = hands, -.26, .77 + Math.cos(angle) * .13, .55 + Math.sin(angle) * .13, .26, .77 - Math.cos(angle) * .13, .55 - Math.sin(angle) * .13);
      } else if (p.action === 'music') {
        pair(pose.elbows = elbows, -.4, 1.05, .16, .38, 1.1, .15);
        pair(pose.hands = hands, -.41, 1.35, .42, .12 + wave * .11, 1.09, .45 + wave * .04);
      } else if (p.action === 'juggle') {
        pair(pose.elbows = elbows, -.35, 1.12, .13, .35, 1.12, .13);
        pair(pose.hands = hands, -.33, 1.14 + wave * .17, .42, .33, 1.14 - wave * .17, .42);
      } else if (p.action === 'drink' || p.action === 'stagger') {
        pair(pose.elbows = elbows, -.29, 1.15, .06, .31, 1.16, .21);
        pair(pose.hands = hands, -.28, .95, .14, .19, 1.29 + Math.max(0, wave) * .29, .29);
      } else if (p.action === 'sleep') {
        pose.hip = .26; pose.knees = .49; pose.feet = .55; pose.lean = -.06; pose.ankles = .064;
        pair(pose.hands = hands, -.27, .44, .37, .24, .45, .39);
        pair(pose.elbows = elbows, -.32, .59, .07, .3, .61, .1);
        roll = -.19 + wave * .012;
      } else if (p.action === 'sing') {
        pair(pose.elbows = elbows, -.41, 1.35, .12, .42, 1.35, .14);
        pair(pose.hands = hands, -.59, 1.49 + .22 * wave, .23, .63, 1.45 - .21 * wave, .25);
        pose.speech = Math.abs(Math.sin(t * 5));
        roll = .09 * wave;
      } else if (p.action === 'sun') {
        y = .137;
        pitch = -Math.PI / 2;
        pair(pose.elbows = elbows, -.38, 1.26, .10, .38, 1.26, .10);
        pair(pose.hands = hands, -.21, 1.56, .04, .21, 1.53, .04);
      } else if (p.action === 'row') {
        x = rowboat.position.x;
        z = rowboat.position.z;
        y = rowboat.position.y + .16;
        yaw = rowboat.rotation.y;
        pose.hip = .39; pose.knees = .42; pose.feet = .52; pose.ankles = .057; pose.lean = wave * .085;
        pair(pose.elbows = elbows, -.39, .75, .05, .39, .75, .05);
        pair(pose.hands = hands, -.55, .69 + wave * .06, .22 + wave * .19, .55, .69 + wave * .06, .22 + wave * .19);
      }
      const coverage = playing ? lodCoverage(Math.sqrt(distance)) : 0;
      if (coverage > 0 && animated && p.action !== 'sun' && p.action !== 'row' && p.action !== 'sleep' && p.action !== 'argue') {
        const dx = player.x - x, dz = player.z - z;
        const angle = Math.atan2(dx, dz) - yaw;
        const toward = Math.atan2(Math.sin(angle), Math.cos(angle));
        const proximity = Math.max(0, Math.min(1, (5.2 - Math.hypot(dx, dz)) / 2.1));
        const desired = Math.abs(toward) < 1.58 ? toward * proximity * .78 : 0;
        p.turn += (desired - p.turn) * .15;
      } else if (!animated || coverage === 0) {
        p.turn = 0;
      }
      pose.turn = p.turn;
      pose.breath = Math.sin(t * 2.1);
      pose.blink = p.action === 'sleep' || t % 4.7 < .11;
      actor.position.set(x, y, z);
      actor.rotation.set(pitch * Math.cos(yaw), yaw, pitch * -Math.sin(yaw) + roll);
      actor.scale.set(p.scale * p.build, p.scale, p.scale * (.7 + p.build * .3));
      actor.updateMatrix();
      if (far) {
        p.cache.sample = sample;
        batch.capture(p.cache);
      } else p.cache.sample = -1;
      if (coverage < 1) {
        batch.transform(actor.matrix, coverage - 1);
        skeleton(batch, p.palette, pose, false, p.style);
      }
      if (coverage > 0) {
        batch.transform(actor.matrix, coverage);
        skeleton(batch, p.palette, pose, true, p.style);
      }
      batch.transform(actor.matrix);
      if (p.action === 'fish') {
        point(aPoint, .18, 1.83 + wave * .17, 2.24);
        link('#8b6448', grips[1], aPoint, .034);
        link('#d1c9a2', aPoint, fishingLine, .013);
        prop(1, '#bf5c4a', .13, -.1, 2.26, .055, .072, .053);
      } else if (p.action === 'carry') {
        if (p.cargo === 'sack') {
          prop(1, '#c4a67c', 0, 1.11, .52, .31, .29, .226);
          prop(1, '#9b7956', .16, 1.33, .53, .092, .075, .075);
        } else if (p.cargo === 'barrel') {
          prop(2, '#a37951', 0, 1.13, .48, .255, .43, .252, Math.PI / 2);
          for (const x of barrelRims) prop(2, '#5a5148', x, 1.13, .48, .262, .05, .261, Math.PI / 2);
        } else {
          prop(0, '#ad8357', 0, 1.12, .47, .58, .34, .34);
          prop(0, '#815f47', 0, 1.14, .65, .56, .052, .026);
        }
      } else if (p.action === 'winch') {
        for (const hand of grips) {
          point(aPoint, hand[0], .77, .55);
          link('#6d5140', aPoint, hand, .045);
        }
      } else if (p.action === 'music') {
        prop(1, '#aa7a4e', .13, 1.07, .37, .24, .24, .11);
        prop(1, '#5b4939', .11, 1.095, .46, .064, .061, .018);
        link('#9b734c', luteNeck[0], luteNeck[1], .079);
        link('#d5bd87', luteNeck[2], luteNeck[3], .015);
      } else if (p.action === 'juggle') {
        for (let i = 0; i < 3; i++) {
          const a = ((time * 1.12 + i / 3) % 1);
          const x = (i % 2 ? -1 : 1) * (.35 - .7 * a);
          prop(1, jugglingColors[i], x, 1.24 + 3.3 * a * (1 - a), .47 + .14 * (i % 2), .075, .075, .075);
        }
      } else if (p.action === 'stagger') {
        const [x, y, z] = grips[1];
        prop(2, '#456355', x, y + .028, z + .058, .068, .189, .068);
        prop(2, '#567367', x, y + .145, z + .058, .036, .085, .036);
      } else if (p.action === 'drink' || p.action === 'sing') {
        const [x, y, z] = grips[1];
        prop(2, '#ad8357', x - .055, y + .074, z + .03, .081, .154, .08);
      } else if (p.action === 'pull') {
        link('#ac9264', grips[1], ropeEnd, .032);
      } else if (p.action === 'row') {
        for (let i = 0; i < 2; i++) {
          const side = i ? 1 : -1;
          point(aPoint, side * 1.42, -.27 + wave * .14, .08 - wave * .59);
          point(bPoint, aPoint[0] + side * .31, aPoint[1] - .08, aPoint[2]);
          link('#a88055', grips[i], aPoint, .041);
          link('#d2a774', aPoint, bPoint, .075, 0, .18);
        }
      } else if (p.ball) {
        props.makeTranslation(x - .41, y + .16 + Math.abs(Math.sin(t * 6)) * .62, z + .6);
        batch.transform(props);
        prop(1, '#e6aa63', 0, 0, 0, .157, .157, .157);
      }
      if (far) batch.capture(null);
    }
    for (let i = 0; !indoorCast && i < 4; i++) {
      const t = time * (i === 3 ? .75 : 1.54) + i * 2.17;
      const x = (i < 2 ? -2.3 : 4.1) + Math.sin(t) * 1.22;
      const z = 19.1 + i * 1.76 + Math.cos(t) * 1.16;
      const cat = i === 3;
      actor.position.set(x, groundHeight(x, z), z);
      if (playing && camera.position.distanceToSquared(actor.position) > 35 ** 2) continue;
      actor.rotation.set(0, Math.atan2(Math.cos(t) * 1.22, -Math.sin(t) * 1.16), 0);
      actor.scale.setScalar(1);
      actor.updateMatrix();
      batch.transform(actor.matrix);
      const shade = cat ? '#a17b57' : i % 2 ? '#b88258' : '#e0c4a0';
      prop(1, shade, 0, .24, 0, cat ? .128 : .123, .145, cat ? .29 : .178);
      prop(1, shade, 0, cat ? .33 : .365, cat ? .245 : .12, .091, .098, .083);
      if (cat) {
        for (const side of sides) prop(1, shade, side * .061, .422, .25, .033, .061, .032, -.23 * side);
        point(aPoint, .102 * Math.sin(t * 3), .41, -.47);
        link(shade, tailBase, aPoint, .042);
      } else {
        prop(1, '#ad543c', 0, .46, .113, .049, .046, .066);
        prop(1, '#c69653', 0, .353, .2, .04, .031, .055);
      }
      for (const side of sides) for (const dz of cat ? catLegs : chickenLegs) {
        prop(0, cat ? shade : '#9c693c', side * .065, .08, dz + Math.sin(t * 9 + side * 1.5 + dz * 4) * .071, .031, .155, .043, side * .12);
      }
    }
    batch.commit();
  }

  function hint(x, z, time = 0) {
    let distance = 3.85;
    let person;
    for (const p of villagers) {
      if (!p.hint) continue;
      const spot = p.action === 'stagger' ? wander(time, p) : p;
      const d = Math.hypot(spot.x - x, spot.z - z);
      if (d < distance) {
        distance = d;
        speech.x = spot.x; speech.z = spot.z;
        speech.y = floorAt(spot.x, spot.z) + 2.15 * p.scale + (p.rise ?? 0);
        speech.text = p.hint; person = speech;
      }
    }
    return person;
  }
  return { paint, hint };
}
