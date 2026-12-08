import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';
import postcss from 'postcss';
import { portfolioLayout } from '../src/components/portfolio/portfolioLayout.ts';

const require = createRequire(import.meta.url);
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
function load(path, imports) {
  const { outputText } = ts.transpileModule(read(path), {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const module = { exports: {} };
  new Function('require', 'module', 'exports', outputText)(specifier =>
    Object.hasOwn(imports, specifier) ? imports[specifier] : specifier.endsWith('/i18n/useSwiperAccessibility') ? { useSwiperAccessibility: () => ({}) } : specifier.endsWith('/i18n/context') ? { useLanguage: () => ({ language: 'de', t: text => text, content: text => text ?? '' }) } : specifier.endsWith('/LanguageSwitch') ? { default: () => null } : specifier.endsWith('.css') ? {} : require(specifier), module, module.exports);
  return module.exports;
}
const space = (width, height, galleryChrome = 94) => ({
  width: Math.min(1500, width - 80) - 83.2,
  height: height - 80 - 2 * 66,
  gap: 44.8, galleryChrome, sidebarMinimum: 340, galleryMinimum: 320,
});

test('requested regular desktop matrix keeps the whole gallery visible beside the independent text scroller', () => {
  for (const [width, height] of [[1920, 1080], [1536, 864], [1366, 768], [1280, 720], [1167, 724], [1024, 768]]) {
    const available = space(width, height);
    const layout = portfolioLayout(available);
    assert.equal(layout.mode, 'split', `${width} x ${height}`);
    assert.ok(layout.galleryWidth >= 320);
    assert.ok(layout.galleryWidth * 9 / 16 + available.galleryChrome <= available.height + 1e-8);
  }
});

test('gallery shrinks proportionally before fallback; short/wide and tall/narrow windows both fall back', () => {
  const normal = portfolioLayout(space(1920, 1080));
  const shorter = portfolioLayout(space(1920, 578));
  assert.equal(shorter.mode, 'split');
  assert.ok(shorter.galleryWidth < normal.galleryWidth);
  assert.equal(portfolioLayout(space(1920, 400)).mode, 'shared');
  assert.equal(portfolioLayout({ ...space(1920, 1080), width: 650 }).mode, 'shared');
  assert.equal(portfolioLayout(space(1920, 1080, 1000)).mode, 'shared', 'long captions/indicator rows must stay reachable');
  assert.equal(portfolioLayout(space(1920, 1080, 90)).mode, 'split', 'switching back restores the regular mode');
});

test('layout observer responds to window/chrome sizes without repeated writes and cleans up', () => {
  let resize;
  let cleanup;
  let disconnected = false;
  let writes = 0;
  const variables = new Map();
  const element = {
    clientWidth: 1500, clientHeight: 934, dataset: {},
    getAttribute() { return this.dataset.scrollMode; },
    setAttribute(_name, value) { this.dataset.scrollMode = value; },
    removeAttribute() { delete this.dataset.scrollMode; },
    style: { getPropertyValue: key => variables.get(key) ?? '', setProperty: (key, value) => { writes++; variables.set(key, value); }, removeProperty: key => variables.delete(key) },
  };
  let chrome = 90;
  const probe = { get offsetHeight() { return chrome; } };
  const availableSpace = { clientHeight: 826 };
  const originals = ['ResizeObserver', 'getComputedStyle'].map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]);
  try {
    globalThis.ResizeObserver = class { constructor(callback) { resize = callback; } observe() {} disconnect() { disconnected = true; } };
    globalThis.getComputedStyle = () => ({ getPropertyValue: key => ({
      'padding-left': '41.6px', 'padding-right': '41.6px', 'padding-top': '0px', 'padding-bottom': '41.6px',
      'column-gap': '44.8px', '--portfolio-sidebar-min': '340px', '--portfolio-gallery-min': '320px',
    })[key] });
    const { usePortfolioLayout } = load('src/hooks/usePortfolioLayout.ts', {
      react: { useLayoutEffect: effect => { cleanup = effect(); } },
      '../components/portfolio/portfolioLayout': { portfolioLayout },
    });
    usePortfolioLayout({ current: element }, { current: probe }, { current: availableSpace });
    assert.equal(element.dataset.scrollMode, 'split');
    resize();
    assert.equal(writes, 2, 'same dimensions do not cause layout feedback');
    // The compact modal's current height must not feed back into its budget.
    element.clientHeight = 200;
    resize();
    assert.equal(element.dataset.scrollMode, 'split');
    assert.equal(writes, 2);
    availableSpace.clientHeight = 200;
    resize();
    assert.equal(element.dataset.scrollMode, 'shared');
    availableSpace.clientHeight = 826;
    chrome = 1000;
    resize();
    assert.equal(element.dataset.scrollMode, 'shared');
    chrome = 90;
    resize();
    assert.equal(element.dataset.scrollMode, 'split');
    // Resolved probe widths take precedence over raw rem/calc custom properties.
    availableSpace.clientWidth = 680;
    probe.offsetWidth = 640;
    resize();
    assert.ok(Math.abs(parseFloat(variables.get('--portfolio-gallery-width')) - 692) < 1);
    probe.offsetWidth = 800;
    resize();
    assert.equal(element.dataset.scrollMode, 'shared');
    cleanup();
    assert.ok(disconnected);
    assert.equal(element.dataset.scrollMode, undefined);
    assert.equal(variables.size, 0);
  } finally {
    for (const [key, descriptor] of originals) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});

test('real project markup keeps long content and CTA together; project keys reset gallery and scroll DOM', () => {
  const Portfolio = load('src/components/portfolio/PortfolioView.tsx', {
    '../../hooks/usePortfolioLayout': { usePortfolioLayout() {} },
    '../home/profile/TechStack': () => createElement('div', null, 'Tech icons'),
    'swiper/react': { Swiper: ({ children, pagination }) => createElement('div', { className: 'swiper', 'data-pagination-el': pagination.el }, children), SwiperSlide: Fragment },
    'swiper/modules': {}, 'swiper/css': {}, 'swiper/css/navigation': {}, 'swiper/css/pagination': {},
  }).default;
  for (const count of [1, 200]) {
    const project = { id: String(count), title: 'Project title', shortDescription: 'Long description '.repeat(count),
      responsibilities: Array.from({ length: count }, (_, i) => `Responsibility ${i}`), features: ['Feature'], techIcons: [],
      images: [{ src: 'cover.webp', title: 'Full image caption' }, { src: 'second.webp', title: 'A much longer caption '.repeat(20) }], ctaUrl: 'https://example.com', ctaLabel: 'Live ansehen' };
    assert.equal(Portfolio({ project }).key, project.id);
    const html = renderToStaticMarkup(createElement(Portfolio, { project }));
    assert.match(html, /class="portfolio-sidebar" tabindex="0"/);
    assert.ok(html.includes('class="portfolio-sidebar-content"'));
    assert.ok(html.includes(`Responsibility ${count - 1}`));
    assert.ok(html.includes('Live ansehen'));
    assert.ok(html.includes('aria-hidden="true" inert=""'));
    const paginationId = html.match(/id="(portfolio-pagination-[a-zA-Z0-9_-]+)"/)[1];
    assert.ok(html.includes(`data-pagination-el="#${paginationId}"`), 'Swiper controls the explicit external pagination');
    assert.ok(html.indexOf('class="portfolio-gallery-footer"') < html.indexOf(`id="${paginationId}"`), 'dots follow the caption');
    assert.ok(html.includes('portfolio-caption-sizer'), 'all captions reserve a stable height before slide changes');
    assert.equal((html.match(/class="portfolio-pagination swiper-pagination"/g) ?? []).length, 1);
  }
});

test('desktop project shell owns clipping/paint, scroll variants and gallery caption have explicit contracts', () => {
  const css = postcss.parse(read('src/components/portfolio/PortfolioView.css'));
  const declarations = selector => {
    const result = {};
    css.walkRules(rule => {
      if (rule.selectors.includes(selector)) rule.walkDecls(declaration => { result[declaration.prop] = declaration.value; });
    });
    return result;
  };
  const shell = declarations('.overlay-content.overlay-portfolio:has(> .portfolio-view)');
  assert.equal(shell.background, 'var(--surface-detail-background)');
  assert.equal(shell.overflow, 'hidden');
  assert.equal(shell['padding-top'], 'var(--portfolio-close-space)');
  const body = declarations('.overlay-portfolio > .portfolio-view');
  assert.equal(body.width, '100%');
  assert.equal(body['max-height'], 'none');
  assert.equal(body.background, 'transparent');
  assert.equal(body.overflow, 'auto');
  assert.equal(body['scrollbar-gutter'], 'stable');
  assert.equal(declarations('.overlay-portfolio > .portfolio-view[data-scroll-mode="split"]').overflow, 'hidden');
  assert.equal(declarations('.overlay-portfolio [data-scroll-mode="split"] .portfolio-sidebar').overflow, 'auto');
  assert.equal(declarations('.overlay-portfolio .portfolio-caption').position, 'static');
  assert.equal(declarations('.overlay-portfolio .portfolio-techstack')['flex-direction'], 'column');
  assert.equal(declarations('.overlay-portfolio .portfolio-techstack .tech-stack').width, '100%');
  const split = declarations('.overlay-portfolio > .portfolio-view[data-scroll-mode="split"]');
  assert.equal(split.height, 'calc(var(--portfolio-content-height) + var(--portfolio-close-space))');
  assert.equal(split.flex, 'none');
  assert.equal(declarations('.overlay-content.overlay-portfolio:has(> .portfolio-view[data-scroll-mode="split"])').height, 'auto');
  assert.equal(declarations('.overlay-portfolio .portfolio-pagination').position, 'static');
  assert.equal(declarations('.overlay-portfolio .portfolio-pagination.swiper-pagination-lock').display, 'flex');
});
