import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { bindSceneLabels, clearLabels } from './labels.js';

function setup(getStorage) {
  const scene = new EventTarget(), button = new EventTarget(), markers = {};
  const attributes = new Map();
  button.setAttribute = (name, value) => attributes.set(name, value);
  bindSceneLabels(scene, button, markers, getStorage);
  return { scene, button, markers, pressed: () => attributes.get('aria-pressed') };
}

function keydown(scene, key, options) {
  const event = Object.assign(new Event('keydown', { cancelable: true }), { key, ...options });
  return scene.dispatchEvent(event);
}

test('the labels button starts on, hides only the markers, and restores the saved choice', () => {
  const values = new Map();
  const store = () => ({ getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) });
  const view = setup(store);
  assert.equal(view.markers.hidden, false);
  assert.equal(view.pressed(), 'true');
  view.button.dispatchEvent(new Event('click'));
  assert.equal(view.markers.hidden, true);
  assert.equal(view.pressed(), 'false');
  const restored = setup(store);
  assert.equal(restored.markers.hidden, true);
  assert.equal(restored.pressed(), 'false');
  restored.button.dispatchEvent(new Event('click'));
  assert.equal(setup(store).markers.hidden, false);
});

test('the scene shortcut ignores modified and repeated keys and works without storage', () => {
  const { scene, markers, pressed } = setup(() => { throw new Error('Storage unavailable'); });
  assert.equal(keydown(scene, 'l', { ctrlKey: true }), true);
  assert.equal(keydown(scene, 'l', { repeat: true }), true);
  assert.equal(keydown(scene, 'p'), true);
  assert.equal(markers.hidden, false);
  assert.equal(keydown(scene, 'L'), false);
  assert.equal(markers.hidden, true);
  assert.equal(pressed(), 'false');
});

test('page labels win over overlapping and distant places', () => {
  const page = { visible: true, zone: false, gap: 40, label: 'Risorse', x: 100, y: 50 };
  const behind = { visible: true, zone: true, gap: 10, label: 'Cala del relitto', x: 130, y: 60 };
  const clear = { visible: true, zone: true, gap: 12, label: 'Piazza', x: 400, y: 60 };
  const distant = { visible: true, zone: true, gap: 80, label: 'Mulino', x: 700, y: 60 };
  const hidden = { visible: false, zone: false, gap: 1, label: 'Contatti', x: 900, y: 60 };
  assert.deepEqual([...clearLabels([behind, page, clear, distant, hidden])], [page, clear]);
});
