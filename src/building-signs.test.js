import test from 'node:test';
import assert from 'node:assert/strict';
import { buildingTitles, signTitle, signLines, signMount } from './building-signs.js';
import { destinations } from './island.js';

test('each destination uses its short page or locale title on a front-facing sign', () => {
  assert.deepEqual(destinations.map(({ id }) => signTitle(buildingTitles[id])), [
    'Servizi per il web a Cagliari',
    'Portfolio', 'Chi sono', 'Contatti', 'Risorse utili', 'Taverna', 'Osteria',
  ]);
  for (const lot of destinations) {
    const title = signTitle(buildingTitles[lot.id]);
    const lines = signLines(title, line => line.length, 25);
    assert.equal(lines.join(' '), title);
    assert.ok(lines.every(line => line.length <= 25));
    const mount = signMount(lot);
    assert.ok(mount.z > lot.z && mount.width > 0 && mount.y <= lot.height);
  }
});

test('sign titles stop at the first spaced dash without splitting hyphenated words', () => {
  assert.equal(signTitle('E-commerce – Prima parte - Seconda parte'), 'E-commerce');
  assert.equal(signTitle('E-commerce - Prima parte – Seconda parte'), 'E-commerce');
  assert.equal(signTitle('E-commerce'), 'E-commerce');
});
