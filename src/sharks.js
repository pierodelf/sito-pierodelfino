import {
  BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Frustum, InstancedMesh, Matrix4, MeshLambertMaterial,
  Object3D, Sphere, Vector3,
} from 'three';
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
  out.y = -.64 + rise * .78;
  out.sway = .38 * Math.sin(time * 5.4 + route.phase);
}

function model(build) {
  const positions = [], colors = [];
  const tri = (shade, ...points) => {
    const color = new Color(shade);
    for (const point of points) {
      positions.push(...point);
      colors.push(color.r, color.g, color.b);
    }
  };
  build(tri);
  const mesh = new BufferGeometry();
  mesh.setAttribute('position', new Float32BufferAttribute(positions, 3));
  mesh.setAttribute('color', new Float32BufferAttribute(colors, 3));
  mesh.computeVertexNormals();
  return mesh;
}

const slate = '#40565b';
const body = model(tri => {
  const rings = [[-1.23, .095, .08], [-.65, .24, .18], [.17, .35, .25], [.81, .25, .16], [1.35, .015, .024]]
    .map(([z, x, y]) => [[0, y, z], [x, 0, z], [0, -y * .74, z], [-x, 0, z]]);
  for (let i = 1; i < rings.length; i++) for (let j = 0; j < 4; j++) {
    const a = rings[i - 1], b = rings[i], k = (j + 1) % 4;
    const c = j === 0 || j === 3 ? slate : '#809e96';
    tri(c, a[j], b[j], b[k]);
    tri(c, a[j], b[k], a[k]);
  }
  for (const s of [-1, 1]) {
    tri(slate, [s * .03, .17, .51], [s * .035, .75, -.12], [s * .04, .19, -.58]);
    tri('#4a686b', [s * .17, -.08, .35], [s * .83, -.16, -.49], [s * .12, -.13, -.46]);
  }
});
const tail = model(tri => {
  for (const s of [-1, 1]) {
    tri(slate, [s * .055, 0, .13], [s * .037, .49, -.49], [s * .02, .05, -.29]);
    tri('#547276', [s * .055, 0, .13], [s * .02, .05, -.29], [s * .03, -.39, -.57]);
  }
});
const wake = model(tri => {
  for (const s of [-1, 1]) {
    tri('#a1c9b9', [s * .076, 0, .06], [s * .86, 0, -1.86], [s * .35, 0, -.60]);
    tri('#bcdbca', [s * .14, 0, -.31], [s * .38, 0, -.93], [s * .50, 0, -1.77]);
  }
});

export function makeSharks(scene) {
  const material = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide });
  const [bodies, tails, wakes] = [body, tail, wake].map(shape => {
    const mesh = new InstancedMesh(shape.clone(), material, sharkRoutes.length);
    mesh.count = 0;
    mesh.frustumCulled = false;
    mesh.matrixAutoUpdate = false;
    scene.add(mesh);
    return mesh;
  });
  const frustum = new Frustum(), projection = new Matrix4(), bounds = new Sphere(new Vector3(), 2.3);
  const pose = { x: 0, y: 0, z: 0, yaw: 0, sway: 0 };
  const transform = new Object3D();
  function place(mesh, x, y, z, yaw, scale) {
    transform.position.set(x, y, z);
    transform.rotation.y = yaw;
    transform.scale.set(scale, 1, scale);
    transform.updateMatrix();
    mesh.setMatrixAt(mesh.count++, transform.matrix);
  }
  return (time, camera) => {
    bodies.count = tails.count = wakes.count = 0;
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    for (const route of sharkRoutes) {
      bounds.center.set(route.x, 0, route.z);
      bounds.radius = Math.max(route.rx, route.rz) + 2.5;
      if (camera.position.distanceToSquared(bounds.center) > 70 ** 2 || !frustum.intersectsSphere(bounds)) continue;
      swim(route, time, pose);
      bounds.center.set(pose.x, 0, pose.z);
      bounds.radius = 2.5;
      if (camera.position.distanceToSquared(bounds.center) > 62 ** 2 || !frustum.intersectsSphere(bounds)) continue;
      const sin = Math.sin(pose.yaw), cos = Math.cos(pose.yaw);
      place(bodies, pose.x, pose.y, pose.z, pose.yaw, 1);
      place(tails, pose.x - 1.22 * sin, pose.y, pose.z - 1.22 * cos, pose.yaw + pose.sway, 1);
      const water = -.19 + .036 * Math.sin(pose.x * .62 + pose.z * .28 - time * 1.42)
        + .025 * Math.sin(pose.z * 1.06 - pose.x * .20 - time * 1.07);
      place(wakes, pose.x - .18 * sin, Math.max(-.13, water + .035), pose.z - .18 * cos, pose.yaw, .90 + .11 * Math.sin(time * 4 + route.phase));
    }
    if (bodies.count) bodies.instanceMatrix.needsUpdate = tails.instanceMatrix.needsUpdate = wakes.instanceMatrix.needsUpdate = true;
  };
}
