// Check the actual visible part of a painted asset separately from object-fit.
// Also exercise the end of long material and transitions at a real scroll position.
const fs=require('node:fs'),assert=require('node:assert/strict');
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const engine=process.env.ENGINE||'chromium',root=process.env.ROOT||'http://127.0.0.1:4174/';
const out=process.env.OUT||'output/playwright/compact-art';
(async()=>{
  const b=await pw[engine].launch(process.env.TEST_PROXY?{proxy:{server:process.env.TEST_PROXY}}:{});
  const p=await b.newPage({viewport:{width:1600,height:1040},locale:'zh-CN',reducedMotion:'no-preference'});
  p.setDefaultTimeout(process.env.TEST_PROXY?45000:15000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()]);});
  fs.mkdirSync(out,{recursive:true});
  const el=s=>p.locator('.journey:not([hidden]) '+s).first();
  const ready=async scene=>{
    await p.waitForFunction(id=>window.HimaBench?.snapshot().record?.pageId===id,scene);
    await p.evaluate(async()=>{
      await document.fonts.ready;
      await Promise.all([...document.querySelectorAll('.journey:not([hidden]) img')].filter(x=>x.offsetWidth).map(x=>x.decode()));
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    });
  };
  const go=async (page,scene,stateId='default',model='purax',pose=1,motion='reduce')=>{
    const qs=new URLSearchParams({page,sample:scene,stateId,os:'harmony',model,pose,motion});
    await p.goto(root+'os7.html?'+qs);
    await ready(scene);
  };
  const save=async key=>p.screenshot({path:out+'/'+engine+'-compact-'+key+'.jpg',
    clip:await p.locator('#windowBox').boundingBox(),quality:92});
  const fold=async pose=>{
    await p.locator('#foldStops [data-pose="'+pose+'"]').click();
    await p.waitForFunction(n=>!document.querySelector('#foldGhost') && BenchHost.cfg.pose===n,pose);
    await p.waitForTimeout(100);
  };
  const visible=async (s,reason)=>{
    const info=await el(s).evaluate(e=>{
      const r=e.getBoundingClientRect(),f=document.getElementById('frame').getBoundingClientRect();
      const top=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
      const safe=BenchHost.layout().bottom*f.width/document.getElementById('frame').offsetWidth;
      return {hit:e.contains(top),edge:r.bottom-f.bottom+safe,above:r.top-f.top};
    });
    assert(info.hit && info.edge<2 && info.above>=-1,reason+' '+s+' '+JSON.stringify(info));
  };
  const measurement=async s=>el(s).evaluate(e=>HimaArt.measureImage(e));
  const topOf=async s=>el(s).evaluate(e=>{
    const flow=e.closest('.j-flow'),r=flow.getBoundingClientRect();
    return (e.getBoundingClientRect().top-r.top)*flow.offsetWidth/r.width;
  });
  const bottom=async()=>{
    await el('.j-flow').evaluate(e=>e.scrollTop=e.scrollHeight);
    await p.waitForTimeout(120);
  };
  const checks=[
    ['car','tires','.j-tires img','.j-body>p'],
    ['car','tires','.j-tires img','.j-body>p','m6'],
    ['car','air','.j-cabin img','.j-cabin strong'],
    ['car','air','.j-cabin img','.j-cabin strong','m6'],
    ['car','battery','.j-power img','.j-power button'],
    ['car','battery','.j-power img','.j-power button','m6'],
    ['car','key','.key-cover img','.key-cover small'],
    ['car','wear','.key-cover img','.key-cover small'],
    ['service','edition','.o-editions button:first-child img','.o-editions button:last-child img'],
    ...['default','new-m7','trial-m6','r7'].map(state=>['service','drive','.trial-art img','.j-foot .j-primary',state]),
    ['mine','vehicles','.j-car'],
    ['mine','purchaseDetail','.cp-auto img','.j-foot [data-go=purchaseHistory]'],
    ['discover','event','.j-body>.j-banner','.j-foot .j-primary'],
    ['discover','topic','.j-body>.j-banner','.j-foot .j-primary'],
    ['car','cooler','.j-banner'],
    ['car','prepare','.j-banner'],
    ['discover','conversation','.j-banner'],
    ['mine','pointsDetail','.j-body>.j-banner','.j-foot .j-primary'],
    ['select','ads','.j-body>.j-banner','.capture-ads strong'],
    ['select','ads','.capture-ads img','.ads-close','annual'],
  ];
  try {
    for(const [page,scene,selector,extra,state] of checks) {
      const id=scene+'-'+(state||'default');
      if(process.env.ONLY && !new RegExp(process.env.ONLY).test(id))continue;
      await go(page,scene,state);
      const m=await measurement(selector);
      assert(m.viewport.exposed>=98 && !m.viewport.underAction && m.croppedPercent<1,
        id+' '+JSON.stringify(m));
      if(extra)await visible(extra,id);
      await save(id);
      if(scene==='drive') {
        await visible('.trial-copy button',id+' form anchor');
        await el('.trial-copy button').click();
        await p.waitForFunction(()=>document.activeElement?.type==='tel');
        await p.waitForTimeout(150);
        await visible('.j-row input[type=tel]',id+' focus');
        await visible('.j-row[data-go=models] span',id+' model label');
        await visible('.j-row[data-go=nearby] span',id+' store label');
        const conflict=await el('.j-card').evaluate(card=>{
          const route=card.closest('.journey'),r=card.getBoundingClientRect();
          const back=route.querySelector('[data-route-back]').getBoundingClientRect();
          const top=route.querySelector('.status-bar').getBoundingClientRect();
          return {back:Math.max(0,back.right-r.left),top:Math.max(0,top.bottom-r.top)};
        });
        assert(conflict.back<1 && conflict.top<1,id+' label collision '+JSON.stringify(conflict));
        await save(id+'-focus');
      }
      console.log(engine,id,m.slot,m.viewport.exposed);
    }
    if(!process.env.ONLY || new RegExp(process.env.ONLY).test('paths')) {
      await go('select','offers');
      const prize=await measurement('.j-body>.j-banner');
      assert.equal(prize.croppedPercent,0);
      assert(prize.viewport.exposed<95 && prize.viewport.exposed>44 && !prize.viewport.underAction);
      await bottom();
      await visible('.cp-specials section:last-child b','scroll the promotion');
      await save('offer-end');
      await go('select','ads','default','xt',2,'full');
      await el('[data-go="plan:0"]').click();
      await p.waitForFunction(()=>document.querySelector('.capture-ads strong')?.textContent==='¥4999');
      await fold(1);await fold(0);
      assert.equal(await el('.capture-ads strong').innerText(),'¥4999');
      await visible('.capture-ads strong','annual after unfold');
      await el('.ads-close').click();
      await p.waitForFunction(()=>HimaBench.snapshot().record.pageId!=='ads');
      await go('service','chargeGuide','default','xt',1);
      assert.equal(await p.locator('.journey:not([hidden]) .cp-story').count(),9);
      await bottom();await visible('img[src$="guide-9.jpg"]','charge guide');
      await save('guide-end');
      await go('mine','mall','default','xt',0);
      assert.equal(await p.locator('.journey:not([hidden]) .cp-shipment').count(),7);
      await el('[data-go=mallDetail]').click();
      await ready('mallDetail');
      assert(await el('.cp-limit').isVisible());
      await p.goBack();await ready('mall');
      await bottom();await visible('img[src$="order-scent.jpg"]','last mall order');
      await save('mall-end');
      await go('service','stores','aito','xt',0);
      await el('[data-go=storeCity]').click();await ready('storeCity');
      await el('.cp-places aside button:last-child').click();
      await el('.cp-places summary').click();
      await el('.cp-places details button').click();
      await ready('stores');
      assert.equal(await p.locator('.journey:not([hidden]) .j-parts .hs-shop').count(),2);
      await save('back-to-stores');
      console.log(engine,'promotion, ADS, guide, orders and city sheet');
    }
    if(!process.env.ONLY || new RegExp(process.env.ONLY).test('report')) {
      await go('mine','s9t','default','xt',2,'full');
      assert.equal(await p.locator('.report-panel').count(),4);
      assert.equal(await p.locator('.rp-features img').count(),6);
      await el('.rp-drive').evaluate(e=>e.scrollIntoView({block:'start'}));
      await p.waitForTimeout(340);
      assert(Math.abs(await topOf('.rp-drive'))<2);
      await save('drive-two');
      await fold(1);await visible('.rp-drive h2','two panels');
      await fold(0);await visible('.rp-drive h2','three panels');
      await fold(2);
      assert(Math.abs(await topOf('.rp-drive'))<2,'lost blue S9T slide');
      await bottom();
      await visible('.rp-end button:last-child','report share');
      for(const pose of [1,0,2]) {
        await fold(pose);
        await visible('.rp-end button:last-child','report end '+pose);
        await save('report-end-'+pose);
      }
      console.log(engine,'report preserved second chapter and end');
    }
    assert.deepEqual(errors,[]);
  } catch(e) {
    console.error(p.url(),errors);
    await save('error').catch(()=>{});
    throw e;
  } finally {await b.close()}
})();
