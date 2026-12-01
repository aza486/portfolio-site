import { test } from 'node:test';
import assert from 'node:assert/strict';
import { desktopProjectOrder } from '../src/data/projectOrder.ts';
import { initialFeaturedCenter, featuredOccurrence, canHighlight } from '../src/components/home/featuredCarousel.ts';
import { projectIndex } from '../src/components/home/carouselMath.ts';

const source = 'abcdefg'.split('').map(id => ({ id, featured: id === 'a' || id === 'b' }));

test('desktop keeps all seven projects, normal order, and 2/3 circular gaps; mobile source stays intact', () => {
  const ordered = desktopProjectOrder(source);
  assert.equal(ordered.map(p => p.id).join(''), 'acdbefg');
  assert.equal(source.map(p => p.id).join(''), 'abcdefg');
  assert.equal(new Set(ordered).size, source.length);
  const positions = ordered.flatMap((p, i) => p.featured ? [i] : []);
  assert.deepEqual(positions.map((i, j) => projectIndex(positions[(j + 1) % positions.length] - i - 1, ordered.length)), [2, 3]);
  assert.equal(desktopProjectOrder(source.slice(0, 6)).map(p => p.id).join(''), 'acdbef');
});

test('initial LibreDesk is bottom; first automatic slide highlights it only in the middle', () => {
  const projects = desktopProjectOrder(source);
  const initial = initialFeaturedCenter(projects);
  assert.equal(projects[projectIndex(initial + 1, projects.length)].id, 'a');
  assert.equal(featuredOccurrence(initial, initial, initial, true, true), null);
  assert.equal(featuredOccurrence(initial, initial + 1, initial, true, true), initial + 1);
});

test('subsequent automatic entries highlight once per occurrence, including loop seams', () => {
  const projects = desktopProjectOrder(source);
  const initial = initialFeaturedCenter(projects);
  const highlighted = [];
  for (let step = 0; step < 15; step++) {
    const from = initial + step;
    const occurrence = featuredOccurrence(from, from + 1, initial, step === 0, true);
    if (projects[projectIndex(occurrence, projects.length)].featured) highlighted.push([occurrence, projects[projectIndex(occurrence, projects.length)].id]);
  }
  assert.deepEqual(highlighted.map(([, id]) => id), ['a', 'b', 'a', 'b', 'a']);
  assert.equal(new Set(highlighted.map(([occurrence]) => occurrence)).size, highlighted.length);
});

test('manual moves, reverse moves and cancelled snaps never trigger highlights', () => {
  assert.equal(featuredOccurrence(-1, 0, -1, true, false), null);
  assert.equal(featuredOccurrence(4, 5, -1, false, false), null);
  assert.equal(featuredOccurrence(4, 3, -1, false, true), null);
  assert.equal(featuredOccurrence(4, 4, -1, false, true), null);
  assert.equal(featuredOccurrence(5, 6, -1, false, true), 7);
  assert.equal(initialFeaturedCenter([]), 1);
  assert.equal(initialFeaturedCenter([{ featured: true }]), 1);
});

test('intro, user interaction, reduced motion, mobile and hidden tabs block highlights', () => {
  const idle = { desktop: true, introComplete: true, reduced: false, hidden: false, hovered: false, focused: false, dragging: false, queued: false };
  assert.equal(canHighlight(idle), true);
  for (const field of Object.keys(idle)) {
    assert.equal(canHighlight({ ...idle, [field]: !idle[field] }), false, field);
  }
});
