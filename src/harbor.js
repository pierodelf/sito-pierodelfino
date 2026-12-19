import {
  BoxGeometry, BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Group, IcosahedronGeometry, InstancedMesh,
  Mesh, MeshLambertMaterial, Object3D, PlaneGeometry, ShaderMaterial,
} from 'three';
import { shore, shoreRadii, southInset } from './island.js';
import { makeShips } from './ships.js';

const hull = new IcosahedronGeometry(1);
const block = new BoxGeometry();
export const seaLevel = -.19;
export const waveHeight = `
  float waveHeight(vec2 p, float t) {
    return .036 * sin(p.x * .62 + p.y * .28 - t * 1.42)
      + .025 * sin(p.y * 1.06 - p.x * .20 - t * 1.07);
  }`;

function sea(scene) {
  const geometry = new PlaneGeometry(480, 480, 64, 64).rotateX(-Math.PI / 2);
  const positions = geometry.attributes.position;
  const edges = new Float32Array(positions.count);
  const spread = value => Math.abs(value) > 232.5 ? value : value * .27;
  for (let i = 0; i < positions.count; i++) {
    const x = spread(positions.getX(i)), z = spread(positions.getZ(i));
    positions.setXYZ(i, x, 0, z);
    const qx = x / shoreRadii[0];
    let qz = z / shoreRadii[1];
    if (z > 0) for (let j = 0; j < 5; j++) qz = z / (shoreRadii[1] - southInset * qz ** 2 / (qx ** 2 + qz ** 2));
    edges[i] = Math.hypot(qx, qz) - shore(Math.atan2(qz, qx));
  }
  geometry.setAttribute('shoreEdge', new Float32BufferAttribute(edges, 1));
  const material = new ShaderMaterial({
    depthWrite: false,
    uniforms: {
      t: { value: 0 },
      deep: { value: new Color('#38868c') },
      shallow: { value: new Color('#70c4b1') },
      wake: { value: new Color('#d8e7ca') },
      haze: { value: scene.background },
    },
    vertexShader: `
      uniform float t;
      attribute float shoreEdge;
      varying vec2 seaPoint;
      varying float depth;
      varying float edge;
      ${waveHeight}
      void main() {
        seaPoint = position.xz;
        edge = shoreEdge;
        vec3 p = position;
        p.y += waveHeight(p.xz, t);
        vec4 view = modelViewMatrix * vec4(p, 1.0);
        depth = -view.z;
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader: `
      uniform float t;
      uniform vec3 deep, shallow, wake, haze;
      varying vec2 seaPoint;
      varying float depth;
      varying float edge;
      float ripple(float x) {
        float v = 1. - 4. * abs(fract(x * .15915494 + .25) - .5);
        return v * (1.5 - .5 * v * v);
      }
      void main() {
        vec2 p = seaPoint;
        float waves = ripple(p.x * .91 + p.y * .29 - t * 1.5)
          + .57 * ripple(p.y * 1.58 - p.x * .13 - t * 1.28);
        float light = smoothstep(.72, 1.46, waves) * (.12 + .06 * ripple(p.x * .64 + t * .34));
        vec3 color = mix(shallow, deep, smoothstep(-.02, .56, edge));
        float foam = 0.;
        if (abs(edge) < .14) {
          float angle = atan(p.y / (p.y > 0. ? 34. : 43.), p.x / 47.);
          float broken = .66 + .34 * sin(angle * 59. + 2. * sin(angle * 21.) + t * .93);
          float nearFoam = 1. - smoothstep(.012, .034, abs(edge - .018 - .013 * sin(angle * 12. + t * 1.25)));
          float surf = 1. - smoothstep(.005, .017, abs(edge - .085 - .027 * sin(angle * 7. - t * 1.10)));
          foam = (nearFoam * .94 + surf * .39) * broken;
        }
        color = mix(color, wake, clamp(light + foam * (1. - light), 0., 1.));
        color = mix(color, haze, smoothstep(78., 210., depth));
        gl_FragColor = vec4(color, 1.);
        #include <colorspace_fragment>
      }`,
  });
  const surface = new Mesh(geometry, material);
  surface.position.y = seaLevel;
  surface.renderOrder = 1;
  surface.matrixAutoUpdate = false;
  surface.updateMatrix();
  scene.add(surface);
  return material.uniforms.t;
}

function mooredBoats(scene) {
  const palette = new Map();
  const paint = color => {
    if (!palette.has(color)) palette.set(color, new MeshLambertMaterial({ color, side: DoubleSide, flatShading: true }));
    return palette.get(color);
  };
  const canopy = new BufferGeometry();
  canopy.setAttribute('position', new Float32BufferAttribute([0, 0, 0, 0, 1.62, 0, .032, .09, 1.36], 3));
  canopy.computeVertexNormals();
  return [
    [30.1, 19.1, -.61, '#b55f49', true],
    [12.7, 41.8, 2.6, '#6c858c', false],
    [-12.4, 42.6, -.82, '#956c49', false],
  ].map(([x, z, yaw, color, rigged], index) => {
    const boat = new Group();
    const part = (geometry, shade, x, y, z, sx, sy, sz) => {
      const mesh = new Mesh(geometry, paint(shade));
      mesh.position.set(x, y, z);
      mesh.scale.set(sx, sy, sz);
      boat.add(mesh);
    };
    part(hull, '#f0d8b1', 0, -.09, 0, .83, .26, 1.85);
    part(hull, color, 0, .07, 0, .81, .18, 1.79);
    part(hull, '#88664d', 0, .192, .02, .63, .075, 1.51);
    for (const z of [-.59, .26, .78]) part(block, '#c39967', 0, .243, z, .88, .09, .19);
    if (rigged) {
      part(block, '#8b6749', 0, .99, -.45, .065, 1.75, .065);
      part(canopy, '#f0e1b5', 0, .29, -.42, 1, 1, 1);
    } else if (index === 2) {
      part(block, '#a37650', -.21, .41, .23, .35, .28, .36);
      part(hull, '#c38b55', .28, .31, .83, .27, .25, .24);
    }
    boat.position.set(x, 0, z);
    boat.rotation.y = yaw;
    scene.add(boat);
    return { boat, x, z, phase: .95 * index };
  });
}

function flock(scene, total) {
  const birdBody = new IcosahedronGeometry(1);
  const wing = new BufferGeometry();
  wing.setAttribute('position', new Float32BufferAttribute([
    0, 0, -.12, .54, .035, -.1, .85, 0, .1, 0, 0, -.12, .85, 0, .1, .16, 0, .23,
    0, 0, -.12, .16, 0, .23, 0, 0, .15,
  ], 3));
  wing.computeVertexNormals();
  const matte = new MeshLambertMaterial({ color: '#fff6e0', side: DoubleSide, flatShading: true });
  const bodies = new InstancedMesh(birdBody, matte, total);
  const wings = new InstancedMesh(wing, matte, 2 * total);
  const tips = new InstancedMesh(birdBody, new MeshLambertMaterial({ color: '#485851' }), 2 * total);
  bodies.frustumCulled = wings.frustumCulled = tips.frustumCulled = false;
  scene.add(bodies, wings, tips);
  const bird = new Object3D();
  const transform = new Object3D();
  const place = (mesh, index) => {
    transform.updateMatrix();
    mesh.setMatrixAt(index, transform.matrix.premultiply(bird.matrix));
  };
  return t => {
    for (let i = 0; i < total; i++) {
      const group = Math.floor(i / 3);
      const local = i % 3;
      const angle = group * 2.05 + .42 + t * (.17 + group * .025) - local * .078;
      const radius = (group === 0 ? 30 : group === 1 ? 41 : 22) + local * 1.65;
      bird.position.set(Math.cos(angle) * radius - 1, 5.35 + group * 2.19 + local * .45 + .48 * Math.sin(angle * 2 + i), Math.sin(angle) * radius);
      bird.rotation.set(.07, -angle, -.17);
      bird.updateMatrix();
      transform.position.set(0, 0, 0);
      transform.rotation.set(0, 0, 0);
      transform.scale.set(.17, .135, .36);
      place(bodies, i);
      const flap = Math.sin(t * 7.3 + i * .9) * (.33 + .15 * Math.sin(t * 1.5 + i)) + .12;
      for (const side of [-1, 1]) {
        const index = i * 2 + (side === 1 ? 1 : 0);
        transform.position.set(.08 * side, 0, 0);
        transform.rotation.set(0, 0, flap * side);
        transform.scale.set(side, 1, 1);
        place(wings, index);
        transform.position.set(side * (.08 + Math.cos(flap) * .75), Math.sin(flap) * .75, .055);
        transform.scale.set(.14, .027, .066);
        place(tips, index);
      }
    }
    bodies.instanceMatrix.needsUpdate = wings.instanceMatrix.needsUpdate = tips.instanceMatrix.needsUpdate = true;
  };
}

export function makeHarbor(scene, birdCount = 9) {
  const time = sea(scene);
  const boats = mooredBoats(scene);
  const sail = makeShips(scene);
  const fly = flock(scene, birdCount);
  const move = t => {
    time.value = t;
    for (const { boat, x, z, phase } of boats) {
      boat.position.y = .08 + .1 * Math.sin(t * 1.63 + phase);
      boat.rotation.x = .059 * Math.sin(t * 1.13 + phase);
      boat.rotation.z = .085 * Math.cos(t * 1.38 + phase);
      if (phase) {
        const angle = t * .32 + phase;
        boat.position.x = x + Math.cos(angle) * 2.65;
        boat.position.z = z + Math.sin(angle) * 1.37;
        boat.rotation.y = Math.atan2(-Math.sin(angle) * 2.65, Math.cos(angle) * 1.37);
      }
    }
    sail(t);
    fly(t);
    return boats[1].boat;
  };
  move(0);
  return move;
}
