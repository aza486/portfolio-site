import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';
import * as chatData from '../src/data/aboutChat.ts';

const require = createRequire(import.meta.url);
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

function load(path, imports) {
  const { outputText } = ts.transpileModule(read(path), {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const module = { exports: {} };
  new Function('require', 'module', 'exports', outputText)(specifier =>
    Object.hasOwn(imports, specifier) ? imports[specifier] : specifier.endsWith('/i18n/useSwiperAccessibility') ? { useSwiperAccessibility: () => ({}) } : specifier.endsWith('/i18n/context') ? { useLanguage: () => ({ language: 'de', t: text => text, content: text => text ?? '' }) } : specifier.endsWith('/LanguageSwitch') ? { default: () => null } : specifier.endsWith('.css') ? {} : require(specifier),
  module, module.exports);
  return module.exports;
}

function withGlobals(globals, check) {
  const originals = Object.keys(globals).map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]);
  try {
    for (const [key, value] of Object.entries(globals)) {
      Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
    }
    check();
  } finally {
    for (const [key, original] of originals) {
      if (original) Object.defineProperty(globalThis, key, original);
      else delete globalThis[key];
    }
  }
}

test('mobile About renders the shared chat, opening history, suggestions and reset menu', () => {
  const AboutChat = load('src/components/about/AboutChat.tsx', { '../../data/aboutChat': chatData }).default;
  const About = load('src/components/mobile/AboutViewMobile.tsx', {
    '../about/AboutChat': AboutChat,
    '../home/profile/TechStack': () => null,
    './ProjectsCarousel': () => null,
    './InteractionHint': load('src/components/mobile/InteractionHint.tsx', {}).default,
  }).default;
  const html = renderToStaticMarkup(createElement(About));
  assert.match(html, /<h2 class="cursor-shine cursor-shine--mint">Über mich<\/h2><div class="about-chat about-chat--mobile"/);
  assert.ok(html.includes(chatData.initialAboutChatQuestion.answer));
  for (const { question } of chatData.getAboutChatSuggestions([chatData.initialAboutChatQuestion])) {
    assert.ok(html.includes(question));
  }
  assert.match(html, /aria-label="Chatverlauf"/);
  assert.match(html, /role="menuitem" tabindex="-1"[^>]*>.*Chat zurücksetzen/);
});

test('mobile carousel highlights visible automatic entries and cancels on interaction', () => {
  const projects = [true, false, true].map((featured, id) => ({
    featured, id, title: `Projekt ${id} mit vollständigem Titel`, images: [{ src: '/test.png' }],
  }));
  const flags = new Set();
  const images = projects.map((_, index) => ({
    setAttribute: name => { assert.equal(name, 'data-featured-highlight'); flags.add(index); },
    removeAttribute: () => flags.delete(index),
  }));
  const events = new Map();
  const pending = new Map();
  let timer = 0;
  let deactivate;
  let visibility;
  let disconnected = false;
  const motion = Object.assign(new EventTarget(), { matches: false });
  const doc = Object.assign(new EventTarget(), { hidden: false });
  const advance = () => {
    assert.equal(pending.size, 1);
    const [id, callback] = pending.entries().next().value;
    pending.delete(id);
    callback();
    events.get('slideChangeTransitionEnd')();
  };
  const swiper = {
    activeIndex: 0,
    el: new EventTarget(),
    slides: images.map(image => ({ querySelector: () => image })),
    slideTo(index) { this.activeIndex = index; return true; },
    on(name, callback) { events.set(name, callback); },
    off(name) { events.delete(name); },
  };
  withGlobals({
    document: doc,
    window: {
      matchMedia: () => motion,
      setTimeout: callback => { pending.set(++timer, callback); return timer; },
      clearTimeout: id => pending.delete(id),
    },
    IntersectionObserver: class {
      constructor(callback) {
        visibility = value => callback([{ isIntersecting: value, intersectionRatio: value ? 1 : 0 }]);
      }
      observe() {}
      disconnect() { disconnected = true; }
    },
  }, () => {
    const Carousel = load('src/components/mobile/ProjectsCarousel.tsx', {
      react: { useState: () => [swiper, () => {}], useEffect: effect => { deactivate = effect(); } },
      'swiper/react': { Swiper: ({ children }) => children, SwiperSlide: Fragment },
      'swiper/modules': {}, 'swiper/css': {}, 'swiper/css/pagination': {}, '../../data/projects': { projects },
    }).default;
    const html = renderToStaticMarkup(createElement(Carousel));
    assert.ok(html.includes(`aria-label="${projects[2].title}"`));
    assert.match(read('src/components/mobile/ProjectsCarousel.css'), /white-space: nowrap;\s+overflow: hidden;\s+text-overflow: ellipsis;/);
    assert.equal(pending.size, 0);
    visibility(true);
    assert.deepEqual([...flags], [0]);
    visibility(false);
    assert.equal(flags.size, 0);
    assert.equal(pending.size, 0);
    visibility(true);
    assert.equal(flags.size, 0, 'does not replay the first entry');
    advance();
    assert.equal(flags.size, 0, 'ordinary projects never shine');
    advance();
    assert.deepEqual([...flags], [2]);
    swiper.el.dispatchEvent(new Event('pointerdown'));
    assert.equal(flags.size, 0);
    swiper.activeIndex = 0;
    events.get('slideChangeTransitionEnd')();
    assert.equal(pending.size, 0, 'manual navigation stops the automatic preview');
    deactivate();
    assert.equal(events.size, 0);
    assert.ok(disconnected);
  });
});

