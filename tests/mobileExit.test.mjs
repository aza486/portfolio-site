import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import postcss from 'postcss';
import { effectDuration, runMobileExit } from '../src/utils/mobileExit.ts';

class Surface extends EventTarget {
  attributes = new Map();
  properties = new Map();
  style = { setProperty: (name, value) => this.properties.set(name, value), removeProperty: name => this.properties.delete(name) };
  button = null;
  setAttribute(name, value) { this.attributes.set(name, value); }
  removeAttribute(name) { this.attributes.delete(name); }
  querySelector() { return this.button; }
  closest() { return this.isClose ? this : null; }
}
function end(target, type, value) {
  const event = new Event(type);
  Object.defineProperty(event, type === 'animationend' ? 'animationName' : 'propertyName', { value });
  target.dispatchEvent(event);
}
function environment(run) {
  const keys = ['window', 'getComputedStyle', 'Element'];
  const previous = keys.map(key => Object.getOwnPropertyDescriptor(globalThis, key));
  const timers = new Map(); let serial = 0;
  const motion = new EventTarget(); motion.matches = false;
  const root = new Surface(), button = new Surface(); button.isClose = true; root.button = button;
  globalThis.Element = Surface;
  globalThis.window = {
    matchMedia: () => motion,
    setTimeout: (callback, delay) => { const id = ++serial; timers.set(id, { callback, delay }); return id; },
    clearTimeout: id => timers.delete(id),
  };
  globalThis.getComputedStyle = target => ({
    opacity: target.opacity ?? '1',
    transitionDuration: '.2s, .2s', transitionDelay: '0s', transform: 'none',
    animationDuration: target === root && root.attributes.get('data-exit-phase') === 'view' ? '.78s' : '0s', animationDelay: '0s',
  });
  const expire = () => { const entries = [...timers.values()]; timers.clear(); entries.forEach(({ callback }) => callback()); };
  try { run({ root, button, motion, timers, expire }); }
  finally { keys.forEach((key, index) => previous[index] ? Object.defineProperty(globalThis, key, previous[index]) : delete globalThis[key]); }
}

test('close rotation completes before fade; unrelated events cannot unmount the view', () => environment(({ root, button, timers }) => {
  let commits = 0;
  runMobileExit(root, true, () => {
    assert.equal(root.attributes.get('data-exit-phase'), 'view', 'outgoing frame stays hidden during the React commit');
    commits++;
  });
  assert.equal(root.attributes.get('data-exit-phase'), 'close');
  assert.equal([...timers.values()][0].delay, 280);
  end(button, 'transitionend', 'color');
  assert.equal(root.attributes.get('data-exit-phase'), 'close');
  end(button, 'transitionend', 'transform');
  assert.equal(root.attributes.get('data-exit-phase'), 'view');
  assert.equal(commits, 0);
  assert.equal([...timers.values()][0].delay, 860);
  end(root, 'animationend', 'portraitIntro');
  assert.equal(commits, 0);
  end(root, 'animationend', 'viewLeave');
  end(root, 'animationend', 'viewLeave');
  assert.equal(commits, 1);
  assert.equal(timers.size, 0);
  assert.equal(root.attributes.get('data-exit-phase'), 'view');
}));

test('missing transition/animation events use one sequential duration-based fallback', () => environment(({ root, timers, expire }) => {
  let commits = 0;
  runMobileExit(root, true, () => commits++);
  expire();
  assert.equal(commits, 0);
  assert.equal(root.attributes.get('data-exit-phase'), 'view');
  assert.equal(timers.size, 1);
  expire();
  assert.equal(commits, 1);
  assert.equal(timers.size, 0);
}));

test('ordinary navigation skips close feedback; cancellation clears either phase', () => environment(({ root, button, timers, expire }) => {
  let commits = 0;
  for (const close of [false, true]) {
    const cancel = runMobileExit(root, close, () => commits++);
    assert.equal(root.attributes.get('data-exit-phase'), close ? 'close' : 'view');
    cancel();
    end(button, 'transitionend', 'transform');
    end(root, 'animationend', 'viewLeave');
    expire();
    assert.equal(commits, 0);
    assert.equal(timers.size, 0);
    assert.equal(root.attributes.size, 0);
  }
}));

test('reduced motion is immediate, including a preference change during either exit phase', () => environment(({ root, motion, timers }) => {
  let commits = 0;
  motion.matches = true;
  runMobileExit(root, true, () => commits++);
  assert.equal(commits, 1);
  assert.equal(timers.size, 0);
  for (const close of [true, false]) {
    motion.matches = false;
    runMobileExit(root, close, () => commits++);
    motion.matches = true;
    motion.dispatchEvent(new Event('change'));
  }
  assert.equal(commits, 3);
  assert.equal(timers.size, 0);
}));

test('duration calculation respects CSS time units, multiple properties and delays', () => {
  assert.equal(effectDuration({ transitionDuration: '200ms, .3s', transitionDelay: '50ms' }, false), 350);
  assert.equal(effectDuration({ animationDuration: '.78s', animationDelay: '.2s' }, true), 980);
});

