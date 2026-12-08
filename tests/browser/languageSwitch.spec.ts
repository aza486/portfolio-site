import { expect, test } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import type { Page } from '@playwright/test';

async function waitForName(page: Page) {
  await expect(page.locator('.hero-name')).toHaveClass(/show/, { timeout: 30000 });
  await page.locator('.hero-name').evaluate(async el => {
    await Promise.all(el.getAnimations().filter(a => a.effect?.getComputedTiming().iterations !== Infinity).map(a => a.finished.catch(() => {})));
  });
  await page.evaluate(() => document.fonts.ready);
}

async function geometry(page: Page) {
  return page.evaluate(() => {
    const name = document.querySelector<HTMLElement>('.hero-name')!;
    const pill = document.querySelector<HTMLElement>('.language-switch')!;
    const style = getComputedStyle(name);
    const rect = (el: Element) => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height, right: r.right, bottom: r.bottom }; };
    // Measure the font baseline off-canvas so the existing shine DOM is untouched.
    const probe = document.createElement('div');
    Object.assign(probe.style, { position: 'fixed', top: '-1000px', left: '-1000px', fontFamily: style.fontFamily, fontSize: style.fontSize, fontWeight: style.fontWeight, lineHeight: style.lineHeight, whiteSpace: 'nowrap' });
    probe.textContent = name.textContent;
    const baseline = document.createElement('span');
    baseline.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
    probe.append(baseline); document.body.append(probe);
    const baselineOffset = baseline.getBoundingClientRect().top - probe.getBoundingClientRect().top;
    const canvas = document.createElement('canvas').getContext('2d')!;
    canvas.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const ink = canvas.measureText(name.textContent!.trim());
    probe.remove();
    const n = rect(name);
    return {
      pill: rect(pill), name: n,
      inkTop: n.y + baselineOffset - ink.actualBoundingBoxAscent,
      inkHeight: ink.actualBoundingBoxAscent + ink.actualBoundingBoxDescent,
      tolerance: Math.max(1.5, parseFloat(getComputedStyle(document.documentElement).fontSize) / 8),
      buttons: [...pill.querySelectorAll('button')].map(button => ({ ...rect(button), label: rect(button.querySelector('span')!), weight: getComputedStyle(button).fontWeight, decoration: getComputedStyle(button).textDecorationLine })),
      indicator: rect(pill.querySelector('.language-switch-active')!),
      border: getComputedStyle(pill).borderTopWidth,
      padding: getComputedStyle(pill).padding,
      shadow: getComputedStyle(pill).boxShadow,
      backgroundImage: getComputedStyle(pill).backgroundImage,
      separator: getComputedStyle(pill, '::after').content,
      contour: { width: getComputedStyle(pill, '::before').paddingTop, style: getComputedStyle(pill, '::before').maskComposite, color: getComputedStyle(pill, '::before').backgroundColor, inset: getComputedStyle(pill, '::before').inset, layer: getComputedStyle(pill, '::before').zIndex, pointerEvents: getComputedStyle(pill, '::before').pointerEvents },
      activeColor: getComputedStyle(pill.querySelector('.language-switch-active')!).backgroundColor,
      overflow: document.documentElement.scrollWidth > innerWidth + 1,
    };
  });
}
const sizes = [[320,740], [360,800], [390,844], [430,932], [768,1024], [1280,800], [1920,1080], [2560,1440], [3840,2160]];
for (const [width,height] of sizes) test(`compact switch alignment and both states at ${width}x${height}`, async ({ page }, info) => {
  await page.setViewportSize({ width, height });
  await page.goto('/');
  const pill = page.locator('.language-switch');
  await expect(pill).toBeVisible(); // independent of the intro reveal
  await waitForName(page);
  const original = await geometry(page);
  await page.evaluate(() => Object.assign(window, { switchHero: document.querySelector('.hero-title'), switchName: document.querySelector('.hero-name') }));
  for (const [index,language] of ['de','en'].entries()) {
    await pill.getByRole('button').nth(index).click();
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    await pill.locator('.language-switch-active').evaluate(async el => { await Promise.all(el.getAnimations().map(a => a.finished.catch(() => {}))); });
    const g = await geometry(page);
    expect(g.overflow).toBe(false);
    expect(Math.abs(g.pill.y - g.inkTop)).toBeLessThanOrEqual(g.tolerance);
    expect(Math.abs(g.pill.height - g.inkHeight)).toBeLessThanOrEqual(g.tolerance);
    expect(g.pill.width / g.pill.height).toBeGreaterThanOrEqual(3);
    expect(g.pill.width / g.pill.height).toBeLessThanOrEqual(3.5);
    expect(g.border).toBe('0px'); expect(g.padding).toBe('0px');
    expect(g.shadow).toBe('none'); expect(g.backgroundImage).toBe('none'); expect(g.separator).toBe('none');
    expect(g.contour.width).toBe('1.5px'); expect(g.contour.style).toContain('exclude');
    expect(g.contour.color).toBe(g.activeColor); expect(g.contour.inset).toBe('0px');
    expect(g.contour.layer).toBe('-2'); expect(g.contour.pointerEvents).toBe('none');
    expect(Math.abs(g.indicator.x - (g.pill.x + index * g.pill.width / 2))).toBeLessThan(.5);
    expect(Math.abs(g.indicator.width - g.pill.width / 2)).toBeLessThan(.5);
    expect(Math.abs(g.indicator.height - g.pill.height)).toBeLessThan(.5);
    expect(Math.abs(g.indicator.y - g.pill.y)).toBeLessThan(.5);
    for (const [i,button] of g.buttons.entries()) {
      expect(Math.round(button.width)).toBeGreaterThanOrEqual(44);
      expect(Math.round(button.height)).toBeGreaterThanOrEqual(44);
      expect(button.x).toBeGreaterThanOrEqual(0); expect(button.right).toBeLessThanOrEqual(width);
      expect(button.decoration).toBe('none'); expect(button.weight).toBe(i === index ? '700' : '400');
      expect(Math.abs(button.label.x + button.label.width / 2 - (g.pill.x + (i + .5) * g.pill.width / 2))).toBeLessThan(.5);
      expect(Math.abs(button.label.y + button.label.height / 2 - (g.pill.y + g.pill.height / 2))).toBeLessThan(.5);
    }
    expect(g.buttons[0].right).toBeLessThanOrEqual(g.buttons[1].x + .1);
    if (width <= 1000) {
      expect(g.buttons[0].x).toBeGreaterThan(g.name.right);
      expect(g.pill.x).toBeGreaterThan(g.name.right);
      expect(Math.abs(g.name.y - original.name.y)).toBeLessThan(.5);
    }
    expect(Math.abs(g.pill.width - original.pill.width)).toBeLessThan(.5);
    expect(await page.evaluate(() => {
      const saved = window as unknown as Record<string, Element>;
      return saved.switchHero === document.querySelector('.hero-title') && saved.switchName === document.querySelector('.hero-name');
    })).toBe(true);
    if (info.project.name === 'chromium-mobile' && [320,390,1920].includes(width)) {
      if (width > 1000) await expect(page.locator('.contact-button')).toHaveCSS('opacity','1', { timeout: 30000 });
      else await expect(page.locator('.mobile-navigation button').first()).toBeEnabled({ timeout: 30000 });
      await mkdir('artifacts/language-switch/screenshots', { recursive: true });
      await page.screenshot({ path: `artifacts/language-switch/screenshots/${language}-${width}.png`, fullPage: true });
    }
  }
  const english = pill.getByRole('button').nth(1);
  await pill.getByRole('button').first().focus();
  await page.keyboard.press('Tab');
  await expect(english).toBeFocused();
  await expect(english).toHaveCSS('outline-style','solid');
  await page.keyboard.press('Enter');
  await expect(english).toHaveAttribute('aria-pressed', 'true');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(pill.locator('.language-switch-active')).toHaveCSS('transition-duration','0s');
});

