import { expect, test } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import type { Page } from '@playwright/test';

const switcher = (page: Page) => page.locator('.language-switch');
async function choose(page: Page, language: 'de' | 'en') {
  await switcher(page).getByRole('button').nth(language === 'de' ? 0 : 1).click();
  await expect(page.locator('html')).toHaveAttribute('lang', language);
}
async function ready(page: Page) {
  await expect(page.locator('.hero-name')).toHaveCSS('opacity', '1', { timeout: 30000 });
  if (await page.locator('.mobile-navigation').count()) await expect(page.locator('.mobile-navigation button').first()).toBeEnabled({ timeout: 30000 });
  else await expect(page.locator('.contact-button')).toHaveCSS('opacity', '1', { timeout: 30000 });
  await page.locator('.hero-section').evaluate(async el => { await Promise.all(el.getAnimations({ subtree: true }).filter(animation => animation.effect?.getComputedTiming().iterations !== Infinity).map(animation => animation.finished.catch(() => {}))); });
}
async function noOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
}
for (const [locale, expected] of [['de-AT', 'de'], ['en-US', 'en'], ['fr-FR', 'en']]) {
  test(`initial language ${locale}`, async ({ browser }) => {
    const context = await browser.newContext({ locale });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', expected);
    await expect(page.locator('h1')).toHaveText(expected === 'de' ? 'Hallo, ich bin Designer&Developer' : "Hello, I'm a Designer&Developer");
    await context.close();
  });
}
test('saved preference, initial render, metadata and blocked storage', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'de-DE' });
  await context.addInitScript(() => {
    localStorage.setItem('portfolio-language', 'en');
    const seen: string[] = [];
    Object.assign(window, { firstHeroTexts: seen });
    new MutationObserver(() => { const hero = document.querySelector('h1'); if (hero) seen.push(hero.textContent ?? ''); }).observe(document, { childList: true, subtree: true });
  });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /based in Germany/);
  expect(await page.evaluate(() => (window as unknown as { firstHeroTexts: string[] }).firstHeroTexts.every(text => !text.includes('Hallo')))).toBe(true);
  await choose(page, 'de');
  expect(await page.evaluate(() => localStorage.getItem('portfolio-language'))).toBe('de');
  await context.close();
  const blocked = await browser.newContext({ locale: 'fr-FR' });
  await blocked.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Denied', 'SecurityError'); } }); });
  const blockedPage = await blocked.newPage();
  await blockedPage.goto('/');
  await choose(blockedPage, 'de');
  await blocked.close();
});
test('manual switch persists across reload and keyboard exposes active choice', async ({ page }) => {
  await page.goto('/');
  await choose(page, 'de');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  const english = switcher(page).getByRole('button').nth(1);
  await english.focus();
  await english.press('Enter');
  await expect(english).toHaveAttribute('aria-pressed', 'true');
  await expect(switcher(page).getByRole('button').first()).toHaveAttribute('aria-pressed', 'false');
});
test('desktop language changes preserve chat, pending answer, carousel, tech details and project DOM', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/');
  await ready(page);
  await choose(page, 'de');
  await page.locator('.about-chat-suggestions button').first().click();
  const questionCount = await page.locator('.about-chat-message--visitor').count();
  await page.evaluate(() => {
    Object.assign(window, { savedChat: document.querySelector('.about-chat'), savedHero: document.querySelector('.hero-title'), savedCarousel: document.querySelector('.desktop-project-carousel'), savedTech: document.querySelector('.tech-loop-track'), loadMarker: 'same-document', introRestarts: 0 });
    document.addEventListener('animationstart', event => { if (/heroReveal|heroName|portraitIntro/.test((event as AnimationEvent).animationName)) (window as unknown as { introRestarts: number }).introRestarts++; });
  });
  await choose(page, 'en');
  await expect(page.locator('.about-chat-message--visitor')).toHaveCount(questionCount);
  await expect(page.locator('.about-chat-message--visitor').last()).toContainText('What sets you apart?');
  await expect(page.locator('.about-chat-message--assistant').last()).toContainText('My strength lies', { timeout: 10000 });
  expect(await page.evaluate(() => {
    const w = window as unknown as Record<string, unknown>;
    return w.savedChat === document.querySelector('.about-chat') && w.savedHero === document.querySelector('.hero-title') && w.savedCarousel === document.querySelector('.desktop-project-carousel') && w.savedTech === document.querySelector('.tech-loop-track') && w.loadMarker === 'same-document' && w.introRestarts === 0;
  })).toBe(true);
  await page.locator('.tech-token').first().focus();
  await page.locator('.tech-token').first().press('Enter');
  await expect(page.locator('.tech-detail')).toBeVisible();
  await choose(page, 'de');
  await expect(page.locator('.tech-detail')).toBeVisible();
  await expect(page.locator('.tech-detail p').first()).toContainText('Entwicklung komponentenbasierter');
  await page.locator('.tech-close').click();
  await page.locator('.carousel-occurrence:not([inert]) .project-card').first().click();
  await page.locator('.portfolio-view').waitFor();
  const title = await page.locator('.portfolio-title').textContent();
  await page.locator('.portfolio-pagination .swiper-pagination-bullet').nth(1).click();
  await expect(page.locator('.portfolio-pagination .swiper-pagination-bullet').nth(1)).toHaveClass(/swiper-pagination-bullet-active/);
  const scroll = await page.locator('.portfolio-sidebar').evaluate(el => { el.scrollTop = 80; return el.scrollTop; });
  await page.evaluate(() => Object.assign(window, { savedProject: document.querySelector('.portfolio-view'), savedSwiper: document.querySelector('.portfolio-swiper') }));
  await choose(page, 'en');
  expect(await page.evaluate(() => {
    const w = window as unknown as Record<string, unknown>;
    return w.savedProject === document.querySelector('.portfolio-view') && w.savedSwiper === document.querySelector('.portfolio-swiper');
  })).toBe(true);
  await expect(page.locator('.portfolio-pagination .swiper-pagination-bullet').nth(1)).toHaveClass(/swiper-pagination-bullet-active/);
  await expect(page.locator('.portfolio-pagination .swiper-pagination-bullet').first()).toHaveAttribute('aria-label', 'Go to image 1');
  const position = await page.locator('.portfolio-sidebar').evaluate(el => ({ top: el.scrollTop, max: el.scrollHeight - el.clientHeight }));
  expect(Math.abs(position.top - Math.min(scroll, position.max))).toBeLessThanOrEqual(1);
  await choose(page, 'de');
  await expect(page.locator('.portfolio-title')).toHaveText(title!);
});
const matrix = [[320, 740], [360, 800], [390, 844], [430, 932], [768, 1024], [1280, 800], [1920, 1080], [2560, 1440], [3840, 2160]];
for (const [width, height] of matrix) test(`both languages and all views at ${width}x${height}`, async ({ page }, info) => {
  test.setTimeout(180000);
  await page.setViewportSize({ width, height });
  await page.goto('/');
  await ready(page);
  for (const language of ['de', 'en'] as const) {
    await ready(page);
    await choose(page, language);
    await noOverflow(page);
    const buttons = switcher(page).getByRole('button');
    for (let i = 0; i < 2; i++) { const box = await buttons.nth(i).boundingBox(); expect(Math.round(box!.width)).toBeGreaterThanOrEqual(44); expect(Math.round(box!.height)).toBeGreaterThanOrEqual(44); }
    if (width <= 1000) {
      const name = await page.locator('.hero-name').boundingBox();
      const toggle = await switcher(page).boundingBox();
      expect(toggle!.x).toBeGreaterThanOrEqual(name!.x + name!.width);
      expect(Math.abs(toggle!.y - name!.y)).toBeLessThanOrEqual(4);
    }
    if (info.project.name === 'chromium-mobile' && [390, 1920].includes(width)) {
      await mkdir('artifacts/i18n/screenshots', { recursive: true });
      await page.screenshot({ path: `artifacts/i18n/screenshots/${language}-${width <= 1000 ? 'mobile' : 'desktop'}.png`, fullPage: true });
    }
    for (const view of ['about', 'projects', 'contact', 'impressum', 'datenschutz']) {
      if (width <= 1000) {
        if (['impressum', 'datenschutz'].includes(view)) await page.locator('.footer button').nth(view === 'impressum' ? 0 : 1).click();
        else await page.locator('.mobile-navigation button').nth(['about', 'projects', 'contact'].indexOf(view)).click();
        await page.locator('.mobile-close').waitFor();
        await expect(switcher(page)).toHaveCount(0);
        await noOverflow(page);
        if (view === 'projects') {
          for (const card of await page.locator('.project-mobile-card').all()) await expect(card).toBeVisible();
          await page.locator('.project-mobile-card').first().click();
          await page.locator('.portfolio-mobile').waitFor();
          await noOverflow(page);
          await expect(page.locator('.portfolio-mobile h3').first()).toHaveText(language === 'de' ? 'Meine Aufgaben' : 'My responsibilities');
          await page.locator('.mobile-close').click();
          await page.locator('.projects-mobile').waitFor();
        }
        await page.locator('.mobile-close').click();
        await page.locator('.mobile-navigation').waitFor();
      } else {
        if (view === 'about' && !await page.locator('.profile-about-button').isVisible()) { await expect(page.locator('.profile-content .about-content')).toBeVisible(); continue; }
        if (view === 'projects') { await page.locator('.carousel-occurrence:not([inert]) .project-card').first().click(); await page.locator('.portfolio-view').waitFor(); }
        else if (['impressum', 'datenschutz'].includes(view)) await page.locator('.footer button').nth(view === 'impressum' ? 0 : 1).click();
        else if (view === 'about') await page.getByText(language === 'de' ? 'Mehr über mich' : 'More about me', { exact: true }).click();
        else await page.locator('.contact-button').click();
        await page.locator('.overlay-backdrop').waitFor();
        await expect(switcher(page)).toBeVisible();
        const close = await page.locator('.overlay-close').boundingBox();
        const toggle = await switcher(page).boundingBox();
        expect(close!.x >= toggle!.x + toggle!.width || close!.y >= toggle!.y + toggle!.height || toggle!.x >= close!.x + close!.width || toggle!.y >= close!.y + close!.height).toBe(true);
        await noOverflow(page);
        await page.locator('.overlay-close').click();
        await expect(page.locator('.overlay-backdrop')).toHaveCount(0);
      }
      await expect(page.locator('html')).toHaveAttribute('lang', language);
    }
  }
});