test('mobile heading shine tracks visibility, reduced motion and tab state without changing classes', () => {
  let observeEntries;
  let disconnects = 0;
  let cleanup;
  const flags = new Map();
  const motion = Object.assign(new EventTarget(), { matches: false });
  const doc = Object.assign(new EventTarget(), { hidden: false });
  const heading = {
    className: 'cursor-shine cursor-shine--mint show',
    closest: () => null,
    toggleAttribute: (name, value) => flags.set(name, value),
    removeAttribute: name => flags.delete(name),
    style: { setProperty() {}, removeProperty() {} },
  };
  const root = {
    querySelectorAll: () => [heading],
    toggleAttribute: heading.toggleAttribute,
    removeAttribute: heading.removeAttribute,
  };
  withGlobals({
    window: { matchMedia: () => motion }, document: doc,
    IntersectionObserver: class {
      constructor(callback) { observeEntries = callback; }
      observe() {}
      disconnect() { disconnects++; }
    },
  }, () => {
    const { useMobileHeadingShine } = load('src/hooks/useMobileHeadingShine.ts', {
      react: { useEffect: effect => { cleanup = effect(); } },
    });
    useMobileHeadingShine({ current: root }, 'about', true);
    observeEntries([{ target: heading, isIntersecting: true, intersectionRatio: .8 }]);
    assert.equal(flags.get('data-mobile-shine-visible'), true);
    observeEntries([{ target: heading, isIntersecting: true, intersectionRatio: .1 }]);
    assert.equal(flags.get('data-mobile-shine-visible'), false);
    doc.hidden = true;
    doc.dispatchEvent(new Event('visibilitychange'));
    assert.equal(flags.get('data-mobile-shine-paused'), true);
    motion.matches = true;
    motion.dispatchEvent(new Event('change'));
    assert.ok(!flags.has('data-mobile-shine-visible'));
    cleanup();
    assert.equal(flags.size, 0);
    assert.ok(disconnects >= 2);
    assert.equal(heading.className, 'cursor-shine cursor-shine--mint show');
  });
});

test('carousel titles use native opaque text on initial and subsequent renders, without a shine paint layer', () => {
  const projects = ['Kurz', 'Ein sehr langer Projekttitel mit deutlich mehr Text als auf ein schmales Display passt']
    .map((title, id) => ({ id, title, images: [{ src: '/test.png' }] }));
  const Carousel = load('src/components/mobile/ProjectsCarousel.tsx', {
    'swiper/react': { Swiper: ({ children }) => children, SwiperSlide: Fragment },
    'swiper/modules': {}, 'swiper/css': {}, 'swiper/css/pagination': {}, '../../data/projects': { projects },
  }).default;
  for (let render = 0; render < 3; render++) {
    const html = renderToStaticMarkup(createElement(Carousel));
    const titles = [...html.matchAll(/<h3>([^<]*)<\/h3>/g)];
    assert.equal(titles.length, 2, 'titles must be direct text, without a nested transparent span');
    assert.deepEqual(titles.map(([, title]) => title), projects.map(project => project.title));
    assert.ok(!html.includes('cursor-shine'), 'the heading shine observer must not enroll carousel titles');
    assert.ok(!html.includes('data-mobile-shine-visible'));
    projects.reverse();
  }
  const css = read('src/components/mobile/ProjectsCarousel.css');
  const heading = css.match(/\.projects-carousel-card h3\s*\{([^}]+)\}/)[1];
  for (const rule of ['min-width: 0', 'max-width: 100%', 'color: white', 'white-space: nowrap', 'overflow: hidden', 'text-overflow: ellipsis']) {
    assert.ok(heading.includes(rule), rule);
  }
  assert.ok(!heading.includes('width: max-content'), 'font metrics must not determine the clipping width');
  assert.ok(!/color:\s*transparent|background-clip:|animation:/.test(heading), 'native ellipsis must remain outside gradient text painting');
});

