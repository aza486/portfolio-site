import { expect, test } from '@playwright/test';
// Pixel comparisons need a stationary slide while the native reference is
// painted; the Featured suite separately exercises normal-motion autoplay.
test.use({ locale: 'de-DE', reducedMotion: 'reduce' });

import type { Locator, Page, TestInfo } from '@playwright/test';
import { writeFile } from 'node:fs/promises';

async function settled(page: Page) {
  await page.locator('.about-mobile').waitFor();
  await page.locator('.app-view').evaluate(async el => {
    await Promise.all(el.getAnimations().filter(animation =>
      animation.effect?.getComputedTiming().iterations !== Infinity,
    ).map(animation => animation.finished.catch(() => {})));
  });
  await expect(page.locator('.app-view')).toHaveCSS('opacity', '1');
}

async function openAbout(page: Page) {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Über mich', exact: true }).click();
  await page.locator('.projects-carousel h3').first().waitFor();
  await settled(page);
}

async function pixelDifference(page: Page, actual: Buffer, reference: Buffer) {
  return page.evaluate(async ({ actual, reference }) => {
    const decode = async (bytes: number[]) => {
      const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)], { type: 'image/png' }));
      const canvas = document.createElement('canvas');
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const context = canvas.getContext('2d')!;
      context.drawImage(bitmap, 0, 0);
      bitmap.close();
      return { width: canvas.width, height: canvas.height,
        pixels: context.getImageData(0, 0, canvas.width, canvas.height).data };
    };
    const [a, b] = await Promise.all([decode(actual), decode(reference)]);
    if (a.width !== b.width || a.height !== b.height) return Infinity;
    // Firefox rounds element screenshot crops differently at fractional Y
    // coordinates. Align by at most one vertical pixel; never shift X or
    // ignore differing pixels where the ellipsis is painted.
    let best = Infinity;
    for (const dy of [-1, 0, 1]) {
      let differentPixels = 0;
      for (let y = 1; y < a.height - 1; y++) {
        for (let x = 0; x < a.width; x++) {
          const i = (y * a.width + x) * 4;
          const j = ((y + dy) * b.width + x) * 4;
          if ([0, 1, 2, 3].some(channel => Math.abs(a.pixels[i + channel] - b.pixels[j + channel]) > 2)) differentPixels++;
        }
      }
      best = Math.min(best, differentPixels);
    }
    return best;
  }, { actual: [...actual], reference: [...reference] });
}

// Compare the actual pixels with an independent, native text-overflow control
// at the same coordinates. Computed styles alone cannot detect missing dots.
async function expectNativeEllipsis(page: Page, title: Locator, info: TestInfo, label: string, overflows: boolean) {
  await title.scrollIntoViewIfNeeded();
  const actual = await title.screenshot({ path: info.outputPath(`${label}-actual.png`) });
  const measurements = await title.evaluate(el => {
    const style = getComputedStyle(el);
    return { clientWidth: el.clientWidth, scrollWidth: el.scrollWidth,
      titleWidth: el.getBoundingClientRect().width,
      cardWidth: el.parentElement!.getBoundingClientRect().width,
      slideWidth: el.closest('.swiper-slide')!.getBoundingClientRect().width,
      carouselWidth: el.closest('.swiper')!.getBoundingClientRect().width,
      textOverflow: style.textOverflow, whiteSpace: style.whiteSpace, color: style.color,
      html: el.outerHTML };
  });
  await writeFile(info.outputPath(`${label}-measurements.json`), JSON.stringify(measurements, null, 2));
  await info.attach(`${label}-measurements`, { body: JSON.stringify(measurements, null, 2), contentType: 'application/json' });
  expect(measurements.scrollWidth > measurements.clientWidth).toBe(overflows);
  expect(Math.abs(measurements.titleWidth - measurements.carouselWidth)).toBeLessThan(1);
  await info.attach(`${label}-before-interaction`, { body: actual, contentType: 'image/png' });
  const rect = await title.boundingBox();
  expect(rect).not.toBeNull();
  await title.evaluate(el => {
    const rect = el.getBoundingClientRect(), computed = getComputedStyle(el);
    const reference = document.createElement('div');
    reference.id = 'native-ellipsis-reference';
    reference.textContent = el.textContent;
    for (const prop of ['font', 'line-height', 'letter-spacing', 'word-spacing', 'color', 'text-align']) {
      reference.style.setProperty(prop, computed.getPropertyValue(prop));
    }
    Object.assign(reference.style, {
      position: 'fixed', left: `${rect.x}px`, top: `${rect.y}px`, width: `${rect.width}px`,
      height: `${rect.height}px`, margin: '0', padding: '0', border: '0',
      overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', zIndex: '2147483647',
    });
    el.style.visibility = 'hidden';
    document.body.append(reference);
  });
  try {
    const expected = await page.locator('#native-ellipsis-reference').screenshot({ path: info.outputPath(`${label}-native.png`) });
    await info.attach(`${label}-native-reference`, { body: expected, contentType: 'image/png' });
    // Two antialias edge pixels may differ after viewport resizing in Gecko.
    // Missing dots alter more pixels, as the negative control verifies below.
    expect(await pixelDifference(page, actual, expected), 'painted title must match native ellipsis, including the actual dots').toBeLessThanOrEqual(2);
    if (overflows) {
      await page.locator('#native-ellipsis-reference').evaluate(el => { el.style.textOverflow = 'clip'; });
      const clipped = await page.locator('#native-ellipsis-reference').screenshot();
      expect(await pixelDifference(page, actual, clipped), 'a clipped word without dots must fail this test').toBeGreaterThan(2);
    }
  } finally {
    await page.locator('#native-ellipsis-reference').evaluate(el => el.remove());
    await title.evaluate(el => { el.style.removeProperty('visibility'); });
  }
}

