import { CanvasTexture, Mesh, MeshLambertMaterial, PlaneGeometry, SRGBColorSpace } from 'three';
import { directionsFromPiazza, signpost } from './island.js';

function paintSigns() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  for (const [i, { label }] of directionsFromPiazza.entries()) for (const side of [0, 1]) {
    ctx.save();
    ctx.translate(side * 512, i * 64);
    ctx.beginPath();
    if (side) { ctx.translate(512, 0); ctx.scale(-1, 1); }
    ctx.moveTo(10, 11); ctx.lineTo(445, 11); ctx.lineTo(503, 32);
    ctx.lineTo(445, 53); ctx.lineTo(10, 53);
    ctx.closePath();
    if (side) ctx.setTransform(1, 0, 0, 1, 512, i * 64);
    ctx.fillStyle = i % 2 ? '#725038' : '#5d4634';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#c7a170';
    ctx.stroke();
    ctx.fillStyle = '#a88762';
    ctx.beginPath();
    ctx.arc(side ? 485 : 27, 32, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff0cb';
    ctx.font = 'bold 32px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, side ? 266 : 246, 33, 393);
    ctx.restore();
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function makeSigns(scene) {
  const texture = paintSigns();
  const material = new MeshLambertMaterial({ map: texture, alphaTest: .42 });
  function face(i, side, x, y, z, width, height, yaw) {
    const geometry = new PlaneGeometry(width, height);
    const uv = geometry.attributes.uv;
    for (let j = 0; j < uv.count; j++) uv.setXY(j, (side + uv.getX(j)) / 2, 1 - (i + 1 - uv.getY(j)) / 16);
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.rotation.y = yaw;
    scene.add(mesh);
  }
  directionsFromPiazza.forEach(({ angle }, i) => {
    const yaw = angle - Math.PI / 2;
    const width = i < 5 ? 1.96 : 2.48;
    const x = signpost.x + Math.sin(angle) * (width / 2 + .04);
    const z = signpost.z + Math.cos(angle) * (width / 2 + .04);
    const y = .95 + i * .247;
    const offset = .034;
    face(i, 0, x + Math.sin(yaw) * offset, y, z + Math.cos(yaw) * offset, width, .405, yaw);
    face(i, 1, x - Math.sin(yaw) * offset, y, z - Math.cos(yaw) * offset, width, .405, yaw + Math.PI);
  });
}
