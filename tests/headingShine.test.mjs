import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fadeShine, followShine, textProximity } from '../src/utils/headingShineMath.ts';

const text = [{ left: 100, right: 200, top: 100, bottom: 130 }];

test('proximity uses text bounds and a continuous activation radius', () => {
  assert.equal(textProximity(150, 115, text, 150), 1);
  assert.equal(textProximity(350, 115, text, 150), 0);
  assert.equal(textProximity(351, 115, text, 150), 0);
  assert.equal(textProximity(275, 115, text, 150), .5);
  assert.equal(textProximity(25, 115, text, 150), .5);
  assert.ok(textProximity(349.9, 115, text, 150) < .00001);
  assert.equal(textProximity(150, 115, [], 150), 0);
  assert.equal(textProximity(150, 115, text, 0), 0);
});

test('wrapped lines are separate fragments rather than a large block rectangle', () => {
  const wrapped = [...text, { left: 100, right: 130, top: 140, bottom: 170 }];
  assert.equal(textProximity(120, 155, wrapped, 10), 1);
  assert.equal(textProximity(190, 160, wrapped, 10), 0);
});

test('follow is frame-rate independent and converges exactly to stop the animation', () => {
  const once = followShine(0, 100, 32, 100);
  const twice = followShine(followShine(0, 100, 16, 100), 100, 16, 100);
  assert.ok(Math.abs(once - twice) < 1e-10);
  let value = 0;
  for (let i = 0; i < 100; i++) value = followShine(value, 100, 16, 100);
  assert.equal(value, 100);
  assert.equal(followShine(0, 100, 16, 0), 100);
});

test('fade reaches zero within the configured duration, without overshoot', () => {
  let value = 1;
  for (let i = 0; i < 22; i++) value = fadeShine(value, 0, 16, 350);
  assert.equal(value, 0);
  assert.equal(fadeShine(.1, .2, 100, 350), .2);
  assert.equal(fadeShine(.9, 0, 10, 0), 0);
});