for (const width of [320, 360, 390, 430]) {
  test(`native ellipsis before tapping, after slides, resize and reopening at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 844 });
    await openAbout(page);
    await info.attach('delivered-page', { body: JSON.stringify(await page.evaluate(() => ({
      url: location.href, scripts: [...document.scripts].map(script => script.src),
      title: document.querySelector('.projects-carousel h3')?.outerHTML,
      userAgent: navigator.userAgent,
    })), null, 2), contentType: 'application/json' });
    await info.attach('initial-page-without-project-interaction', {
      body: await page.screenshot({ fullPage: true, path: info.outputPath('initial-page.png') }), contentType: 'image/png',
    });
    await page.evaluate(() => document.fonts.ready);
    const active = page.locator('.projects-carousel .swiper-slide-active h3');
    await expectNativeEllipsis(page, active, info, 'initial-long', true);
    await page.getByRole('button', { name: 'Zu Projekt 6 wechseln', exact: true }).click();
    await expect(active).toHaveText('Persönliche Website');
    await expectNativeEllipsis(page, active, info, 'short-slide', false);
    await page.getByRole('button', { name: 'Zu Projekt 1 wechseln', exact: true }).click();
    await expect(active).toContainText('Bewerbius');
    await page.setViewportSize({ width: width === 430 ? 320 : 430, height: 780 });
    await expect.poll(() => active.evaluate(el => Math.abs(el.clientWidth - el.closest('.swiper')!.clientWidth))).toBeLessThan(1);
    await expectNativeEllipsis(page, active, info, 'resized-long', true);
    await page.getByRole('button', { name: 'Über mich schließen', exact: true }).click();
    await page.getByRole('button', { name: 'Über mich', exact: true }).click();
    await settled(page);
    await expectNativeEllipsis(page, active, info, 'reopened-long', true);
  });
}

test('font swap preserves the clipping box and native dots without tapping a project', async ({ page }, info) => {
  let releaseFonts!: () => void;
  const fonts = new Promise<void>(resolve => { releaseFonts = resolve; });
  await page.route('**/*.woff2', async route => { await fonts; await route.continue(); });
  try {
    // History navigation reaches About before a pending font can time out
    // during the unrelated seven-second initial Home animation.
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.locator('.home-mobile').waitFor();
    await page.evaluate(() => {
      const state = { mobileView: 'about', portfolioOrigin: 'home', contactOrigin: 'home' };
      history.pushState(state, '');
      dispatchEvent(new PopStateEvent('popstate', { state }));
    });
    await settled(page);
    const title = page.locator('.projects-carousel .swiper-slide-active h3');
    const before = await title.evaluate(el => ({ width: el.clientWidth, scroll: el.scrollWidth, fonts: document.fonts.status }));
    expect(before.fonts).toBe('loading');
    releaseFonts();
    await page.evaluate(() => document.fonts.ready);
    const after = await title.evaluate(el => ({ width: el.clientWidth, scroll: el.scrollWidth, fonts: document.fonts.status }));
    expect(after.width).toBe(before.width);
    expect(after.fonts).toBe('loaded');
    await info.attach('font-swap', { body: JSON.stringify({ before, after }), contentType: 'application/json' });
    await expectNativeEllipsis(page, title, info, 'font-swap', true);
  } finally {
    releaseFonts();
  }
});
