import {
  BoxGeometry, Color, CylinderGeometry, DoubleSide, InstancedMesh, MeshBasicMaterial, MeshPhongMaterial, Object3D,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { goldBricks } from './adventure.js';
import { groundHeight } from './island.js';

const party = ['#e3000b', '#ffcf00', '#0a6cc4', '#2aa84a', '#ff7a00', '#ffffff'];

function brickShape(width, depth, columns, rows) {
  const pieces = [new BoxGeometry(width, .3, depth)];
  for (let i = 0; i < columns; i++) for (let j = 0; j < rows; j++) {
    pieces.push(new CylinderGeometry(.085, .085, .08, 12)
      .translate(((i + .5) / columns - .5) * width, .19, ((j + .5) / rows - .5) * depth));
  }
  const shape = mergeGeometries(pieces);
  pieces.forEach(piece => piece.dispose());
  return shape;
}

export function makeTreasure(scene) {
  const gold = new InstancedMesh(brickShape(.72, .38, 3, 2),
    new MeshPhongMaterial({ color: '#ffc21a', emissive: '#a35c00', shininess: 120, specular: '#fff0b0' }), goldBricks.length);
  const beams = new InstancedMesh(new CylinderGeometry(.13, .3, 5, 10, 1, true).translate(0, 2.5, 0),
    new MeshBasicMaterial({ color: '#ffd84a', transparent: true, opacity: .3, depthWrite: false, side: DoubleSide, fog: false }), goldBricks.length);
  const total = 96;
  const confetti = new InstancedMesh(brickShape(.36, .36, 2, 2).scale(.55, .55, .55),
    new MeshPhongMaterial({ shininess: 80, specular: '#555555' }), total);
  gold.castShadow = true;
  beams.renderOrder = 2;
  for (const mesh of [gold, beams, confetti]) mesh.frustumCulled = false;
  confetti.count = 0;
  const color = new Color();
  for (let i = 0; i < total; i++) confetti.setColorAt(i, color.set(party[i % party.length]));
  scene.add(gold, beams, confetti);

  const item = new Object3D();
  const bits = [];
  return {
    get busy() { return bits.length > 0; },
    show(time, found) {
      let count = 0;
      goldBricks.forEach(({ x, z }, i) => {
        if (found.has(i)) return;
        const ground = groundHeight(x, z);
        item.rotation.set(0, time * 1.5 + i, 0);
        item.position.set(x, ground + .72 + Math.sin(time * 2.1 + i) * .1, z);
        item.updateMatrix();
        gold.setMatrixAt(count, item.matrix);
        item.position.y = ground;
        item.rotation.y = 0;
        item.updateMatrix();
        beams.setMatrixAt(count++, item.matrix);
      });
      gold.count = beams.count = count;
      gold.instanceMatrix.needsUpdate = beams.instanceMatrix.needsUpdate = true;
    },
    burst(x, y, z, amount) {
      for (let i = 0; i < amount && bits.length < total; i++) {
        const angle = Math.random() * Math.PI * 2, speed = 1 + Math.random() * (amount > 40 ? 4.5 : 2.2);
        bits.push({ x, y: y + .8, z, vx: Math.cos(angle) * speed, vy: 3.5 + Math.random() * (amount > 40 ? 6 : 2.5), vz: Math.sin(angle) * speed,
          spin: Math.random() * 6, life: amount > 40 ? 2.8 : 1.1, floor: y });
      }
    },
    advance(delta) {
      if (!bits.length && !confetti.count) return;
      for (let i = bits.length - 1; i >= 0; i--) {
        const bit = bits[i];
        bit.life -= delta;
        if (bit.life <= 0) { bits.splice(i, 1); continue; }
        bit.vy -= 11 * delta;
        bit.x += bit.vx * delta;
        bit.y += bit.vy * delta;
        bit.z += bit.vz * delta;
        if (bit.y < bit.floor + .08) {
          bit.y = bit.floor + .08;
          bit.vy *= -.42;
          bit.vx *= .6;
          bit.vz *= .6;
        }
      }
      bits.forEach((bit, i) => {
        item.position.set(bit.x, bit.y, bit.z);
        item.rotation.set(bit.life * bit.spin, bit.spin, bit.life * 3);
        item.scale.setScalar(Math.min(1, bit.life * 3));
        item.updateMatrix();
        confetti.setMatrixAt(i, item.matrix);
      });
      item.rotation.set(0, 0, 0);
      item.scale.setScalar(1);
      confetti.count = bits.length;
      confetti.instanceMatrix.needsUpdate = true;
    },
  };
}
