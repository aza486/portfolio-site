import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const desktopIds=['project-a','project-e','project-b'];
const mobileIds=['project-e','project-a','project-b','project-d','project-f','project-c','project-g'];
async function clock(page:Page) {
  const start=new Date('2026-12-09T12:00:00Z');
  await page.clock.install({time:start});
  await page.clock.pauseAt(new Date(start.getTime()+10));
  await page.addInitScript(()=>{
    const events:{id:string|null; index:string|null; time:number}[]=[];
    Object.assign(window,{featuredEvents:events});
    new MutationObserver(records=>{
      for(const [i,r] of records.entries()) {
        const el=r.target as HTMLElement;
        const next=records.slice(i+1).find(n=>n.target===el && n.attributeName===r.attributeName);
        const value=next ? next.oldValue : el.getAttribute(r.attributeName!);
        if(r.attributeName==='class' && (value??'').split(' ').includes('is-featured') && !(r.oldValue??'').split(' ').includes('is-featured'))
          events.push({id:el.querySelector('[data-project-id]')?.getAttribute('data-project-id')??null,index:el.closest('[data-index]')?.getAttribute('data-index')??null,time:performance.now()});
        if(r.attributeName==='data-featured-highlight' && value!==null && r.oldValue===null)
          events.push({id:el.closest('[data-project-id]')?.getAttribute('data-project-id')??null,index:null,time:performance.now()});
      }
    }).observe(document,{subtree:true,attributes:true,attributeOldValue:true,attributeFilter:['class','data-featured-highlight']});
  });
}
const events=(page:Page)=>page.evaluate(()=>(window as unknown as {featuredEvents:{id:string;index:string;time:number}[]}).featuredEvents);
const visible=(page:Page)=>page.locator('.carousel-occurrence:not([inert])').evaluateAll(nodes=>nodes.map(el=>({index:el.getAttribute('data-index'),id:el.querySelector('[data-project-id]')!.getAttribute('data-project-id'),y:el.getBoundingClientRect().y})).sort((a,b)=>a.y-b.y));
async function desktopIntro(page:Page) {
  await page.goto('/');
  await page.evaluate(()=>document.fonts.ready);
  await page.clock.runFor(11000);
  expect(await events(page)).toEqual([]);
  expect((await visible(page)).map(p=>p.id)).toEqual(desktopIds);
  await expect(page.locator('.contact-button')).toHaveCSS('opacity','1',{timeout:10000});
  expect(await events(page)).toEqual([]);
  await page.clock.runFor(800);
  await expect.poll(async()=>(await events(page)).map(e=>e.id)).toEqual(['project-e']);
}

test.describe('desktop featured sequence',()=>{
  test.use({isMobile:false});
  for(const [width,height] of [[1920,1080],[3840,2160]]) test(`intro, initial slots, looping, interaction and language at ${width}`,async({page},info)=>{
    test.setTimeout(120000);
    await page.setViewportSize({width,height});
    await clock(page);
    await desktopIntro(page);
    expect((await events(page))[0].time).toBeGreaterThanOrEqual(11700);
    if(info.project.name==='chromium-mobile') {
      await mkdir('artifacts/bewerbius-featured/screenshots',{recursive:true});
      await page.screenshot({path:`artifacts/bewerbius-featured/screenshots/desktop-${width}.png`});
    }
    await page.clock.runFor(90000);
    const highlights=await events(page);
    expect(new Set(highlights.map(e=>e.index)).size).toBe(highlights.length);
    expect(new Set(highlights.map(e=>e.id))).toEqual(new Set(['project-e','project-a','project-b']));
    expect(highlights.slice(1,4).map(e=>e.id)).toEqual(['project-a','project-e','project-b']);
    const before=await visible(page);
    await page.evaluate(()=>Object.assign(window,{savedCarousel:document.querySelector('.desktop-project-carousel')}));
    for(const lang of ['de','en']) {
      await page.locator(`.language-switch button[lang="${lang}"]`).click();
      expect(await visible(page)).toEqual(before);
      expect(await page.evaluate(()=>(window as unknown as {savedCarousel:Element}).savedCarousel===document.querySelector('.desktop-project-carousel'))).toBe(true);
    }
    await page.locator('.carousel-controls button').click();
    await page.mouse.move(0,0);
    const paused=await visible(page);
    await page.clock.runFor(16000);
    expect(await visible(page)).toEqual(paused);
    const highlightCount=(await events(page)).length;
    const reachable=new Set<string|null>();
    const carousel=page.locator('.desktop-project-carousel');
    for(let i=0;i<7;i++) {
      for(const item of await visible(page)) reachable.add(item.id);
      await carousel.focus();
      await page.keyboard.press('ArrowDown');
      await page.clock.runFor(900);
    }
    expect(reachable).toEqual(new Set(mobileIds));
    expect((await events(page)).length).toBe(highlightCount);
    const manual=await visible(page);
    await page.locator('.carousel-controls button').click();
    await page.locator('.language-switch button').first().focus();
    await page.mouse.move(0,0);
    await page.clock.runFor(8000);
    expect(await visible(page)).not.toEqual(manual);
  });
  test('returning automatically to a highlighted occurrence does not replay its highlight',async({page})=>{
    await page.setViewportSize({width:1920,height:1080});
    await clock(page);
    await desktopIntro(page);
    const carousel=page.locator('.desktop-project-carousel');
    await carousel.focus();
    for(let i=0;i<2;i++) {
      await page.keyboard.press('ArrowUp');
      await page.clock.runFor(900);
    }
    await page.locator('.language-switch button').first().focus();
    await page.mouse.move(0,0);
    await page.clock.runFor(8000);
    expect((await visible(page)).map(p=>p.index)).toEqual(['-1','0','1']);
    expect((await events(page)).map(e=>e.id)).toEqual(['project-e']);
  });
  test('reduced motion retains initial order and disables highlights and autoplay',async({page})=>{
    await page.setViewportSize({width:1920,height:1080});
    await page.emulateMedia({reducedMotion:'reduce'});
    await clock(page);
    await page.goto('/');
    await page.clock.runFor(30000);
    expect((await visible(page)).map(p=>p.id)).toEqual(desktopIds);
    expect(await events(page)).toEqual([]);
    await page.locator('.desktop-project-carousel').focus();
    await page.keyboard.press('ArrowDown');
    await page.clock.runFor(100);
    expect((await visible(page)).map(p=>p.id)).toEqual(['project-e','project-b','project-d']);
  });
});

