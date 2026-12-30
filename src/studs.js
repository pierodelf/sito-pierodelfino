import { CircleGeometry, Color, CylinderGeometry, InstancedMesh, MeshPhongMaterial, Object3D } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { pierContains, shoreFraction, terrainHeight, walkable } from './island.js';

export const studDensity = 1.8;

export function covers({ x, z, sx, sz, yaw, round }, px, pz, margin = 0) {
  const dx = px - x, dz = pz - z;
  const sin = Math.sin(yaw), cos = Math.cos(yaw);
  const side = Math.abs(dx * cos - dz * sin), forward = Math.abs(dx * sin + dz * cos);
  if (!round) return side < sx / 2 + margin && forward < sz / 2 + margin;
  return (side / (sx + margin)) ** 2 + (forward / (sz + margin)) ** 2 < 1;
}

export function makeStuds(scene, tiles, low) {
  const reach = low ? 8 : 13;
  const cells = Math.ceil(reach * studDensity);
  const sides = low ? 8 : 12;
  const geometry = mergeGeometries([
    new CylinderGeometry(.158, .165, .1, sides, 1, true).translate(0, .05, 0),
    new CircleGeometry(.158, sides).rotateX(-Math.PI / 2).translate(0, .1, 0),
  ]);
  const mesh = new InstancedMesh(geometry, new MeshPhongMaterial({ shininess: 70, specular: '#3a3a3a' }), Math.ceil(Math.PI * (cells + 1) ** 2));
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  scene.add(mesh);
  const shades = ['#6baa40', '#7bb547', '#ebcc79'].map(color => new Color(color));
  const seen = new Map();
  function shade(i, j) {
    const key = i * 4096 + j;
    let value = seen.get(key);
    if (value !== undefined) return value;
    const x = (i + .5) / studDensity, z = (j + .5) / studDensity;
    const band = shoreFraction(x, z);
    const free = band < .9 && terrainHeight(x, z) < .015 && walkable(x, z) && !pierContains(x, z, -.3) &&
      !tiles.some(tile => covers(tile, x, z, .13));
    value = !free ? -1 : band < .473 ? 0 : band < .86 ? 1 : 2;
    seen.set(key, value);
    return value;
  }
  const item = new Object3D();
  let lastX = Infinity, lastZ = Infinity;
  return (x, z) => {
    if (Math.hypot(x - lastX, z - lastZ) < .2) return;
    lastX = x;
    lastZ = z;
    const ci = Math.floor(x * studDensity), cj = Math.floor(z * studDensity);
    let count = 0;
    for (let i = ci - cells; i <= ci + cells; i++) {
      for (let j = cj - cells; j <= cj + cells; j++) {
        const px = (i + .5) / studDensity, pz = (j + .5) / studDensity;
        const rise = Math.min(1, (reach - Math.hypot(px - x, pz - z)) / 2.5);
        if (rise <= 0) continue;
        const color = shade(i, j);
        if (color < 0) continue;
        item.position.set(px, 0, pz);
        item.scale.y = rise;
        item.updateMatrix();
        mesh.setMatrixAt(count, item.matrix);
        mesh.setColorAt(count++, shades[color]);
      }
    }
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  };
}
