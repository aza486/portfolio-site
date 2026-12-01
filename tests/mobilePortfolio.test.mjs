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
    Object.hasOwn(imports, specifier) ? imports[specifier] : specifier.endsWith('.css') ? {} : require(specifier),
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
