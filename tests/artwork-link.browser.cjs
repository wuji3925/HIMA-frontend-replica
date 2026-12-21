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
      assert.ok(await p.locator('#artPreviews figure[data-size] span').first().isVisible());
      const pendingBox=await p.locator('#artTest').boundingBox();
      if(process.env.OUT) {
        const dest=process.env.OUT+'/';
        require('fs').mkdirSync(dest,{recursive:true});
        await p.locator('#artDetail').screenshot({path:dest+engine+'-art-download.jpg'});
      }
      assert.ok(pendingBox.height>=360,'loading must not collapse the guide');
      const loadingBar=await p.locator('#artPending').boundingBox();
      assert.ok(Math.abs(loadingBar.y-pendingBox.y)<1,'loading text must stay inside the panel');
      assert.ok(await p.locator('#artSet').isHidden());
      assert.ok(await p.locator('#artProof').isHidden());
      assert.equal(await p.locator('#artPreviews img').count(),0);
      assert.ok(await p.locator('#artExportJSON').isDisabled());
      assert.ok(await p.locator('#artShare').isHidden());
      await choose('charge');await ready();
      release();await p.waitForLoadState('networkidle');
      assert.match((await view()).asset,/service-banner\.png/);
      // Use a source outside Discover. WebKit can serve the hidden V8
      // channel from its image cache even when the network is intercepted.
      const broken='**/journeys/report-feature-0.jpg';
      await p.route(broken,r=>r.fulfill({status:503,headers:{'Cache-Control':'no-store'},body:''}),{times:1});
      const failed=p.waitForResponse(r=>r.url().endsWith('report-feature-0.jpg') && r.status()===503);
      await choose('drive-feature');await failed;
      await p.locator('#artReload').waitFor();
      assert.equal(await p.locator('#artPreviews figure').count(),0);
      assert.equal(await p.locator('#artPreviews img').count(),0);
      assert.ok(await p.locator('#artProof').isHidden());
      await p.click('#artReload');await ready();
      assert.match((await view()).asset,/report-feature-0\.jpg/);
      assert.ok(await p.locator('#artExportJSON').isEnabled());
      assert.ok(await p.locator('#artShare').isVisible());
      console.log(engine,'invalid input, stale image cancellation, no stale measurements and retry PASS');
      // The toolbar wraps on a narrow host. Measure the actual image frames
      // on both sides of a delayed response, not only the loaded screenshot.
      for(const width of [1440,768,320]) {
        const s=await b.newPage({viewport:{width,height:width>800?960:780}});
        s.on('pageerror',e=>errors.push(e.message));
        let resume;
        const gate=new Promise(r=>resume=r);
        try {
          const url=root+'os7.html?page=discover&os=harmony&model=xt&pose=1&art=shopping&artSet=cross';
          await s.route(pattern,async r=>{await gate;await r.continue();},{times:1});
          await s.goto(url,{waitUntil:'domcontentloaded'});
          const frames=stage=>s.evaluate(async stage=>{
            const panel=document.getElementById('artDetail');
            if(panel.scrollWidth>panel.clientWidth+1) throw Error(stage+': horizontal overflow');
            await document.fonts.ready;
            return [...document.querySelectorAll('#artPreviews figure>div')].map(node=>{
              const b=node.getBoundingClientRect();
              return [b.x,b.y,b.width,b.height];
            });
          },stage);
          await s.locator('#artPending').waitFor();
          const loading=await frames('pending');
          assert.equal(loading.length,3);
          const shot=phase=>process.env.OUT && s.locator('#artDetail').screenshot({
            path:process.env.OUT+'/'+engine+'-'+width+'-'+phase+'.jpg'
          });
          await shot('pending');
          resume();
          await s.locator('#artTest[aria-busy=false] #artPreviews img').first().waitFor();
          await s.evaluate(()=>Promise.all(Array.from(document.querySelectorAll('#artPreviews img'),i=>i.decode())));
          const shown=await frames('shown');
          await shot('ready');
          assert.deepEqual(shown,loading,'artwork shifted while loading at '+width);
        } finally {resume();await s.close();}
      }
      console.log(engine,'stationary image frames on slow load (320, 768, 1440) PASS');
    }
    assert.deepEqual(errors,[]);
  } finally {await b.close();}
})();
