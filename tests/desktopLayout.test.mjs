import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import postcss from 'postcss';
import ts from 'typescript';
import * as math from '../src/components/home/carouselMath.ts';
import * as featured from '../src/components/home/featuredCarousel.ts';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const home = postcss.parse(read('../src/components/home/HomeView.css'));
const carousel = postcss.parse(read('../src/components/home/DesktopProjectCarousel.css'));
const footer = postcss.parse(read('../src/components/shared/Footer.css'));
const matrix = [[3840, 2160], [3440, 1440], [2560, 1440], [1920, 1080],
  [1536, 864], [1366, 768], [1280, 720], [1279, 720], [1167, 724],
  [1024, 768], [1001, 768], [1000, 768]];

// Evaluate the actual CSS media conditions and numerical size expressions.
// This is a geometry/stylesheet regression check, not a browser layout engine.
function active(node, width, height) {
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (parent.type !== 'atrule' || parent.name !== 'media') continue;
    for (const [, bound, dimension, value] of parent.params.matchAll(/\((min|max)-(width|height):\s*([\d.]+)px\)/g)) {
      const actual = dimension === 'width' ? width : height;
      if (bound === 'min' ? actual < Number(value) : actual > Number(value)) return false;
    }
  }
  return true;
}
function declarations(sheet, selector, width, height) {
  const result = {};
  sheet.walkRules(rule => {
    if (!active(rule, width, height) || !rule.selectors.includes(selector)) return;
    rule.walkDecls(declaration => { result[declaration.prop] = declaration.value; });
  });
  return result;
}
function sizes(width, height) {
  const variables = declarations(home, '.home-view', width, height);
  const value = input => {
    const expression = input.replace(/var\((--[\w-]+)\)/g, (_, name) => `(${value(variables[name])})`)
      .replace(/([\d.]+)(px|rem|vw|svh|vh)/g, (_, number, unit) => Number(number) *
        ({ px: 1, rem: 16, vw: width / 100, svh: height / 100, vh: height / 100 })[unit])
      .replace(/calc\(/g, '(');
    return new Function('clamp', 'min', 'max', `return (${expression})`)(
      (low, preferred, high) => Math.max(low, Math.min(preferred, high)), Math.min, Math.max);
  };
  const size = name => value(variables[name]);
  size.evaluate = value;
  return size;
}

test('all desktop matrix widths have space for both columns without percentage/fixed-child conflicts', () => {
  for (const [width, height] of matrix.filter(([width]) => width > 1000)) {
    const size = sizes(width, height);
    const mainWidth = Math.min(width, 1540);
    const profileColumn = mainWidth - size('--home-project-width') - size('--home-column-gap');
    assert.ok(profileColumn >= size('--home-profile-width'), `${width} x ${height}`);
    assert.ok(size('--home-profile-width') >= size('--home-chat-width'));
    assert.ok(size('--home-chat-width') >= 350);
  }
});

test('reference desktop lengths are preserved and fluid widths do not jump at 1279/1280', () => {
  const reference = sizes(1920, 1080);
  for (const [name, expected] of Object.entries({ '--home-chat-width': 500, '--home-profile-width': 620,
    '--home-project-width': 400, '--home-column-gap': 60.8, '--home-column-min-height': 680 })) {
    assert.ok(Math.abs(reference(name) - expected) < .001, name);
  }
  for (const name of ['--home-chat-width', '--home-profile-width', '--home-project-width', '--home-portrait-left']) {
    assert.ok(Math.abs(sizes(1280, 720)(name) - sizes(1279, 720)(name)) < 1, name);
  }
});

test('compact desktop keeps chat and featured project paint separated without squeezing the portrait', () => {
  for (const [width, height] of matrix.filter(([width]) => width > 1000)) {
    const size = sizes(width, height);
    const cardGrow = size('--home-project-width') * .8 * .05;
    const separation = size('--home-column-gap') + size('--home-content-tail');
    assert.ok(separation >= cardGrow + 24, `${width}: featured card and shadow retain breathing room`);
    if (width <= 1280) {
      assert.ok(size('--home-column-gap') >= 32);
      assert.ok(size('--home-content-tail') >= 16);
    }
  }
});

test('portrait scales within the available column and height, with a bottom anchor and no compact mask', () => {
  for (const [width, height] of [...matrix, [1001, 400]].filter(([width]) => width > 1000)) {
    const size = sizes(width, height);
    const column = Math.min(width, 1540) - size('--home-project-width') - size('--home-column-gap');
    const style = declarations(home, '.home-main .profile-image-layer', width, height);
    const portraitWidth = size.evaluate(style.width.replace('100%', `${column}px`));
    assert.ok(portraitWidth >= 320 && portraitWidth <= 750);
    assert.ok(portraitWidth <= Math.max(320, height * .694445));
    assert.ok(portraitWidth + size('--home-portrait-left') <= column);
    assert.equal(style.bottom, '0');
    assert.ok(!style.top);
    assert.ok(!style['clip-path']);
    if (width === 1920) assert.ok(Math.abs(portraitWidth - 750) < .001);
  }
});

test('three cards, including their bottom edge, fit the stack for the matrix and zoom-like CSS viewports', () => {
  for (const [width, height] of [...matrix, [1001, 450], [1280, 480], [1536, 600], [1167, 400]]) {
    if (width <= 1000) continue;
    const size = sizes(width, height);
    const cardHeight = size('--home-project-width') * .8 * 9 / 16;
    const minimum = math.carouselGeometry(cardHeight, 25.6, 3);
    // Heading line height is an input here; the browser resolves the actual 1lh.
    const stackHeight = Math.max(minimum.height, size('--home-column-min-height') - 32 - size('--home-heading-content-gap'));
    const gap = (stackHeight - 3 * cardHeight) / 2;
    const geometry = math.carouselGeometry(cardHeight, gap, 3);
    assert.ok(gap >= 25.6 - 1e-8);
    assert.ok(Math.abs(2 * geometry.step + cardHeight - stackHeight) < 1e-8);
    assert.ok(stackHeight >= minimum.height - 1e-8);
  }
  assert.deepEqual(math.carouselGeometry(100, 20, 0), { step: 120, height: 0 });
  assert.equal(math.carouselGeometry(100, 20, 2).height, 220);
  assert.equal(math.carouselGeometry(100, 20, 7).height, 340);
});

test('viewport retains natural measured height; hint and footer cannot collapse/cover the stack', () => {
  for (const [width, height] of matrix.filter(([width]) => width > 1000)) {
    const root = declarations(carousel, '.desktop-project-carousel', width, height);
    assert.equal(root.display, 'grid');
    assert.equal(root.flex, 'none');
    const measures = declarations(carousel, '.desktop-project-carousel .carousel-measures', width, height);
    assert.equal(measures.display, 'grid');
    assert.equal(measures['aspect-ratio'], 'auto');
    const controls = declarations(carousel, '.carousel-controls', width, height);
    assert.ok(!controls.position || controls.position === 'static');
    assert.equal(controls['margin-top'], '1.25rem');
    assert.equal(declarations(footer, '.home-view + .footer:not(.footer-mobile)', width, height).position, 'absolute');
    assert.ok(sizes(width, height)('--home-footer-space') >= 64);
    const slot = declarations(home, '.home-main .project-sidebar-slot', width, height);
    assert.equal(slot['overflow-x'], 'clip');
    // The local paint gutter fits half of the 110% Grow overflow on either axis.
    assert.ok(sizes(width, height)('--home-project-paint-space') >= sizes(width, height)('--home-project-width') * .8 * .05);
  }
});

test('desktop stabilization stays above 1000px, and short windows allow natural content growth', () => {
  const mobile = declarations(home, '.home-view', 1000, 768);
  assert.ok(!mobile['--home-chat-width']);
  assert.ok(!declarations(footer, '.home-view + .footer:not(.footer-mobile)', 1000, 768).position);
  const desktop = declarations(home, '.home-view', 1001, 450);
  assert.equal(desktop['min-height'], '100svh');
  assert.ok(!desktop.height);
  assert.ok(!desktop.overflow);
  assert.ok(!declarations(home, '.home-view .about-chat', 1920, 1080)['block-size']);
  assert.ok(declarations(home, '.home-view .about-chat', 1167, 724)['block-size']);
});

test('actual carousel JSX keeps stage and measurement in one viewport, with controls as its sibling', () => {
  const require = createRequire(import.meta.url);
  const { outputText } = ts.transpileModule(read('../src/components/home/DesktopProjectCarousel.tsx'), {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const module = { exports: {} };
  const overrides = { './carouselMath': math, './featuredCarousel': featured,
    './ProjectCard': () => createElement('button', null, 'Project') };
  new Function('require', 'module', 'exports', outputText)(specifier =>
    overrides[specifier] ?? (specifier.endsWith('/i18n/context') ? { useLanguage: () => ({ language: 'de', t: text => text, content: text => text ?? '' }) } : specifier.endsWith('/LanguageSwitch') ? { default: () => null } : specifier.endsWith('.css') ? {} : require(specifier)), module, module.exports);
  const Carousel = module.exports.default;
  for (const count of [0, 1, 2, 3, 7]) {
    const projects = Array.from({ length: count }, (_, id) => ({ id: String(id) }));
    const html = renderToStaticMarkup(createElement(Carousel, { projects, active: true, onProjectClick() {} }));
    assert.ok(html.includes(`data-visible-count="${Math.min(3, count)}"`));
    assert.equal([...html.matchAll(/class="carousel-measure"/g)].length, Math.min(3, count));
    if (count >= 3) assert.match(html, /<\/div><\/div><div class="carousel-controls">/);
  }
});
