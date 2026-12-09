import { expect, test } from '@playwright/test';

test.use({isMobile:false});
test('delayed scroll event after content growth keeps following, manual upward scroll stops it', async ({page}) => {
  await page.setViewportSize({width:1920,height:1080});
  await page.goto('/');
  await expect(page.locator('.contact-button')).toHaveCSS('opacity','1',{timeout:30000});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('.about-chat-suggestions button').first().click();
  await expect(page.locator('.about-chat-message--visitor')).toHaveCount(2);
  const scroll=page.locator('.about-chat-scroll');
  await expect.poll(()=>scroll.evaluate(el=>el.scrollHeight-el.clientHeight-el.scrollTop)).toBeLessThanOrEqual(2);
  // Reproduce streaming growth between setting scrollTop and delivery of its
  // scroll event. ResizeObserver runs after this task; no scrolling ancestor.
  await scroll.evaluate(el=>{
    const content=el.querySelector<HTMLElement>('.about-chat-messages')!;
    const growth=document.createElement('div');
    growth.id='stream-growth';
    growth.style.height='200px';
    content.append(growth);
    el.dispatchEvent(new Event('scroll',{bubbles:true}));
  });
  await expect.poll(()=>scroll.evaluate(el=>el.scrollHeight-el.clientHeight-el.scrollTop)).toBeLessThanOrEqual(2);
  await scroll.evaluate(el=>{
    el.scrollTop=0;
    el.dispatchEvent(new Event('scroll',{bubbles:true}));
    el.querySelector<HTMLElement>('#stream-growth')!.style.height='400px';
  });
  await page.waitForTimeout(100);
  expect(await scroll.evaluate(el=>el.scrollTop)).toBe(0);
  expect(await page.evaluate(()=>scrollY)).toBe(0);
  expect(await page.evaluate(()=>document.documentElement.scrollHeight)).toBe(1080);
});
