import {
  BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Frustum, InstancedMesh, Matrix4, MeshLambertMaterial,
  Object3D, ShaderMaterial, Sphere, Vector3,
} from 'three';
import { seaLevel, waveHeight } from './harbor.js';
import { coastPoint } from './island.js';

export const sharkRoutes = [
  { ...coastPoint(-1.88, 1.26), rx: 5.7, rz: 3.2, phase: 1.6, speed: .44 },
  { ...coastPoint(-1.88, 1.26), rx: 7.3, rz: 4.6, phase: 4.7, speed: .35 },
  { ...coastPoint(-.65, 1.28), rx: 4.2, rz: 3.5, phase: 2.2, speed: .53 },
  { ...coastPoint(2.25, 1.30), rx: 5.4, rz: 3.1, phase: .7, speed: .41 },
];

export function swim(route, time, out) {
  const phase = time * route.speed + route.phase;
  const a = phase + .22 * Math.sin(phase * 2);
  out.x = route.x + route.rx * Math.cos(a);
  out.z = route.z + route.rz * Math.sin(a);
  out.yaw = Math.atan2(-route.rx * Math.sin(a), route.rz * Math.cos(a));
  const rise = Math.max(0, Math.sin(phase * 2 + .2)) ** 7;
  out.y = seaLevel - .68 + rise * .32;
}

function model(build) {
  const positions = [], colors = [], normals = [];
  const a = new Vector3(), b = new Vector3(), c = new Vector3();
  const tri = (shade, ...points) => {
    const color = new Color(shade);
    a.fromArray(points[0]); b.fromArray(points[1]); c.fromArray(points[2]);
    const normal = b.sub(a).cross(c.sub(a)).normalize();
    for (const point of points) {
      positions.push(point[0], point[1], point[2]);
      if (point.length > 3) normals.push(point[3], point[4], point[5]);
      else normals.push(normal.x, normal.y, normal.z);
      colors.push(color.r, color.g, color.b);
    }
  };
  build(tri);
  const mesh = new BufferGeometry();
  mesh.setAttribute('position', new Float32BufferAttribute(positions, 3));
  mesh.setAttribute('color', new Float32BufferAttribute(colors, 3));
  mesh.setAttribute('normal', new Float32BufferAttribute(normals, 3));
  return mesh;
}

const slate = '#53616b', flank = '#78868c', belly = '#d2d9d3';
function sharkBody(near) {
  return model(tri => {
    const segments = near ? 16 : 8;
    const profile = [[-1.31, .048, .063], [-1.02, .085, .10], [-.68, .17, .145], [-.30, .266, .22],
      [.15, .334, .277], [.50, .325, .253], [.76, .269, .195], [.99, .202, .128],
      [1.19, .117, .069], [1.34, .028, .027], [1.39, 0, 0]];
    const rings = profile.map(([z, x, y], i) => {
      const prev = profile[Math.max(0, i - 1)], next = profile[Math.min(profile.length - 1, i + 1)];
      const taper = (prev[1] - next[1]) / (next[0] - prev[0]);
      return Array.from({ length: segments }, (_, j) => {
        const phi = Math.PI * 2 * j / segments;
        const cos = Math.cos(phi), sin = Math.sin(phi);
        return [sin * x, cos * y - .035, z, sin, cos, taper];
      });
    });
    for (let i = 1; i < rings.length; i++) for (let j = 0; j < segments; j++) {
      const a = rings[i - 1], b = rings[i], k = (j + 1) % segments;
      const top = Math.cos((j + .5) * Math.PI * 2 / segments);
      const color = top > .35 ? slate : top < -.18 ? belly : flank;
      tri(color, a[j], b[j], b[k]);
      tri(color, a[j], b[k], a[k]);
    }
    const fin = (rim, ridge, color = slate) => {
      for (let i = 0; i < rim.length; i++) tri(color, ridge, rim[i], rim[(i + 1) % rim.length]);
    };
    for (const s of [-1, 1]) {
      fin([[0, .19, .45], [0, .52, .14], [0, .72, -.23], [0, .56, -.21], [0, .27, -.36], [0, .16, -.57]],
        [s * .065, .33, -.08]);
      fin([[0, .073, -.63], [0, .23, -.82], [0, .14, -.93], [0, .056, -1.06]], [s * .027, .10, -.87]);
      fin([[0, .025, -1.20], [0, .47, -1.64], [0, .63, -1.92], [0, .34, -1.78],
        [0, .045, -1.58], [0, -.23, -1.83], [0, -.40, -1.91], [0, -.27, -1.58], [0, -.052, -1.24]],
      [s * .058, .014, -1.43]);
      const wing = [[s * .268, -.128, .5], [s * .53, -.20, .16], [s * .89, -.31, -.46],
        [s * .59, -.29, -.37], [s * .228, -.17, -.22]];
      fin(wing, [s * .51, -.213, -.05], '#596872');
      fin(wing, [s * .51, -.251, -.05], belly);
      if (!near) continue;
      for (let i = 0; i < 5; i++) {
        const z = .67 - i * .055, x = s * (.306 + i * .006);
        tri('#34474e', [x, .045, z], [x - s * .012, -.051, z - .021], [x + s * .002, -.119, z - .049]);
      }
      tri('#26373f', [s * .215, .044, .99], [s * .225, .025, 1.052], [s * .234, .007, .985]);
    }
  });
}
const body = sharkBody(true);
const distantBody = sharkBody(false);
const wake = model(tri => {
  for (const s of [-1, 1]) {
    tri('#a1c9b9', [s * .076, 0, .06], [s * .86, 0, -1.86], [s * .35, 0, -.60]);
    tri('#bcdbca', [s * .14, 0, -.31], [s * .38, 0, -.93], [s * .50, 0, -1.77]);
  }
});

