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
    await p.check('#inspect');
    const banner=p.locator('#screen .service-content .charging-card > img');
    await banner.hover();await banner.click();
    await p.waitForFunction(()=>BenchHost.foldSelection()?.name==='充电卡片');
    const r=await p.locator('#foldSlider').boundingBox();
    const move=x=>p.mouse.move(r.x+9+(r.width-18)*x,r.y+r.height/2);
    await move(1); await p.mouse.down(); await move(.78);
    await p.locator('#foldGhost').waitFor({state:'attached'});
    await p.waitForTimeout(500);
    assert.equal(await p.locator('#foldMetric').innerText(),'充电卡片');
    await p.screenshot({path:'docs/fold-stage.jpg',quality:91});
    await p.mouse.up();
    await p.goto(root+'os7.html?os=harmony&model=xt&pose=1&page=discover&sample=announcements&inspect=true&motion=reduce');
    const target=p.locator('.journey:not([hidden]) .o-bulletins .o-news>img').first();
    await target.hover();await target.click();
    await p.waitForFunction(()=>document.getElementById('rowDiagram')?.children.length===2&&
      document.getElementById('pin').textContent==='解锁');
    await p.mouse.move(0,0);
    await p.screenshot({path:'docs/grid-inspection.jpg',quality:92});
    await p.setViewportSize({width:1520,height:1650});
    await p.goto(root+'os7.html?page=discover&os=harmony&model=xt&art=discover&artSet=bundle');
    await p.waitForFunction(()=>document.querySelector('#mediaGuide').open && document.querySelector('#artSource img').naturalWidth);
    // The full list scrolls independently. Show the actual Banner filter
    // instead of enlarging the dialog until all unrelated sections fit.
    await p.fill('#artSearch','banner');
    await p.click('#artCrop');
    await p.click('#drawSubject');
    // The observed banner includes baked text. Protect the headline and product, not just the center.
    for (const [i,n] of [4,10,92,88].entries()) await p.locator('#subjectFields input').nth(i).fill(String(n));
    await p.click('#artOptimize');
    await p.locator('#mediaGuide').evaluate(d=>d.querySelectorAll('*').forEach(e=>{if(e.scrollTop)e.scrollTop=0;}));
    await p.mouse.move(0,0);
    await p.waitForTimeout(300);
    await p.waitForFunction(()=>document.querySelector('#artList [data-art="art.discover"]'));
    for (const id of ['#artDetail','#artList']) {
      assert.ok(await p.locator(id).evaluate(el=>el.scrollHeight<=el.clientHeight),id+' clipped in the handoff image');
    }
    await p.locator('#mediaGuide').screenshot({path:'docs/artwork.jpg',quality:91});
    await p.setViewportSize({width:1460,height:1400});
    await p.goto(root+'docs/fold/index.html#key=service-0&mode=fold&model=xt&grid=1');
    await p.waitForFunction(()=>document.querySelectorAll('#plans section').length===3 &&
      [...document.querySelectorAll('#grid img')].every(img=>img.naturalWidth>0));
    await p.evaluate(()=>document.fonts.ready);
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    assert.deepEqual(await p.locator('#grid .guideline').evaluateAll(es=>es.map(e=>e.childElementCount)),[4,8,12]);
    const h=await p.locator('#plans').evaluate(el=>Math.ceil(el.getBoundingClientRect().bottom+12));
    assert.ok(h<=1400,'layout table clipped');
    await p.screenshot({path:'docs/fold-grid.jpg',clip:{x:0,y:0,width:1460,height:h},quality:92});
    await p.setViewportSize({width:1536,height:1000});
    await p.goto(root+'docs/fold/contact/ledger.html#car-0&scope=triple&grid=1');
    await p.waitForSelector('#photos[data-ready]');
    await p.evaluate(()=>document.fonts.ready);
    await p.mouse.move(1,1);
    assert.deepEqual(await p.locator('#photos [data-key="car-0"]').evaluateAll(a=>a.map(s=>s.dataset.mini)),
      ['xt2','xt1','xt0','tri1','tri0']);
    await p.screenshot({path:'docs/fold-overview.jpg',quality:93});
    await p.setViewportSize({width:320,height:640});
    await p.goto(root+'os7.html?page=service&sample=contact&stateId=empty&os=harmony&model=xt&pose=2&motion=reduce');
    await p.fill('.journey:not([hidden]) textarea','检查轮胎气压');
    await p.locator('#stageFocus').focus();
    await p.mouse.move(0,0);
    await p.evaluate(()=>document.fonts.ready);
    for(const [pose,tag] of [[2,'single'],[1,'double'],[0,'triple']]){
      await p.locator('#foldStops [data-pose="'+pose+'"]').click();
      await p.waitForFunction(n=>BenchHost.cfg.pose===n && !document.getElementById('foldGhost'),pose);
      await p.mouse.move(0,0);
      await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))));
      assert.equal(await p.locator('.journey:not([hidden]) textarea').inputValue(),'检查轮胎气压');
      assert(await p.locator('#modelTitle').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      await p.screenshot({path:'docs/host-320-'+tag+'.jpg',quality:95});
    }
    assert.deepEqual(issues,[]);
  } finally { await browser.close(); }
})();