// Pause the existing transition to inspect the contour at both ends and mid-slide.
test('inner contour stays continuous beneath the moving active half', async ({ page }) => {
  await page.goto('/');
  const pill = page.locator('.language-switch');
  await expect(pill).toBeVisible();
  await pill.getByRole('button').first().click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await pill.locator('.language-switch-active').evaluate(async el => { await Promise.all(el.getAnimations().map(a => a.finished.catch(() => {}))); });
  const frames = await pill.evaluate(async el => {
    const active = el.querySelector<HTMLElement>('.language-switch-active')!;
    const before = el.getBoundingClientRect();
    const samples = [];
    for (const language of ['en', 'de']) {
      const button = el.querySelector<HTMLButtonElement>(`button[lang="${language}"]`)!;
      void active.getBoundingClientRect();
      button.click();
      await new Promise(requestAnimationFrame);
      await new Promise(requestAnimationFrame);
      const animation = active.getAnimations()[0];
      if (!animation || animation.effect?.getTiming().duration !== 180) throw new Error(JSON.stringify({ language, duration: animation?.effect?.getTiming().duration, transition: getComputedStyle(active).transitionDuration }));
      animation?.pause();
      for (const time of [0, 90, 180]) {
        if (animation) animation.currentTime = time;
        const ring = getComputedStyle(el, '::before');
        const rect = el.getBoundingClientRect();
        samples.push({ border: ring.paddingTop, color: ring.backgroundColor, opacity: ring.opacity, display: ring.display, layer: Number(ring.zIndex), activeLayer: Number(getComputedStyle(active).zIndex), activeColor: getComputedStyle(active).backgroundColor, width: rect.width - before.width, height: rect.height - before.height });
      }
      animation?.finish();
      await new Promise(requestAnimationFrame);
      await new Promise(requestAnimationFrame);
    }
    return samples;
  });
  expect(frames).toHaveLength(6);
  for (const frame of frames) {
    expect(frame.border).toBe('1.5px'); expect(frame.color).toBe(frame.activeColor);
    expect(frame.opacity).toBe('1'); expect(frame.display).not.toBe('none');
    expect(frame.layer).toBeLessThan(frame.activeLayer);
    expect(frame.width).toBe(0); expect(frame.height).toBe(0);
  }
});
