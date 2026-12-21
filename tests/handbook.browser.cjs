// E571/755/758: the V8 picker belongs to the vehicle, even after a fold.
// Check the live element on each side of a navigation change, not just URLs.
const pw=require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const assert=require('node:assert/strict');
const root=process.env.ROOT||'http://127.0.0.1:4174/';
const engine=process.env.ENGINE||'chromium';
const cases=require('./review-windows.cjs');
(async()=>{
  const browser=await pw[engine].launch(process.env.TEST_PROXY?{proxy:{server:process.env.TEST_PROXY}}:{});
  try {
    const page=await browser.newPage({viewport:{width:1610,height:1090},reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const live='.journey:not([hidden])';
    const at=async id=>page.waitForFunction(id=>window.HimaBench?.snapshot().record?.pageId===id,id);
    const click=async (code,id)=>{await page.locator(live+' [data-go="'+code+'"]').first().click();await at(id)};
    await page.goto(root+'os7.html?os=harmony&model=xt&pose=2&motion=reduce&page=service&sample=manual');
    await at('manual');
    await click('manualModels','manualModels');
    const seam=await page.evaluate(()=>{
      const title=document.querySelector('.journey[data-journey=manual] .replica-route-header');
      const panel=document.querySelector('.journey[data-journey=manualModels] .j-flow');
      return panel.getBoundingClientRect().top-title.getBoundingClientRect().bottom;
    });
    assert(Math.abs(seam)<1,'model list misses the header by '+seam);
    await click('bookModel:V8','manual');
    await click('manualVersion','manualVersion');
    await click('option:1','manual');
    await page.waitForFunction(()=>new URLSearchParams(location.search).get('manualVersion')==='1');
    await click('book:1','manual');
    await click('manualVersion','manualVersion');
    await page.waitForFunction(()=>new URLSearchParams(location.search).get('guideTab')==='book');
    await page.reload();
    await at('manualVersion');
    const issues=await page.evaluate(async cases=>{
      const $=id=>document.getElementById(id), issues=[];
      const manual=document.querySelector('#screen .journey[data-journey=manual]');
      const menu=document.querySelector('.journey[data-journey=manualVersion]:not([hidden])');
      const image=manual.querySelector('.hs-manual>img');
      await image.decode();
      await document.fonts.ready;
      for(const c of cases){
        Object.assign(BenchHost.cfg,{os:c.os,model:c.model,pose:c.pose,basis:'engineering'});
        for(const k of ['width','height','fold','split'])$(k).value=c[k]??(k==='fold'?'none':1);
        $('bigText').checked=!!c.big;
        BenchHost.refresh();
        await new Promise(requestAnimationFrame);
        const panel=menu.querySelector('.j-flow');
        const rect=panel.getBoundingClientRect();
        const root=menu.getBoundingClientRect(), scale=root.width/menu.offsetWidth;
        const button=manual.querySelector('[data-go=manualVersion]'), at=button.getBoundingClientRect();
        const head=manual.querySelector('.j-flow').getBoundingClientRect().top;
        const left=Math.abs(at.left-rect.left)/scale;
        const top=(rect.top-at.bottom)/scale;
        const bottom=(root.bottom-rect.bottom)/scale;
        const selected=menu.querySelector('[aria-pressed=true]');
        const book=manual.querySelector('[data-go="book:1"]');
        const L=BenchHost.layout();
        const m=HimaArt.measureImage(image);
        if (!button.textContent.includes('纯电版') || selected?.dataset.go!=='option:1' || !book.matches('.on') ||
            !image.src.endsWith('manual-v8.jpg') || m.croppedPercent || m.stretched ||
            !HimaBench.snapshot().record.gaps.includes('缺截图') ||
            left>1 || Math.abs(top-8)>1 || rect.top<head || bottom<L.bottom-1 ||
            panel.clientHeight<46 || panel.scrollWidth>panel.clientWidth+1 ||
            HimaComponents.create(L).find(image)?.id!=='journey.manualCover' ||
            HimaComponents.create(L).find(selected)?.id!=='journey.manual' ||
            HimaArt.forElement(image)?.id!=='art.handbook')
          issues.push({c,left,top,bottom,min:L.bottom,height:panel.clientHeight,
            asset:image.getAttribute('src'),rule:HimaComponents.create(L).find(image)?.id,menu:HimaComponents.create(L).find(selected)?.id,
            gap:HimaBench.snapshot().record.gaps,book:book.className,selected:selected?.dataset.go});
      }
      return issues;
    },cases);
    assert(!issues.length,JSON.stringify([issues.length,...issues.slice(0,3)]));
    await page.keyboard.press('Escape');await at('manual');
    assert.equal(await page.locator(live+' .hs-manual .on').textContent(),'用户手册');
    assert.match(await page.locator(live+' .hs-manual').innerText(),/纯电版/);
    await click('manualModels','manualModels');
    await click('bookModel:M6','manual');
    assert.match(await page.locator(live+' .hs-manual>img').getAttribute('src'),/manual6.webp/);
    assert.deepEqual(errors,[]);
    console.log(engine,cases.length,'V8 menu positions and handoff, electric choice, reload, return to M6 PASS');
  } finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
