// Capture only project UI, never the local evidence folder or imported artwork.
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const root = process.env.ROOT || 'http://127.0.0.1:4174/';
(async()=>{
  const browser=await pw.chromium.launch();
  try {
    fs.mkdirSync('docs',{recursive:true});
    const p=await browser.newPage({viewport:{width:1536,height:1000},reducedMotion:'no-preference',locale:'zh-CN'});
    const issues=[];
    p.on('pageerror',e=>issues.push(e.message));
    p.on('response',r=>{if(r.status()>=400)issues.push(r.status()+' '+r.url());});
    await p.goto(root+'os7.html?os=harmony&model=xt&pose=0&page=service&vehicle=m6&motion=full');
    await p.waitForFunction(()=>window.HimaFold && window.HimaBench?.snapshot().record?.pageId==='service');
    await p.evaluate(()=>document.fonts.ready);
    const r=await p.locator('#foldSlider').boundingBox();
    const move=x=>p.mouse.move(r.x+9+(r.width-18)*x,r.y+r.height/2);
    await move(1); await p.mouse.down(); await move(.73);
    await p.locator('#foldGhost').waitFor({state:'attached'});
    await p.waitForTimeout(500);
    await p.screenshot({path:'docs/fold-stage.jpg',quality:91});
    await p.mouse.up();
    await p.setViewportSize({width:1520,height:1650});
    await p.goto(root+'os7.html?page=discover&os=harmony&model=xt&art=discover&artSet=bundle');
    await p.waitForFunction(()=>document.querySelector('#mediaGuide').open && document.querySelector('#artSource img').naturalWidth);
    await p.click('#artCrop');
    await p.click('#drawSubject');
    // The observed banner includes baked text. Protect the headline and product, not just the center.
    for (const [i,n] of [4,10,92,88].entries()) await p.locator('#subjectFields input').nth(i).fill(String(n));
    await p.click('#artOptimize');
    await p.locator('#mediaGuide').evaluate(d=>d.querySelectorAll('*').forEach(e=>{if(e.scrollTop)e.scrollTop=0;}));
    await p.mouse.move(0,0);
    await p.waitForTimeout(300);
    for (const id of ['#artDetail','#artList']) {
      assert.ok(await p.locator(id).evaluate(el=>el.scrollHeight<=el.clientHeight),id+' clipped in the handoff image');
    }
    await p.locator('#mediaGuide').screenshot({path:'docs/artwork.jpg',quality:91});
    assert.deepEqual(issues,[]);
  } finally { await browser.close(); }
})();
