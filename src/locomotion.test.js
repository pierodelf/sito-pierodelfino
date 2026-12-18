import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { hinge, stepFoot, stride } from './locomotion.js';

test('the boot travels backward by exactly the actor displacement during stance', () => {
  const before = [], after = [], swing = [];
  stepFoot(stride * .05, 0, 1, before);
  stepFoot(stride * .45, 0, 1, after);
  stepFoot(stride * .79, 0, 1, swing);
  assert.ok(Math.abs(before[2] - after[2] - stride * .4) < 1e-9);
  assert.equal(before[1], after[1]);
  assert.ok(swing[1] > after[1]);
  stepFoot(stride * .79, 0, 0, after);
  assert.equal(after[1], before[1]);
  assert.equal(Math.abs(after[2]), 0);
});

test('two-bone hinges preserve segment lengths and respect the bend direction', () => {
  const joint = [], tip = [];
  const distance = (a, b) => Math.hypot(...a.map((value, i) => value - b[i]));
  for (const goal of [[0, -.67, .08], [.15, -1.2, .05], [0, -.75, -.2]]) {
    hinge([0, 0, 0], goal, [0, -.3, 1], .447, .436, joint, tip);
    assert.ok(Math.abs(distance(joint, [0, 0, 0]) - .447) < 1e-9);
    assert.ok(Math.abs(distance(joint, tip) - .436) < 1e-9);
    assert.ok(joint[2] > tip[2] / 2);
  }
});
