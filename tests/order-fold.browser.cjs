// Cover -> dual -> triple over the actual last order. No external navigation.
const assert=require('node:assert/strict');
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const fs=require('node:fs');
const engine=process.env.ENGINE||'chromium';
const root=process.env.ROOT||'http://127.0.0.1:4174/';
const out=process.env.OUT||'output/playwright/orders';
(async()=>{
  const b=await pw[engine].launch(process.env.TEST_PROXY?{proxy:{server:process.env.TEST_PROXY}}:{});
  const p=await b.newPage({viewport:{width:1550,height:1030},locale:'zh-CN',reducedMotion:'no-preference'});
  const errors=[];
  p.setDefaultTimeout(process.env.TEST_PROXY?35000:8000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()]);});
  fs.mkdirSync(out,{recursive:true});
  const current='.journey:not([hidden]) ';
  const go=(s)=>p.locator(current+'[data-go='+s+']').first().click();
  const active=async id=>{
    await p.waitForFunction(id=>window.HimaBench?.snapshot().record.pageId===id,id);
    await p.waitForTimeout(330);
  };
  const fold=async pose=>{
    await p.locator('#foldStops [data-pose="'+pose+'"]').click();
    await p.waitForFunction(n=>!document.querySelector('#foldGhost') && BenchHost.cfg.pose===n,pose);
  };
  const record=async key=>p.locator('#windowBox').screenshot({path:out+'/'+engine+'-order-'+key+'.jpg',quality:92});
  const end=async key=>{
    await active('purchase');
    const info=await p.evaluate(()=>{
      const flow=document.querySelector('[data-journey=purchase]:not([hidden]) .j-flow');
      const end=flow.querySelector('[data-go=purchaseDetail]');
      const {x,y,width,height}=end.getBoundingClientRect();
      const cards=flow.querySelectorAll('.j-card');
      const at=i=>cards[i].querySelector('.cp-quote').getBoundingClientRect().top;
      return {last:end.contains(document.elementFromPoint(x+width/2,y+height/2)),count:cards.length,
        delta:flow.scrollHeight-flow.clientHeight-flow.scrollTop,quotes:[at(0),at(1),at(2)]};
    });
    await record(key);
    assert.equal(info.count,23);
    assert(info.last&&info.delta<=2,key+' '+JSON.stringify(info));
    if (key==='triple')assert(Math.max(...info.quotes)-Math.min(...info.quotes)<1,'price alignment');
  };
  try {
    await p.goto(root+'os7.html?page=mine&sample=purchase&model=xt&os=harmony&pose=2&motion=full');
    await active('purchase');
    await p.locator(current+'.j-flow').evaluate(e=>e.scrollTop=e.scrollHeight);
    await end('cover');
    await fold(1);await end('dual');
    await fold(0);await end('triple');
    await go('purchaseDetail');await active('purchaseDetail');
    await record('item');
    await go('purchaseMap');await active('purchaseMap');
    await fold(2);await active('purchaseMap');
    await record('map');
    assert(await p.evaluate(()=>{
      const target=document.querySelector('[data-journey=purchaseDetail] .cp-contact');
      const rect=target.getBoundingClientRect();
      const sheet=document.querySelector('[data-journey=purchaseMap] .j-flow').getBoundingClientRect();
      return rect.bottom<=sheet.top+1 && rect.top>=target.closest('.j-flow').getBoundingClientRect().top;
    }),'centre context no longer visible behind sheet');
    await go('stop');
    assert.match(await p.locator(current+'.j-message').innerText(),/未执行/);
    await go('back');await active('purchaseDetail');
    assert(await p.locator(current+'[data-go=purchaseMap]').evaluate(e=>{
      const {x,y,width,height}=e.getBoundingClientRect();
      return e.contains(document.elementFromPoint(x+width/2,y+height/2));
    }),'navigation source is behind footer');
    await record('map-return');
    await go('purchaseHistory');await active('purchaseHistory');
    assert.equal(await p.locator(current+'.cp-time li').count(),2);
    await fold(1);
    await p.goBack();await active('purchaseDetail');
    await p.goBack();await end('returned');
    await go('purchaseDetail');await active('purchaseDetail');
    await p.reload();await active('purchaseDetail');
    await fold(0);await p.goBack();await active('purchase');
    await record('from-link');
    assert(await p.locator(current+'[data-go=purchaseDetail]').evaluate(e=>{
      const {x,y,width,height}=e.getBoundingClientRect();
      return e.contains(document.elementFromPoint(x+width/2,y+height/2));
    }),'last S9 missing after direct-link return');
    assert.deepEqual(errors,[]);
    console.log(engine,'OK · purchase 23 records, history, map, return anchors, deep link, prices');
  } finally {await b.close();}
})();
