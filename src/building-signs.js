import { BufferGeometry, CanvasTexture, Float32BufferAttribute, Mesh, MeshBasicMaterial, SRGBColorSpace } from 'three';
import { destinations } from './island.js';

export const buildingTitles = Object.freeze({
  servizi: 'Servizi per il web a Cagliari – Web, SEO, Email, Server, Sicurezza',
  portfolio: 'Portfolio',
  'chi-sono': 'Chi sono - Piero Delfino, Esperto di Web Design',
  contatti: 'Contatti - Piero Delfino Webmaster',
  risorse: 'Risorse utili - Piero Delfino Webmaster',
  osteria: 'Osteria',
  taverna: 'Taverna',
});

export function signTitle(title) {
  return title.split(/ [–-] /, 1)[0];
}

export function signLines(title, measure, width) {
  const lines = [];
  for (const word of title.split(' ')) {
    const line = lines.at(-1);
    if (line && measure(line + ' ' + word) <= width) lines[lines.length - 1] += ' ' + word;
    else lines.push(word);
  }
  return lines;
}

export function signMount({ id, x, z, width, depth }) {
  if (id === 'contatti') return { x, z: z + 1.88, y: 2.35, width: 2.61 };
  return { x, z: z + depth / 2 + .27, y: id === 'osteria' ? 2.48 : 3.02, width: width - .5 };
}

export function makeBuildingSigns(scene) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const positions = [], uvs = [];
  for (const [i, lot] of destinations.entries()) {
    const { x, y, z, width } = signMount(lot);
    const cellX = (i % 2) * 512, cellY = Math.floor(i / 2) * 128;
    ctx.fillStyle = '#113e55';
    ctx.fillRect(cellX, cellY, 512, 128);
    ctx.strokeStyle = '#ffcf58';
    ctx.lineWidth = 5;
    ctx.strokeRect(cellX + 6, cellY + 6, 500, 116);
    const title = signTitle(buildingTitles[lot.id]);
    let size = 64, lines;
    do {
      ctx.font = `bold ${size}px system-ui, sans-serif`;
      lines = signLines(title, line => ctx.measureText(line).width, 476);
      if (lines.length * size * 1.12 <= 108) break;
      size -= 2;
    } while (size > 12);
    ctx.fillStyle = '#fff6d8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lines.forEach((line, index) => ctx.fillText(line, cellX + 256, cellY + 64 + (index - (lines.length - 1) / 2) * size * 1.12));
    const left = x - width / 2, right = x + width / 2, low = y - .31, high = y + .31;
    positions.push(left, low, z, right, low, z, right, high, z, left, low, z, right, high, z, left, high, z);
    const u = (cellX + .5) / 1024, U = (cellX + 511.5) / 1024;
    const v = 1 - (cellY + 127.5) / 512, V = 1 - (cellY + .5) / 512;
    uvs.push(u, v, U, v, U, V, u, v, U, V, u, V);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  scene.add(new Mesh(geometry, new MeshBasicMaterial({ map })));
}