test('clipped title shine observes the bounded heading instead of the overflowing inline text', () => {
  let entries;
  let cleanup;
  const observed = [];
  const flags = new Map();
  const clip = { toggleAttribute() { assert.fail('ellipsis owner must stay opaque'); } };
  const heading = {
    closest: selector => { assert.equal(selector, '[data-shine-viewport]'); return clip; },
    toggleAttribute: (name, value) => flags.set(name, value),
    removeAttribute: name => flags.delete(name),
    style: { setProperty() {}, removeProperty() {} },
  };
  const motion = Object.assign(new EventTarget(), { matches: false });
  const root = { querySelectorAll: () => [heading], toggleAttribute() {}, removeAttribute() {} };
  withGlobals({
    document: Object.assign(new EventTarget(), { hidden: false }),
    window: { matchMedia: () => motion },
    IntersectionObserver: class {
      constructor(callback) { entries = callback; }
      observe(target) { observed.push(target); }
      disconnect() {}
    },
  }, () => {
    const { useMobileHeadingShine } = load('src/hooks/useMobileHeadingShine.ts', {
      react: { useEffect: effect => { cleanup = effect(); } },
    });
    useMobileHeadingShine({ current: root }, 'about', true);
    assert.deepEqual(observed, [clip]);
    // The clipping box remains the observation target when font metrics or
    // the slide change; the overflowing inline span is never measured.
    for (const ratio of [1, .8, 0, 1]) {
      entries([{ target: clip, isIntersecting: ratio > 0, intersectionRatio: ratio }]);
      assert.equal(flags.get('data-mobile-shine-visible'), ratio >= .4);
    }
    cleanup();
    assert.equal(flags.size, 0);
  });
});

test('interaction hints render decorative SVG connectors and wait for portrait intro readiness', () => {
  const Hint = load('src/components/mobile/InteractionHint.tsx', {}).default;
  const portrait = renderToStaticMarkup(createElement(Hint, { variant: 'portrait', ready: false }));
  assert.match(portrait, /interaction-hint--portrait" hidden="" aria-hidden="true"/);
  assert.ok(portrait.includes('Tap me'));
  assert.ok(portrait.includes('M3 28 C16 9 23 3 46 3'));
  const tech = renderToStaticMarkup(createElement(Hint, { variant: 'techstack' }));
  assert.ok(tech.includes('Tap for more'));
  assert.ok(tech.includes('M3 16 H46'));
  assert.ok(!tech.includes('<button'));
});

test('hint pulse follows visibility, reveal completion, reduced motion and tab state; cleanup removes observers', () => {
  let observeEntries;
  let cleanup;
  let disconnected = false;
  let entering = false;
  let leaving = false;
  const flags = new Map();
  const motion = Object.assign(new EventTarget(), { matches: false });
  const doc = Object.assign(new EventTarget(), { hidden: false });
  const view = Object.assign(new EventTarget(), {
    parentElement: null,
    classList: { contains: () => leaving },
    getAnimations: () => entering ? [{ playState: 'running', effect: { getComputedTiming: () => ({ iterations: 1 }) } }] : [],
  });
  const element = {
    parentElement: view,
    closest: () => view,
    toggleAttribute: (name, value) => flags.set(name, value),
    removeAttribute: name => flags.delete(name),
  };
  withGlobals({
    window: { matchMedia: () => motion }, document: doc,
    IntersectionObserver: class {
      constructor(callback) { observeEntries = callback; }
      observe() {}
      disconnect() { disconnected = true; }
    },
  }, () => {
    const Hint = load('src/components/mobile/InteractionHint.tsx', {
      react: { useRef: () => ({ current: element }), useEffect: effect => { cleanup = effect(); } },
    }).default;
    Hint({ variant: 'portrait', ready: false });
    assert.equal(observeEntries, undefined, 'no visibility work before intro completion');
    Hint({ variant: 'portrait', ready: true });
    observeEntries([{ isIntersecting: true, intersectionRatio: 1 }]);
    assert.equal(flags.get('data-hint-running'), true);
    entering = true;
    view.dispatchEvent(new Event('animationstart'));
    assert.equal(flags.get('data-hint-running'), false);
    entering = false;
    view.dispatchEvent(new Event('animationend'));
    assert.equal(flags.get('data-hint-running'), true);
    doc.hidden = true;
    doc.dispatchEvent(new Event('visibilitychange'));
    assert.equal(flags.get('data-hint-running'), false);
    doc.hidden = false;
    motion.matches = true;
    motion.dispatchEvent(new Event('change'));
    assert.equal(flags.get('data-hint-running'), false);
    motion.matches = false;
    motion.dispatchEvent(new Event('change'));
    assert.equal(flags.get('data-hint-running'), true);
    leaving = true;
    view.dispatchEvent(new Event('animationstart'));
    assert.equal(flags.get('data-hint-running'), false);
    leaving = false;
    observeEntries([{ isIntersecting: false, intersectionRatio: 0 }]);
    assert.equal(flags.get('data-hint-running'), false);
    cleanup();
    assert.ok(disconnected);
    doc.dispatchEvent(new Event('visibilitychange'));
    view.dispatchEvent(new Event('animationend'));
    assert.equal(flags.size, 0, 'all listeners cleaned up');
  });
});
