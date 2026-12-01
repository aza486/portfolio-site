import { test } from 'node:test';
import assert from 'node:assert/strict';
import { projectIndex, cardPose, snapDirection, carouselEase } from '../src/components/home/carouselMath.ts';

test('loop seams preserve ordered, unique three-card windows in both directions', () => {
  for (const count of [3, 4, 7, 19]) {
    for (let center = -count * 3; center <= count * 3; center++) {
      const indices = [-1, 0, 1].map(offset => projectIndex(center + offset, count));
      assert.equal(new Set(indices).size, 3);
      assert.equal(projectIndex(indices[0] + 1, count), indices[1]);
      assert.equal(projectIndex(indices[1] + 1, count), indices[2]);
    }
  }
  assert.equal(projectIndex(0, 0), 0);
  assert.equal(projectIndex(-1, 1), 0);
});

test('all visible cards stay equally sized and fully opaque throughout navigation', () => {
  for (let i = -100; i <= 100; i++) {
    assert.deepEqual(cardPose(i / 100), { scale: 1, opacity: 1 });
  }
});

test('entering and exiting cards fade and shrink continuously, only outside the visible slots', () => {
  for (let i = 0; i <= 100; i++) {
    const offset = 1 + i / 100;
    assert.deepEqual(cardPose(offset), cardPose(-offset));
    assert.ok(Math.abs(cardPose(offset).opacity - (2 - offset)) < 1e-10);
  }
  assert.equal(cardPose(2).opacity, 0);
  assert.equal(cardPose(2).scale, .92);
  assert.deepEqual(cardPose(-1, false), { scale: 1, opacity: 1 });
  assert.deepEqual(cardPose(1, false), { scale: 1, opacity: 1 });
});

test('snap distinguishes short drags, deliberate distance, flicks and cancellation', () => {
  assert.equal(snapDirection(.1, .1, true), 0);
  assert.equal(snapDirection(.3, 0, false), 1);
  assert.equal(snapDirection(-.3, 0, false), -1);
  assert.equal(snapDirection(.05, -1, true), 1);
  assert.equal(snapDirection(-.05, 1, true), -1);
  assert.equal(snapDirection(.05, -1, false), 0);
  assert.equal(snapDirection(.9, -1, true, true), 0);
});

test('animation easing is bounded, monotonic and reaches both exact endpoints', () => {
  assert.equal(carouselEase(0), 0);
  assert.equal(carouselEase(1), 1);
  let previous = 0;
  for (let i = 1; i <= 100; i++) {
    const current = carouselEase(i / 100);
    assert.ok(current >= previous && current <= 1);
    previous = current;
  }
});
