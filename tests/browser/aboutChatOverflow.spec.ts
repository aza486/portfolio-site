import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';

const phase = process.env.ABOUT_CHAT_PHASE ?? 'after';
async function measure(page: Page) {
  return page.evaluate(() => {
    const selectors = ['html','body','#root','.home-view','.home-main','.profile-section','.profile-content','.about-content','.about-chat','.about-chat-header','.about-chat-scroll','.about-chat-messages','.about-chat-footer'];
    const boxes = Object.fromEntries(selectors.map(selector => {
      const el = document.querySelector<HTMLElement>(selector);
      if (!el) return [selector, null];
      const r = el.getBoundingClientRect(), s = getComputedStyle(el);
      return [selector, { x:r.x+scrollX, y:r.y+scrollY, width:r.width, height:r.height, scrollHeight:el.scrollHeight, clientHeight:el.clientHeight, scrollTop:el.scrollTop, overflowY:s.overflowY, position:s.position, transform:s.transform }];
    }));
    return { pageHeight:document.documentElement.scrollHeight, windowY:scrollY, viewport:innerHeight, boxes,
      hiddenText:[...document.querySelectorAll<HTMLElement>('.about-chat-sr-only')].map(el=>({text:el.textContent?.slice(0,40), y:el.getBoundingClientRect().y+scrollY, height:el.getBoundingClientRect().height, containingBlock:el.offsetParent?.className, contained:document.querySelector('.about-chat-scroll')?.contains(el.offsetParent)})) };
  });
}
async function settle(page: Page) {
  await page.locator('.about-chat').evaluate(async el => {
    await Promise.all(el.getAnimations({subtree:true}).filter(a=>a.effect?.getComputedTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{})));
  });
}
for (const [width,height] of [[1280,800],[1920,1080],[2560,1440],[3840,2160],[768,1024],[390,844],[320,740]]) {
  test.describe(`${width}x${height}`, () => {
  if (width > 1000) test.use({ isMobile: false });
  for (const language of ['de','en'] as const) test(`chat stays contained ${language} ${width}x${height}`, async ({page},info) => {
    test.setTimeout(180000);
    await page.setViewportSize({width,height});
    // Stream every answer at the reference size in both languages; the
    // responsive matrix also exercises the existing reduced-motion path.
    await page.emulateMedia({reducedMotion:width===1920?'no-preference':'reduce'});
    await page.goto('/');
    await page.locator(`.language-switch button[lang="${language}"]`).click();
    if (width<=1000) {
      await expect(page.locator('.mobile-navigation button').first()).toBeEnabled({timeout:30000});
      await page.locator('.mobile-navigation button').first().click();
      await page.locator('.about-mobile').waitFor();
      await page.locator('.app-view').evaluate(async el=>{await Promise.all(el.getAnimations().map(a=>a.finished.catch(()=>{})));});
    } else {
      await expect(page.locator('.contact-button')).toHaveCSS('opacity','1',{timeout:30000});
      await page.locator('.about-content').evaluate(async el=>{await Promise.all(el.getAnimations().map(a=>a.finished.catch(()=>{})));});
    }
    await page.evaluate(()=>document.fonts.ready);
    // Every available answer is exercised, including the longest responses.
    const measurements = [{label:'initial',...await measure(page)}];
    for (let i=1;i<8;i++) {
      await page.locator('.about-chat-suggestions button').first().click();
      await expect(page.locator('.about-chat-suggestions')).toHaveAttribute('data-busy','false',{timeout:15000});
      await expect(page.locator('.about-chat-message--visitor')).toHaveCount(i+1);
      await settle(page);
      measurements.push({label:`question-${i}`,...await measure(page)});
    }
    const scroll=page.locator('.about-chat-scroll');
    await expect.poll(()=>scroll.evaluate(el=>el.scrollHeight-el.clientHeight-el.scrollTop)).toBeLessThanOrEqual(2);
    const dir=`artifacts/about-chat-overflow/${phase}/${info.project.name}`;
    await mkdir(dir,{recursive:true});

    await writeFile(`${dir}/${language}-${width}-measurements.json`,JSON.stringify(measurements,null,2));
    const initial=measurements[0];
    for (const m of measurements) {
      expect.soft(Math.abs(m.boxes['.about-chat']!.height-initial.boxes['.about-chat']!.height),m.label+' chat height').toBeLessThanOrEqual(1);
      expect.soft(Math.abs(m.boxes['.about-chat']!.width-initial.boxes['.about-chat']!.width),m.label+' chat width').toBeLessThanOrEqual(1);
      expect.soft(Math.abs(m.boxes['.about-chat-header']!.y-initial.boxes['.about-chat-header']!.y),m.label+' header position').toBeLessThanOrEqual(1);
      const footer=m.boxes['.about-chat-footer']!, originalFooter=initial.boxes['.about-chat-footer']!;
      expect.soft(Math.abs(footer.y+footer.height-originalFooter.y-originalFooter.height),m.label+' footer anchor').toBeLessThanOrEqual(1);
      expect.soft(m.pageHeight,m.label+' page height').toBeLessThanOrEqual(initial.pageHeight+1);
      if(width>1000) expect.soft(m.windowY,m.label+' window scroll').toBe(initial.windowY);
    }
    for (const label of measurements.at(-1)!.hiddenText.slice(0,-1)) expect(label.contained).toBe(true);
    if(width>=1920) expect(initial.pageHeight).toBeLessThanOrEqual(height+1);
    await scroll.evaluate(el=>{el.scrollTop=0;});
    await expect.poll(()=>scroll.evaluate(el=>el.scrollTop)).toBe(0);
    if(width>1000) {
      await scroll.hover();
      await page.mouse.wheel(0,200);
      await expect.poll(()=>scroll.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
      await page.waitForTimeout(200);
      await scroll.evaluate(el=>{el.scrollTop=el.scrollHeight;});
      await page.mouse.wheel(0,500);
      await page.waitForTimeout(200);
      expect(await page.evaluate(()=>scrollY)).toBe(initial.windowY);
      await scroll.evaluate(el=>{el.scrollTop=0;});
      await page.mouse.wheel(0,-500);
      await page.waitForTimeout(200);
      expect(await page.evaluate(()=>scrollY)).toBe(initial.windowY);
      // Switch the real language control with a full chat; preserve history and outer dimensions.
      await page.locator(`.language-switch button[lang="${language==='de'?'en':'de'}"]`).click();
      await expect(page.locator('.about-chat-message--visitor')).toHaveCount(8);
      const switched=await measure(page);
      expect(switched.pageHeight).toBe(initial.pageHeight);
      expect(switched.windowY).toBe(initial.windowY);
      expect(switched.boxes['.about-chat']!.height).toBe(initial.boxes['.about-chat']!.height);
    } else {
      // The surrounding mobile document must still scroll normally.
      await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
      expect(await page.evaluate(()=>scrollY)).toBeGreaterThan(0);
    }
    if(width>1000) await page.locator(`.language-switch button[lang="${language}"]`).click();
    await scroll.evaluate(el=>{el.scrollTop=el.scrollHeight;});
    await page.screenshot({path:`${dir}/${language}-${width}-filled.png`,fullPage:true});
    await page.locator('.about-chat-menu-toggle').click();
    await page.locator('.about-chat-dropdown button').click();
    await expect(page.locator('.about-chat-message--visitor')).toHaveCount(1);
    const reset=await measure(page);
    expect(reset.boxes['.about-chat']!.height).toBe(initial.boxes['.about-chat']!.height);
    expect(reset.pageHeight).toBe(initial.pageHeight);
    // At small desktop heights even the initial answer can exceed the
    // message row by a few pixels; reset must stay within that initial range.
    expect(await scroll.evaluate(el=>el.scrollTop)).toBeLessThanOrEqual(Math.max(0,
      initial.boxes['.about-chat-scroll']!.scrollHeight-initial.boxes['.about-chat-scroll']!.clientHeight));
  });
  });
}

test.describe('desktop resize', () => {
test.use({ isMobile: false });
test('filled history survives desktop resizes and a language switch during streaming', async ({page}) => {
  test.setTimeout(120000);
  await page.setViewportSize({width:1920,height:1080});
  await page.goto('/');
  await expect(page.locator('.contact-button')).toHaveCSS('opacity','1',{timeout:30000});
  await page.locator('.about-chat-suggestions button').first().click();
  await expect(page.locator('.about-chat-suggestions')).toHaveAttribute('data-busy','true');
  await page.locator('.language-switch button[lang="de"]').click();
  await expect(page.locator('.about-chat-suggestions')).toHaveAttribute('data-busy','false',{timeout:15000});
  await page.emulateMedia({reducedMotion:'reduce'});
  for(let i=2;i<8;i++) {
    await page.locator('.about-chat-suggestions button').first().click();
    await expect(page.locator('.about-chat-message--visitor')).toHaveCount(i+1);
  }
  for (const [width,height] of [[1280,800],[2560,1440],[3840,2160],[1920,1080]]) {
    await page.setViewportSize({width,height});
    await expect(page.locator('.about-chat-message--visitor')).toHaveCount(8);
    if(width>=1920) await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollHeight)).toBeLessThanOrEqual(height+1);
    expect(await page.evaluate(()=>scrollY)).toBe(0);
    const filled=await measure(page);
    await page.locator('.about-chat-menu-toggle').click();
    await page.locator('.about-chat-dropdown button').click();
    const reset=await measure(page);
    expect(reset.boxes['.about-chat']!.height).toBe(filled.boxes['.about-chat']!.height);
    expect(reset.pageHeight).toBe(filled.pageHeight);
    for(let i=1;i<8;i++) {
      await page.locator('.about-chat-suggestions button').first().click();
      await expect(page.locator('.about-chat-message--visitor')).toHaveCount(i+1);
    }
  }
  await page.setViewportSize({width:768,height:1024});
  await expect(page.locator('.mobile-navigation button').first()).toBeEnabled({timeout:30000});
  await page.locator('.mobile-navigation button').first().click();
  await page.locator('.about-chat--mobile').waitFor();
  await page.setViewportSize({width:390,height:844});
  expect(await page.locator('.about-chat').evaluate(el=>el.clientHeight)).toBeGreaterThan(0);
  await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
  expect(await page.evaluate(()=>scrollY)).toBeGreaterThan(0);
  await page.locator('.mobile-close').click();
  await expect(page.locator('.mobile-navigation')).toBeVisible();
});

});
