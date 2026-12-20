import test from 'node:test';
import assert from 'node:assert/strict';
import { buildingTitles, signLines, signMount } from './building-signs.js';
import { destinations } from './island.js';

test('each destination uses its complete page or locale title on a front-facing sign', () => {
  assert.deepEqual(destinations.map(({ id }) => buildingTitles[id]), [
    'Servizi per il web a Cagliari – Web, SEO, Email, Server, Sicurezza',
    'Portfolio', 'Chi sono - Piero Delfino, Esperto di Web Design',
    'Contatti - Piero Delfino Webmaster', 'Risorse utili - Piero Delfino Webmaster', 'Taverna', 'Osteria',
  ]);
  for (const lot of destinations) {
    const lines = signLines(buildingTitles[lot.id], line => line.length, 25);
    assert.equal(lines.join(' '), buildingTitles[lot.id]);
    assert.ok(lines.every(line => line.length <= 25));
    const mount = signMount(lot);
    assert.ok(mount.z > lot.z && mount.width > 0 && mount.y <= lot.height);
  }
});
