import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import postcss from 'postcss';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const portrait = postcss.parse(read('src/components/mobile/HomeViewMobile.css'));
const contact = postcss.parse(read('src/components/mobile/ContactViewMobile.css'));
const overlay = postcss.parse(read('src/components/shared/Overlay.css'));
const portfolio = postcss.parse(read('src/components/portfolio/PortfolioView.css'));
const mobile = postcss.parse(read('src/components/mobile/MobileViews.css'));
function declarations(sheet, selector, width, height) {
  const result = {};
  sheet.walkRules(rule => {
    if (!rule.selectors.includes(selector)) return;
    for (let parent = rule.parent; parent; parent = parent.parent) {
      if (parent.type !== 'atrule' || parent.name !== 'media') continue;
      for (const [, bound, dimension, value] of parent.params.matchAll(/\((min|max)-(width|height):\s*([\d.]+)px\)/g)) {
        const actual = dimension === 'width' ? width : height;
        if (bound === 'min' ? actual < Number(value) : actual > Number(value)) return;
      }
      if (parent.params.includes('orientation: landscape') && height >= width) return;
    }
    rule.walkDecls(({ prop, value }) => { result[prop] = value; });
  });
  return result;
}

test('mobile mesh covers the document canvas and reserves expanded browser height without a scroll container', () => {
  for (const [width, height] of [[320, 568], [375, 667], [390, 844], [430, 932], [844, 390], [932, 430], [1000, 768]]) {
    const root = declarations(mobile, ':root', width, height);
    assert.equal(root.background, 'var(--mobile-mesh)');
    assert.equal(root['min-height'], 'var(--mobile-view-height)');
    assert.equal(root['--mobile-view-height'], '100dvh');
    assert.match(root['--mobile-mesh'], /radial-gradient/);
    assert.match(root['--mobile-mesh'], /linear-gradient/);
    for (const selector of ['body', '#root']) {
      const style = declarations(mobile, selector, width, height);
      assert.equal(style.background, 'transparent');
      assert.equal(style['min-height'], 'var(--mobile-view-height)');
      assert.ok(!style.height && !style.overflow, 'document must grow naturally, without another scroll owner');
    }
    const paint = declarations(mobile, 'body::before', width, height);
    assert.equal(paint.position, 'fixed');
    assert.equal(paint.inset, '0');
    assert.equal(paint['min-height'], '100lvh');
    assert.equal(paint.background, 'var(--mobile-mesh)');
    assert.equal(paint['pointer-events'], 'none');
  }
  const css = read('src/components/mobile/MobileViews.css');
  assert.match(css, /min-height: 100vh;/, 'legacy browsers retain a viewport-sized paint fallback');
  assert.match(css, /@supports \(height: 100lvh\)/);
  for (const selector of [':root', 'body', '#root', 'body::before']) {
    assert.deepEqual(declarations(mobile, selector, 1001, 768), {}, 'mobile fixes must not change desktop');
  }
});

test('tablet portrait preserves the whole image canvas and the curved mask for every animation frame', () => {
  for (const width of [600, 601, 712, 768, 820, 1000]) {
    const wrapper = { ...declarations(portrait, '.mobile-portrait-wrapper', width, 1180),
      ...declarations(portrait, '.home-mobile .mobile-portrait-wrapper', width, 1180) };
    assert.equal(wrapper['aspect-ratio'], '15 / 16');
    assert.equal(wrapper.flex, 'none');
    assert.match(wrapper['mask-image'], /portrait-mask.svg/);
    const image = declarations(portrait, '.mobile-portrait-wrapper .mobile-portrait', width, 1180);
    assert.equal(image['object-fit'], 'contain');
    assert.equal(image['object-position'], 'center bottom');
  }
  for (const name of ['profile', 'wave1', 'wave2', 'coffee', 'sleeping', 'thinking', 'thumbsup', 'watch']) {
    const webp = readFileSync(new URL(`../src/assets/profile/${name}.webp`, import.meta.url));
    assert.equal(webp.toString('ascii', 12, 16), 'VP8X');
    const width = webp.readUIntLE(24, 3) + 1, height = webp.readUIntLE(27, 3) + 1;
    assert.equal(width / height, 15 / 16, name);
  }
  assert.match(read('public/masks/portrait-mask.svg'), /C100,93 78,100 50,100/);
});

