import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';
import * as shineMath from '../src/utils/headingShineMath.ts';

const require = createRequire(import.meta.url);

// Render the real TSX with the existing TypeScript/React dependencies. CSS
// imports are irrelevant to class ownership; no DOM emulator is installed.
function loadModule(path, overrides = {}) {
  const { outputText } = ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const module = { exports: {} };
  const localRequire = specifier => Object.hasOwn(overrides, specifier) ? overrides[specifier] :
    specifier.endsWith('/i18n/useSwiperAccessibility') ? { useSwiperAccessibility: () => ({}) } : specifier.endsWith('/i18n/context') ? { useLanguage: () => ({ language: 'de', t: text => text, content: text => text ?? '' }) } : specifier.endsWith('/LanguageSwitch') ? { default: () => null } : specifier.endsWith('.css') ? {} : require(specifier);
  new Function('require', 'module', 'exports', outputText)(localRequire, module, module.exports);
  return module.exports;
}

const HeroSection = loadModule('../src/components/home/HeroSection.tsx').default;
const AboutView = loadModule('../src/components/about/AboutView.tsx').default;

test('successive React renders retain hero and name shine classes as show toggles', () => {
  for (const timeline of [0, 1, 2, 3, 4, 9, 2, 0]) {
    const markup = renderToStaticMarkup(createElement(HeroSection, { timeline }));
    const classes = Array.from(markup.matchAll(/<(?:p|span)\b[^>]*class="([^"]*)"/g), match => new Set(match[1].split(/\s+/)));
    assert.equal(classes.length, 3);
    const visible = [timeline >= 4, timeline >= 2, timeline >= 3];
    for (const [index, names] of classes.entries()) {
      assert.ok(names.has('cursor-shine'), `timeline=${timeline}, text=${index}`);
      assert.ok(names.has(index === 0 ? 'cursor-shine--silver' : 'cursor-shine--copper'));
      assert.equal(names.has('show'), visible[index]);
    }
    assert.ok(!markup.includes('data-shine-active'), 'JSX must not bypass animation readiness');
  }
});

test('green heading classes remain static while its parent reveal state changes', () => {
  for (const timeline of [0, 4, 5, 9, 0]) {
    const markup = renderToStaticMarkup(createElement(AboutView, { timeline }));
    assert.ok(markup.includes('class="about-title cursor-shine cursor-shine--mint"'));
    assert.ok(markup.includes(timeline >= 5 ? 'about-content-show' : 'about-content-hidden'));
    assert.ok(!markup.includes('data-shine-active'));
  }
});

test('hook setup and cleanup never mutate JSX-owned classes', () => {
  let cleanup;
  let classMutations = 0;
  const noOp = () => {};
  const element = {
    classList: {
      add: () => { classMutations++; },
      remove: () => { classMutations++; },
    },
    style: { setProperty: noOp, removeProperty: noOp },
    removeAttribute: noOp,
    closest() { return this; },
  };
  const root = {
    querySelectorAll: selector => selector === '.hero-title > span' ? [element, element] : [element],
    addEventListener: noOp,
    removeEventListener: noOp,
  };
  const globals = {
    CSS: { supports: () => true },
    matchMedia: () => ({ matches: false, addEventListener: noOp, removeEventListener: noOp }),
    getComputedStyle: () => ({ color: 'rgb(255, 58, 34)' }),
    window: { addEventListener: noOp, removeEventListener: noOp },
    document: {
      fonts: { ready: Promise.resolve(), addEventListener: noOp, removeEventListener: noOp },
      addEventListener: noOp,
      removeEventListener: noOp,
    },
    ResizeObserver: class { observe() {} disconnect() {} },
    cancelAnimationFrame: noOp,
  };
  const saved = new Map(Object.keys(globals).map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  try {
    for (const [key, value] of Object.entries(globals)) {
      Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
    }
    const { useHeadingShine } = loadModule('../src/hooks/useHeadingShine.ts', {
      react: { useEffect: effect => { cleanup = effect(); } },
      '../utils/headingShineMath': shineMath,
      '../utils/desktopScale': { readDesktopScale: () => 1 },
    });
    useHeadingShine({ current: root });
    assert.equal(classMutations, 0, 'setup must leave static classes to React');
    assert.equal(typeof cleanup, 'function');
    cleanup();
    assert.equal(classMutations, 0, 'cleanup must preserve the JSX classes');
  } finally {
    for (const [key, descriptor] of saved) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});