export function makeSharks(scene, population = sharkRoutes.length) {
  const routes = sharkRoutes.slice(0, population);
  const phase = { value: 0 };
  const skin = new ShaderMaterial({
    uniforms: { t: phase, waterTint: { value: new Color('#448a91') } },
    side: DoubleSide,
    vertexColors: true,
    vertexShader: `
      uniform float t;
      varying vec3 vShade, vNormal, vWorld;
      void main() {
        float clock = t * 5.4 + instanceMatrix[3].x * .14;
        float bend = clamp((.72 - position.z) * .375, 0., 1.);
        float wave = clock + position.z * 2.2;
        vec3 p = position;
        p.x += .31 * bend * bend * sin(wave);
        vec3 n = normal;
        n.z -= .68 * bend * bend * cos(wave) * n.x;
        vec4 world = modelMatrix * instanceMatrix * vec4(p, 1.);
        vShade = color;
        vNormal = mat3(modelMatrix * instanceMatrix) * n;
        vWorld = world.xyz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: `
      uniform float t;
      uniform vec3 waterTint;
      varying vec3 vShade, vNormal, vWorld;
      ${waveHeight}
      void main() {
        float depth = ${seaLevel} + waveHeight(vWorld.xz, t) - vWorld.y;
        float lit = .54 + .60 * abs(dot(normalize(vNormal), normalize(vec3(-.35, .9, .2))));
        float tint = depth > 0. ? .24 + .67 * smoothstep(0., 1.6, depth) : 0.;
        gl_FragColor = vec4(mix(vShade * lit, waterTint, tint), 1.);
        #include <colorspace_fragment>
      }`,
  });
  const foam = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide });
  const [bodies, distant, wakes] = [body, distantBody, wake].map((shape, i) => {
    const mesh = new InstancedMesh(shape.clone(), i === 2 ? foam : skin, routes.length);
    mesh.count = 0;
    mesh.frustumCulled = false;
    mesh.matrixAutoUpdate = false;
    mesh.renderOrder = 2;
    scene.add(mesh);
    return mesh;
  });
  const frustum = new Frustum(), projection = new Matrix4(), bounds = new Sphere(new Vector3(), 2.3);
  const pose = { x: 0, y: 0, z: 0, yaw: 0 };
  const transform = new Object3D();
  function place(mesh, x, y, z, yaw, scale) {
    transform.position.set(x, y, z);
    transform.rotation.y = yaw;
    transform.scale.set(scale, 1, scale);
    transform.updateMatrix();
    mesh.setMatrixAt(mesh.count++, transform.matrix);
  }
  return (time, camera) => {
    bodies.count = distant.count = wakes.count = 0;
    phase.value = time;
    let projected = false;
    for (const route of routes) {
      bounds.center.set(route.x, 0, route.z);
      bounds.radius = Math.max(route.rx, route.rz) + 2.5;
      if (camera.position.distanceToSquared(bounds.center) > 70 ** 2) continue;
      if (!projected) {
        camera.updateMatrixWorld();
        frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
        projected = true;
      }
      if (!frustum.intersectsSphere(bounds)) continue;
      swim(route, time, pose);
      bounds.center.set(pose.x, 0, pose.z);
      bounds.radius = 2.5;
      const distance = camera.position.distanceToSquared(bounds.center);
      if (distance > 62 ** 2 || !frustum.intersectsSphere(bounds)) continue;
      const sin = Math.sin(pose.yaw), cos = Math.cos(pose.yaw);
      place(distance < 27 ** 2 ? bodies : distant, pose.x, pose.y, pose.z, pose.yaw, 1);
      const water = seaLevel + .036 * Math.sin(pose.x * .62 + pose.z * .28 - time * 1.42)
        + .025 * Math.sin(pose.z * 1.06 - pose.x * .20 - time * 1.07);
      place(wakes, pose.x - .18 * sin, Math.max(-.13, water + .035), pose.z - .18 * cos, pose.yaw, .90 + .11 * Math.sin(time * 4 + route.phase));
    }
    if (bodies.count) bodies.instanceMatrix.needsUpdate = true;
    if (distant.count) distant.instanceMatrix.needsUpdate = true;
    if (wakes.count) wakes.instanceMatrix.needsUpdate = true;
  };
}