test('closing during enter preserves partial opacity and cancellation cleans the captured value', () => environment(({ root }) => {
  root.opacity = '.4';
  const cancel = runMobileExit(root, true, () => {});
  assert.equal(root.properties.get('--view-exit-opacity'), '.4');
  cancel();
  assert.equal(root.properties.size, 0);
  const css = readFileSync(new URL('../src/styles/animations.css', import.meta.url), 'utf8');
  assert.match(css, /@keyframes viewLeave[\s\S]*from\s*\{\s*opacity:var\(--view-exit-opacity, 1\)/);
}));

test('shared hook guards repeated taps, resets intent and cancels pending exits on cleanup', () => environment(({ root, button, timers }) => {
  let cleanup; let commits = 0;
  const source = readFileSync(new URL('../src/hooks/useMobileExit.ts', import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } });
  const module = { exports: {} };
  new Function('require', 'module', 'exports', outputText)(name => name === 'react' ? {
    useRef: current => ({ current }), useCallback: callback => callback, useEffect: effect => { cleanup = effect(); },
  } : { runMobileExit }, module, module.exports);
  const states = [];
  const exit = module.exports.useMobileExit({ current: root }, state => states.push(state));
  exit.captureClose({ target: button });
  exit.beginExit(() => commits++);
  exit.beginExit(() => commits++);
  end(button, 'transitionend', 'transform');
  end(root, 'animationend', 'viewLeave');
  assert.equal(commits, 1);
  assert.deepEqual(states, [true, false]);
  exit.beginExit(() => commits++);
  assert.equal(root.attributes.get('data-exit-phase'), 'view');
  cleanup();
  assert.equal(timers.size, 0);
  assert.equal(commits, 1);
}));

test('every destination receives a fresh enter root, while Home intro runs only on its initial visit', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'window');
  globalThis.window = { innerWidth: 768, history: { pushState() {} } };
  try {
    let cursor = 0, pending;
    const slots = [];
    const source = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
    const { outputText } = ts.transpileModule(source, { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS } });
    const module = { exports: {} };
    const react = {
      useState: initial => {
        const index = cursor++;
        if (!(index in slots)) slots[index] = initial;
        return [slots[index], value => { slots[index] = typeof value === 'function' ? value(slots[index]) : value; }];
      },
      useRef: current => { const index = cursor++; return slots[index] ??= { current }; },
      useCallback: callback => callback, useEffect() {}, useLayoutEffect() {},
    };
    new Function('require', 'module', 'exports', outputText)(name => {
      if (name === 'react') return react;
      if (name === 'react/jsx-runtime') return { jsx: (type, props, key) => ({ type, props, key }), jsxs: (type, props, key) => ({ type, props, key }) };
      if (name.endsWith('useMobileExit')) return { useMobileExit: () => ({ beginExit: callback => { pending = callback; }, cancelExit() {}, captureClose() {} }) };
      if (name.endsWith('useMobileHeadingShine')) return { useMobileHeadingShine() {} };
      if (name.endsWith('projects')) return { projects: [{ id: 'one' }, { id: 'two' }] };
      return {};
    }, module, module.exports);
    const render = () => { cursor = 0; return module.exports.default(); };
    let root = render();
    const home = () => root.props.children.find(child => child?.props?.setMobileView);
    assert.equal(home().props.playIntro, true);
    assert.ok(!root.props.className.includes('view-enter'));
    home().props.setMobileView('projects');
    assert.equal(render().key, root.key, 'destination is not mounted before exit completion');
    pending(); root = render();
    let oldKey = root.key;
    assert.ok(root.props.className.includes('view-enter'));
    const projects = root.props.children.find(child => child?.props?.onProjectSelect);
    projects.props.onProjectSelect({ id: 'one' }); pending(); root = render();
    assert.notEqual(root.key, oldKey); oldKey = root.key;
    root.props.children.find(child => child?.props?.onBack).props.onBack(); pending(); root = render();
    assert.notEqual(root.key, oldKey);
    assert.ok(root.key.startsWith('projects:'));
    root.props.children.find(child => child?.props?.onNavigate).props.onNavigate('home'); pending(); root = render();
    assert.equal(home().props.playIntro, false);
    assert.ok(root.props.className.includes('view-enter'));
  } finally {
    if (previous) Object.defineProperty(globalThis, 'window', previous); else delete globalThis.window;
  }
});

test('mobile enter fade has a zero-opacity first frame, no spatial transform and a reduced-motion override', () => {
  const css = postcss.parse(readFileSync(new URL('../src/components/mobile/MobileViews.css', import.meta.url), 'utf8'));
  const enter = [];
  css.walkRules(rule => { if (rule.selector === '.app-view.view-enter') enter.push(rule); });
  assert.match(enter[0].toString(), /mobileViewEnter.*both/);
  assert.match(enter[0].parent.params, /max-width: 1000px/);
  const keyframes = css.nodes.flatMap(node => node.nodes ?? []).find(node => node.name === 'keyframes' && node.params === 'mobileViewEnter');
  assert.match(keyframes.toString(), /from\s*\{\s*opacity:\s*0/);
  assert.match(keyframes.toString(), /to\s*\{\s*opacity:\s*1/);
  assert.doesNotMatch(keyframes.toString(), /transform/);
  assert.ok(css.toString().includes('--mobile-view-enter-duration: .35s'));
  assert.ok(css.nodes.some(node => node.params?.includes('prefers-reduced-motion') && node.toString().includes('.app-view.view-enter')));
});