test('tablet portraits scale with both viewport axes, navigation stays below and contact bottoms stay anchored', () => {
  const evaluate = (input, variables, width, height) => {
    const expression = input.replace(/var\((--[\w-]+)\)/g, (_, name) => `(${evaluate(variables[name], variables, width, height)})`)
      .replace(/([\d.]+)(vw|svh|rem|px)/g, (_, value, unit) => Number(value) * ({ vw: width / 100, svh: height / 100, rem: 16, px: 1 })[unit])
      .replace(/calc\(/g, '(');
    return new Function('min', 'max', 'clamp', `return (${expression})`)(Math.min, Math.max, (a, b, c) => Math.max(a, Math.min(b, c)));
  };
  for (const [width, height] of [[600, 1024], [712, 1138], [768, 1024], [800, 1280], [820, 1180], [1000, 1380]]) {
    const variables = declarations(portrait, '.home-mobile', width, height);
    const wrapper = declarations(portrait, '.home-mobile .mobile-portrait-wrapper', width, height);
    const size = evaluate(wrapper.width, variables, width, height);
    assert.ok(size > Math.min(width * .5, 420) * 1.35, `${width}: portrait is meaningfully larger`);
    assert.ok(size <= width - 64, `${width}: safe horizontal inset`);
    assert.ok(size * 16 / 15 + 352 <= height + 1, `${width}: height-aware budget`);
    const navigation = declarations(portrait, '.mobile-navigation', width, height);
    assert.equal(navigation.flex, 'none');
    assert.equal(navigation['margin-top'], '1.5rem');
    const contactVariables = { ...declarations(contact, '.app-view > .contact-mobile', width, height), '--mobile-gutter': '2rem' };
    const image = declarations(contact, '.contact-mobile-portrait', width, height);
    const contactSize = evaluate(image.width, contactVariables, width, height);
    assert.ok(contactSize <= width - 64);
    assert.ok(contactSize > (.9 * width - 64) * .7, `${width}: banana portrait is larger`);
    assert.equal(image.margin, 'auto auto 0');
    assert.equal(image.flex, 'none');
    assert.equal(image['align-self'], 'center');
    assert.equal(contactVariables['padding-bottom'], '0');
  }
  for (const width of [599, 1001]) {
    assert.ok(!declarations(portrait, '.home-mobile', width, 1180)['--tablet-portrait-width-share']);
    assert.ok(!declarations(contact, '.app-view > .contact-mobile', width, 1180)['--tablet-contact-portrait-height']);
  }
});

test('smartphone portrait rules stay unchanged on either side of the tablet transition', () => {
  for (const [width, height] of [[360, 640], [390, 844], [430, 932], [599, 1138]]) {
    const wrapper = declarations(portrait, '.mobile-portrait-wrapper', width, height);
    assert.equal(wrapper['aspect-ratio'], '.78');
    assert.equal(declarations(portrait, '.mobile-portrait', width, height)['object-fit'], 'cover');
    assert.deepEqual(declarations(portrait, '.mobile-portrait-wrapper .mobile-portrait', width, height), {});
    assert.deepEqual(declarations(contact, '.app-view > .contact-mobile', width, height), {});
  }
});

test('tablet optical centering moves mask and hint together without touching animation transforms', () => {
  for (const [width, height] of [[600, 1024], [712, 1138], [768, 1024], [800, 1280], [820, 1180], [1000, 1380]]) {
    const variables = declarations(portrait, '.home-mobile', width, height);
    const wrapper = declarations(portrait, '.home-mobile .mobile-portrait-wrapper', width, height);
    assert.equal(variables['--tablet-profile-offset-x'], '-7.4%');
    assert.equal(wrapper.translate, 'var(--tablet-profile-offset-x) 0');
    assert.ok(!wrapper.transform);
    const imageWidth = Math.min(.84 * width, Math.max(192, height - 352) * 15 / 16, width - 64);
    const left = (width - imageWidth) / 2 - .074 * imageWidth;
    assert.ok(left >= 0 && left + imageWidth <= width, 'translated canvas stays inside the viewport');
    assert.ok(Math.abs(left + imageWidth * 861 / 1500 - width / 2) < 1e-8, 'base silhouette aligns with the centered navigation');
  }
  for (const width of [599, 1001]) {
    assert.ok(!declarations(portrait, '.home-mobile', width, 1180)['--tablet-profile-offset-x']);
    assert.ok(!declarations(portrait, '.home-mobile .mobile-portrait-wrapper', width, 1180).translate);
  }
});

test('tablet contact background fills the view while the former content inset is kept as padding', () => {
  for (const width of [600, 601, 712, 768, 820, 1000]) {
    const style = declarations(contact, '.app-view > .contact-mobile', width, 1180);
    assert.equal(style.width, '100%');
    assert.equal(style.margin, '0');
    assert.match(style['--mobile-padding-left'], /5vw \+ var\(--mobile-gutter\)/);
    assert.match(style['--mobile-padding-right'], /5vw \+ var\(--mobile-gutter\)/);
    assert.equal(declarations(contact, '.contact-mobile', width, 1180).background, 'var(--surface-detail-background)');
  }
});

test('desktop legal surface clips paint while the text alone scrolls and shares the portfolio scrollbar', () => {
  for (const [width, height] of [[1001, 768], [1167, 724], [1280, 800], [1366, 768], [1536, 864], [1920, 1080], [2560, 1440], [1167, 400]]) {
    const shell = declarations(overlay, '.overlay-content.overlay-legal', width, height);
    const text = declarations(overlay, '.overlay-legal > .legal-view', width, height);
    assert.equal(shell.background, 'var(--surface-detail-background)');
    assert.equal(shell['box-shadow'], 'var(--surface-detail-shadow)');
    assert.equal(shell.overflow, 'hidden');
    assert.equal(shell['padding-top'], '56px');
    assert.equal(text['min-height'], '0');
    assert.equal(text.flex, '1 1 0');
    assert.equal(text.overflow, 'auto');
    assert.equal(text.background, 'transparent');
    assert.equal(text['scrollbar-gutter'], 'stable');
    const reference = declarations(portfolio, '.overlay-portfolio :is(.portfolio-view, .portfolio-sidebar)', width, height);
    for (const prop of ['scrollbar-width', 'scrollbar-color']) assert.equal(text[prop], reference[prop]);
  }
  assert.deepEqual(declarations(overlay, '.overlay-content.overlay-legal', 1000, 768), {});
  assert.deepEqual(declarations(overlay, '.overlay-legal > .legal-view', 1000, 768), {});
});
