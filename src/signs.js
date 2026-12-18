import { CanvasTexture, Mesh, MeshLambertMaterial, PlaneGeometry, SRGBColorSpace } from 'three';
import { directionsFromPiazza, osteria, signpost, tavern } from './island.js';

function paintSigns() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  const signs = [...directionsFromPiazza.map(({ label }) => label), 'OSTERIA', 'TAVERNA'];
  for (const [i, label] of signs.entries()) for (const side of [0, 1]) {
    ctx.save();
    ctx.translate(side * 512, i * 64);
    const arrow = i < signs.length - 2;
    ctx.beginPath();
    if (arrow) {
      if (side) { ctx.translate(512, 0); ctx.scale(-1, 1); }
      ctx.moveTo(10, 11); ctx.lineTo(445, 11); ctx.lineTo(503, 32);
      ctx.lineTo(445, 53); ctx.lineTo(10, 53);
      ctx.closePath();
      if (side) ctx.setTransform(1, 0, 0, 1, 512, i * 64);
    } else ctx.roundRect(10, 5, 492, 54, 9);
    const tone = arrow ? (i % 2 ? '#725038' : '#5d4634') : label === 'OSTERIA' ? '#45614b' : '#593e38';
    ctx.fillStyle = tone;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#c7a170';
    ctx.stroke();
    if (arrow) {
      ctx.fillStyle = '#a88762';
      ctx.beginPath();
      ctx.arc(side ? 485 : 27, 32, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff0cb';
    ctx.font = arrow ? 'bold 32px Georgia, serif' : 'bold 43px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, arrow ? (side ? 266 : 246) : 256, 33, 393);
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
    const y = 1.15 + i * .285;
    const offset = .034;
    face(i, 0, x + Math.sin(yaw) * offset, y, z + Math.cos(yaw) * offset, width, .405, yaw);
    face(i, 1, x - Math.sin(yaw) * offset, y, z - Math.cos(yaw) * offset, width, .405, yaw + Math.PI);
  });
  const i = directionsFromPiazza.length;
  face(i, 0, osteria.x, 2.98, osteria.z + osteria.depth / 2 + .19, 2.66, .48, 0);
  face(i + 1, 0, tavern.x, 2.89, tavern.z + tavern.depth / 2 + .33, 2.48, .46, 0);
}
