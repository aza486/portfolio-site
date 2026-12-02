import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import postcss from 'postcss';
import { portfolioLayout } from '../src/components/portfolio/portfolioLayout.ts';
import { readDesktopScale } from '../src/utils/desktopScale.ts';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const sheet = postcss.parse(read('src/styles/largeScreen.css'));
function declarations(selector, width, height) {
  const result = {};
  sheet.walkRules(rule => {
    if (!rule.selectors.includes(selector)) return;
    for (let parent = rule.parent; parent; parent = parent.parent) {
      if (parent.type !== 'atrule' || parent.name !== 'media') continue;
      for (const [, bound, dimension, value] of parent.params.matchAll(/\((min|max)-(width|height):\s*([\d.]+)px\)/g)) {
        const actual = dimension === 'width' ? width : height;
        if (bound === 'min' ? actual < Number(value) : actual > Number(value)) return;
      }
    }
    rule.walkDecls(({ prop, value }) => { result[prop] = value; });
  });
  return result;
}
function geometry(width, height) {
  const root = declarations(':root', width, height);
  const variables = { ...root, ...declarations('.home-view', width, height) };
  const evaluate = (input, rem = 16) => {
    const expression = input.replace(/var\((--[\w-]+)\)/g, (_, name) => `(${evaluate(variables[name], rem)})`)
      .replace(/([\d.]+)(vw|svh|dvh|vh|rem|px)/g, (_, number, unit) => Number(number) * ({ vw: width / 100, svh: height / 100, dvh: height / 100, vh: height / 100, rem, px: 1 })[unit])
      .replace(/calc\(/g, '(');
    return new Function('clamp', 'min', 'max', `return (${expression})`)((a, b, c) => Math.max(a, Math.min(b, c)), Math.min, Math.max);
  };
  const font = evaluate(root['font-size']);
  return { scale: font / 16, size: name => evaluate(variables[name], font), value: input => evaluate(input, font) };
}
const matrix = [[1920,1080], [2048,1152], [2304,1296], [2560,1440], [2560,1080],
  [3200,1800], [3440,1440], [3840,2160], [5120,1440]];

test('one continuous CSS scale follows both viewport axes, including ultrawide and intermediate sizes', () => {
  for (const [width, height] of [...matrix, [2559,1439], [2561,1441], [3839,2159], [3841,2161], [3840,800], [1920,600]]) {
    const { scale } = geometry(width, height);
    assert.ok(Math.abs(scale - Math.max(1, Math.min(width / 1920, height / 1080))) < 1e-8, `${width} x ${height}`);
  }
  assert.equal(geometry(3840,2160).scale, 2);
  assert.equal(geometry(5120,1440).scale, 4 / 3);
  assert.equal(geometry(2560,1080).scale, 1);
  assert.equal(geometry(7680,4320).scale, 3, 'configurable upper bound');
  for (const [width,height] of [[360,640], [1000,1180], [1001,768], [1536,864], [1919,1080]]) {
    assert.deepEqual(declarations(':root', width, height), {});
    assert.deepEqual(declarations('.home-view', width, height), {});
  }
  assert.equal(geometry(1920,800).size('--home-column-min-height'), 400);
  assert.equal(geometry(1920,600).size('--home-column-min-height'), 200);
});

test('FHD proportions remain invariant for the home columns, headings, portrait and controls', () => {
  for (const [width, height] of matrix) {
    const { scale, size, value } = geometry(width, height);
    for (const [token, reference] of Object.entries({ '--home-chat-width':500, '--home-profile-width':620,
      '--home-project-width':400, '--home-column-gap':60.8, '--home-column-min-height':680, '--home-portrait-left':-208 })) {
      assert.ok(Math.abs(size(token) / scale - reference) < 1e-8, token);
    }
    const mainWidth = value('96.25rem');
    assert.ok(mainWidth <= width);
    assert.ok(Math.abs((mainWidth - value('15.625rem')) / size('--fs-hero') - 1290 / 56) < 1e-8,
      'text width/font ratio cannot introduce an additional hero line break');
    assert.ok(value('46.875rem') <= height * .694445);
    assert.equal(declarations('.home-main .profile-image-layer', width, height).width.includes('69.444444svh'), true);
    assert.equal(value(declarations('.tech-ring', width, height).width), 60 * scale);
    assert.equal(value(declarations('.carousel-controls svg', width, height).width), 17 * scale);
  }
});

test('project split-scroll geometry scales without losing its measured gallery minimum or caption space', () => {
  for (const [width, height] of matrix) {
    const { scale } = geometry(width, height);
    const available = { width: Math.min(1500 * scale, width - 80 * scale) - 83.2 * scale,
      height: height - 212 * scale, gap:44.8 * scale, galleryChrome:94 * scale,
      sidebarMinimum:340 * scale, galleryMinimum:320 * scale };
    const layout = portfolioLayout(available);
    assert.equal(layout.mode, 'split');
    assert.ok(layout.galleryWidth * 9 / 16 + available.galleryChrome <= available.height);
    const unscaled = portfolioLayout(Object.fromEntries(Object.entries(available).map(([name,value]) => [name,value / scale])));
    assert.ok(Math.abs(layout.galleryWidth / scale - unscaled.galleryWidth) < 1e-8);
  }
});

test('interaction scale reads resolved CSS pixels and never devicePixelRatio or physical screen dimensions', () => {
  const saved = ['document','getComputedStyle'].map(key => [key, Object.getOwnPropertyDescriptor(globalThis,key)]);
  let reference = '', fontSize = '16px';
  try {
    globalThis.document = { documentElement: {} };
    globalThis.getComputedStyle = () => ({ getPropertyValue: () => reference, fontSize });
    assert.equal(readDesktopScale(), 1);
    reference = '16'; fontSize = '32px';
    assert.equal(readDesktopScale(), 2);
    fontSize = '21.333333333px';
    assert.ok(Math.abs(readDesktopScale() - 4/3) < 1e-8);
    assert.doesNotMatch(read('src/utils/desktopScale.ts'), /devicePixelRatio|screen\./);
    assert.doesNotMatch(sheet.toString(), /transform\s*:|\bzoom\s*:/);
    const main = read('src/main.tsx');
    assert.ok(main.indexOf('global.css') < main.indexOf('largeScreen.css'));
  } finally {
    for (const [key,descriptor] of saved) {
      if (descriptor) Object.defineProperty(globalThis,key,descriptor); else delete globalThis[key];
    }
  }
});