for(const width of [390,768]) test(`mobile visibility and three-feature sequence at ${width}`,async({page},info)=>{
  await page.setViewportSize({width,height:1024});
  await clock(page);
  await page.goto('/');
  await page.evaluate(()=>{
    const state={mobileView:'about',portfolioOrigin:'home',contactOrigin:'home'};
    history.pushState(state,''); dispatchEvent(new PopStateEvent('popstate',{state}));
  });
  await page.clock.runFor(1200);
  await page.locator('.projects-carousel').waitFor();
  await page.locator('.projects-carousel').scrollIntoViewIfNeeded();
  await expect.poll(async()=>(await events(page)).map(e=>e.id)).toEqual(['project-e']);
  expect(await page.locator('.projects-carousel-card').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('data-project-id')))).toEqual(mobileIds);
  if(info.project.name==='chromium-mobile') {
    await mkdir('artifacts/bewerbius-featured/screenshots',{recursive:true});
    await page.screenshot({path:`artifacts/bewerbius-featured/screenshots/mobile-${width}.png`});
  }
  for(const [i,id] of ['project-a','project-b'].entries()) {
    await page.clock.runFor(7100);
    await expect.poll(async()=>(await events(page)).map(e=>e.id)).toEqual(['project-e',...['project-a','project-b'].slice(0,i+1)]);
    await expect(page.locator('.swiper-slide-active [data-project-id]')).toHaveAttribute('data-project-id',id);
  }
  await page.clock.runFor(15000);
  expect((await events(page)).map(e=>e.id)).toEqual(['project-e','project-a','project-b']);
  await page.locator('.projects-carousel').evaluate(el=>{
    const swiper=(el as HTMLElement & {swiper:{slideTo:(i:number,s:number)=>void}}).swiper;
    for(let i=0;i<7;i++) swiper.slideTo(i,0);
  });
  await expect(page.locator('.swiper-slide-active [data-project-id]')).toHaveAttribute('data-project-id','project-g');
  expect((await events(page)).map(e=>e.id)).toEqual(['project-e','project-a','project-b']);
});

test('mobile language changes retain swiper DOM, active position and featured sequence',async({page})=>{
  await clock(page);
  await page.goto('/tests/browser/fixtures/featuredLanguage.html');
  await expect.poll(async()=>(await events(page)).map(e=>e.id)).toEqual(['project-e']);
  await page.clock.runFor(7100);
  await expect.poll(async()=>(await events(page)).map(e=>e.id)).toEqual(['project-e','project-a']);
  await page.evaluate(()=>Object.assign(window,{savedSwiper:document.querySelector('.projects-carousel')}));
  for(const lang of ['de','en']) {
    await page.locator(`.language-switch button[lang="${lang}"]`).click();
    await expect(page.locator('.swiper-slide-active [data-project-id]')).toHaveAttribute('data-project-id','project-a');
    expect(await page.evaluate(()=>(window as unknown as {savedSwiper:Element}).savedSwiper===document.querySelector('.projects-carousel'))).toBe(true);
  }
  await page.clock.runFor(7100);
  await expect.poll(async()=>(await events(page)).map(e=>e.id)).toEqual(['project-e','project-a','project-b']);
});
