// Public project art can travel by link. User files never become URL sources.
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const assert = require('node:assert/strict');
const engine=process.env.ENGINE || 'chromium';
const root=process.env.ROOT || 'http://127.0.0.1:4174/';
const local=/^http:\/\/(127\.0\.0\.1|localhost)\b/.test(root);
(async()=>{
  const b=await pw[engine].launch(process.env.TEST_PROXY ? {proxy:{server:process.env.TEST_PROXY}} : {});
  try {
    const p=await b.newPage({viewport:{width:1440,height:960},reducedMotion:'reduce'});
    p.setDefaultTimeout(local?8500:35000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if(r.method()!=='GET'||new URL(r.url()).hostname==='example.invalid') errors.push(r.url());});
    // No system clipboard changes during regression. Exercise both OS outcomes.
    await p.addInitScript(()=>{
      Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>{
        if (window.rejectClipboard) throw Error('test disabled');
        window.lastLink=s;
      }}});
    });
    const ready=()=>p.waitForFunction(()=>document.querySelector('#mediaGuide').open &&
      document.querySelector('#artTest').getAttribute('aria-busy')==='false' &&
      document.querySelector('#artSource img').naturalWidth && document.querySelectorAll('#artPreviews figure').length===3);
    const view=()=>p.evaluate(()=>({
      asset:document.querySelector('#artSource img').src,
      sizes:[...document.querySelectorAll('#artPreviews figure')].map(n=>n.dataset.size),
      targets:[...document.querySelectorAll('.art-targets select')].map(n=>n.value),
      box:[...document.querySelectorAll('#subjectFields input')].map(n=>n.value),
      scale:document.querySelector('#artScale').value,
      point:[document.querySelector('#alignX').value,document.querySelector('#alignY').value],
      mode:document.querySelector('#artSet').value,
      opt:document.querySelector('#artOptimize').getAttribute('aria-pressed'),
      safety:document.querySelector('#artSafety').innerText,
      result:document.querySelector('#artReuse p').innerText
    }));
    await p.goto(root+'os7.html?page=discover&os=harmony&model=xt&pose=1&art=discover&artSet=bundle');
    await ready();
    await p.selectOption('#artCurrent select','1');await ready();
    await p.selectOption('.art-targets label:nth-child(2) select','art.shopping');
    await p.click('#artCrop');await p.click('#drawSubject');
    await p.selectOption('#artScale','3');
    for (const [i,v] of ['4','10','92','88'].entries()) await p.locator('#subjectFields input').nth(i).fill(v);
    await p.locator('#alignX').press('End');
    await p.click('#artOptimize');
    await p.click('#artShare');
    const link=await p.evaluate(()=>window.lastLink);
    const q=new URL(link).searchParams;
    assert.equal(q.get('artItem'),'1');assert.equal(q.get('artOpt'),'1');assert.equal(q.get('artPoint'),'100,50');
    assert.equal(q.get('artBox'),'4,10,92,88');
    assert.equal(q.get('artUse'),'discover,shopping,product');
    assert.ok(!link.includes('blob:') && !link.includes('.webp'));
    const previous=await view();
    await p.goto('about:blank');
    await p.goto(link);
    await ready();
    assert.deepEqual(await view(),previous);
    await p.evaluate(()=>{window.rejectClipboard=true;});
    await p.click('#artShare');
    assert.equal(await p.locator('#artManualLink').inputValue(),link);
    await p.setViewportSize({width:320,height:800});
    assert.ok(await p.locator('#artDetail').evaluate(n=>n.scrollWidth<=n.clientWidth+1));
    await p.setViewportSize({width:1440,height:960});
    await p.keyboard.press('Escape');
    await p.waitForFunction(()=>![...new URL(location.href).searchParams.keys()].some(k=>k.startsWith('art')));
    assert.equal(new URL(p.url()).searchParams.get('pose'),'1');
    console.log(engine,'public trial, selected artwork, shared crop and clipboard fallback PASS');
    // Synthetic failures only in the local run. Live smoke uses real assets.
    if (local) {
      await p.goto(root+'os7.html?page=discover&os=ios&model=duo&art=discover&artSet=bundle&artBox=88,90,45,0&artUse=product,product,media&artItem=999&artPoint=12,135&artSource=https://example.invalid/');
      await ready();
      const normal=await view();
      assert.deepEqual(normal.targets,['art.discover','art.event','art.product']);
      assert.deepEqual(normal.point,['50','50']);
      assert.ok(await p.locator('#subjectEditor').isHidden());
      const choose=key=>p.click('#artList [data-art="art.'+key+'"]');
      let release;
      const stalled=new Promise(r=>release=r);
      const pattern='**/device-20261102/select-banner.png';
      await p.route(pattern,async route=>{await stalled;await route.continue().catch(()=>{});},{times:1});
      const seen=p.waitForRequest(pattern);
      await choose('shopping');await seen;
      assert.ok(await p.locator('#artPending').isVisible());
      assert.equal(await p.locator('#artPreviews img').count(),0);
      assert.ok(await p.locator('#artExportJSON').isDisabled());
      assert.ok(await p.locator('#artShare').isHidden());
      await choose('charge');await ready();
      release();await p.waitForLoadState('networkidle');
      assert.match((await view()).asset,/service-banner\.png/);
      // Use a different resource so the cancelled load's memory cache cannot
      // satisfy the failure probe in WebKit.
      const broken='**/research/20261102/assets/campaign-hero.png';
      await p.route(broken,r=>r.fulfill({status:503,headers:{'Cache-Control':'no-store'},body:''}),{times:1});
      const failed=p.waitForResponse(r=>r.url().endsWith('campaign-hero.png') && r.status()===503);
      await choose('campaign');await failed;
      await p.locator('#artReload').waitFor();
      assert.equal(await p.locator('#artPreviews img').count(),0);
      assert.ok(await p.locator('#artProof').isHidden());
      await p.click('#artReload');await ready();
      assert.match((await view()).asset,/campaign-hero\.png/);
      assert.ok(await p.locator('#artExportJSON').isEnabled());
      assert.ok(await p.locator('#artShare').isVisible());
      console.log(engine,'invalid input, stale image cancellation, no stale measurements and retry PASS');
    }
    assert.deepEqual(errors,[]);
  } finally {await b.close();}
})();
