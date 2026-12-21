// An asset shared between layouts is not a layout key. Pin a non-first image,
// copy its deep link and verify both exports against the painted slot.
const fs=require('node:fs'),assert=require('node:assert/strict');
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const engine=process.env.ENGINE||'chromium',root=process.env.ROOT||'http://127.0.0.1:4174/';
const out=process.env.OUT||'output/playwright/placement';
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const b=await pw[engine].launch(process.env.TEST_PROXY ? {proxy:{server:process.env.TEST_PROXY}} : {});
  const p=await b.newPage({viewport:{width:1536,height:1000},reducedMotion:'reduce'});
  p.setDefaultTimeout(root.startsWith('https')?45000:12000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push([r.url(),r.status()]);});
  await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>window.copied=s}}));
  const save=async id=>{
    const [download]=await Promise.all([p.waitForEvent('download'),p.click('#artExport'+id)]);
    return fs.readFileSync(await download.path(),'utf8');
  };
  const ready=async()=>p.waitForFunction(()=>document.querySelector('#mediaGuide').open &&
    document.querySelector('#artTest').getAttribute('aria-busy')==='false' &&
    document.querySelector('#artSource img').naturalWidth && document.querySelector('#artPreviews figure'));
  const check=async(asset,scene,id,index,n=1)=>{
    await ready();
    assert.equal(await p.locator('#artCurrent select').inputValue(),String(index));
    assert.equal(await p.locator('#artSampleNote').getAttribute('data-scope'),'current',scene+' '+asset);
    assert((await p.locator('#artSource img').getAttribute('src')).endsWith('/'+asset));
    await p.selectOption('#artSet','harmony');
    const report=JSON.parse(await save('JSON'));
    const r=report.trial.placements[0], actual=report.active.find(g=>g.id===id).items[index];
    assert.equal(r.scene,scene);
    assert.equal(r.mode,'current');
    assert.equal(r.occurrence,n);
    assert.equal(r.id,id);
    assert(r.asset.endsWith('/'+asset));
    assert(Number.isInteger(r.matrixIndex));
    assert.equal(r.matrixIndex,actual.matrixIndex);
    assert(!('element' in actual));
    const size=actual.measurement.slot;
    const slots=await p.locator('#artPreviews figure').evaluateAll(els=>els.map(e=>[e.dataset.target,e.dataset.size.split(',').map(Number)]));
    assert.deepEqual(slots.map(([v])=>v),['xt:2','xt:1','xt']);
    for(const [target,slot] of slots){
      const j=report.windows.cases.findIndex(c=>c.preset===target);
      const tuple=report.windows.matrices[r.matrixIndex][j];
      assert.deepEqual(slot,tuple.slice(0,2));
      if(target==='xt')assert.deepEqual(size,engine==='webkit'&&tuple.length===4?tuple.slice(2):slot);
    }
    const md=await save('Markdown');
    assert(md.includes('同页同态 · '+scene+' · '+r.asset+' 第 '+n+' 处'));
    console.log(engine,scene,asset,n,size);
    return size;
  };
  const url=root+'os7.html?os=harmony&model=xt&pose=0&motion=reduce&';
  try {
    // Only part of the store picture is in the scrollport on the cover.
    // A floating tab overlaps it. It is still a complete 1074 × 516 source.
    await p.goto(url.replace('pose=0','pose=2')+'page=service&inspect=true');
    const store=p.locator('.service-content .store img').first();
    const area=()=>store.evaluate(el=>HimaArt.measureImage(el));
    const first=await area(), v=first.viewport;
    assert.equal(first.croppedPercent,0);
    assert.deepEqual(first.source,[1074,516]);
    assert(v.inScrollport>69 && v.inScrollport<72 && v.underNavigation>35 && v.underNavigation<38);
    assert(!v.underAction && v.exposed>33 && v.exposed<36);
    const point=await store.boundingBox();
    await p.mouse.click(point.x+point.width/2,point.y+6);
    await p.waitForSelector('#imageOverlap');
    const mark=await p.locator('#imageOverlap').boundingBox(), tabs=await p.locator('#screen > .bottom-nav').boundingBox();
    assert(Math.abs(mark.y-tabs.y)<1 && Math.abs(mark.height-tabs.height)<1);
    assert.match(await p.innerText('#materialForSelection'),/页签相交/);
    await p.screenshot({path:out+'/'+engine+'-tab-overlap.jpg',quality:93});
    await store.evaluate(el=>el.closest('.plain-scroll').scrollTop+=240);
    await p.waitForFunction(()=>document.getElementById('imageOverlap').hidden);
    assert.equal((await area()).viewport.exposed,100);
    await p.click('#poses [data-pose="1"]');
    assert.equal((await area()).viewport.exposed,100);
    assert(await p.locator('#imageOverlap').isHidden());
    console.log(engine,'navigation intersection and scrolling',v);
    await p.goto(url+'page=select&channel=2&inspect=true');
    const ads=p.locator('.select-page .tab-panel:not([inert]) .product[data-product-id="ads"]').first();
    await ads.hover();await ads.click();
    await p.waitForFunction(()=>document.querySelector('#pin').textContent==='解锁');
    await p.click('#materialForSelection');
    const slot=await check('product-ads.jpg','select/2','art.product',3);
    assert.deepEqual(slot,[199,199]);
    await p.screenshot({path:out+'/'+engine+'-artwork-ads.jpg',quality:93});
    await p.click('#artShare');
    const link=await p.evaluate(()=>window.copied);
    const q=new URL(link).searchParams;
    assert.equal(q.get('artItem'),'3');assert.equal(q.get('channel'),'2');
    await p.goto('about:blank');await p.goto(link);
    assert.deepEqual(await check('product-ads.jpg','select/2','art.product',3),slot);
    await p.selectOption('#artCurrent select','2');
    assert.deepEqual(await check('wallbox.webp','select/2','art.product',2),slot);
    await p.click('#artList [data-art="art.discover"]');
    await ready();
    assert.equal(await p.locator('#artSampleNote').getAttribute('data-scope'),'reference');
    assert.match(await p.locator('#artSampleNote').innerText(),/参考位置/);
    await p.goto('about:blank');await p.goto(url+'page=select&channel=0&art=product&artSet=harmony');
    const wider=await check('wallbox.webp','select/0','art.product',0);
    assert(wider[0]>slot[0]);
    // In this order list two different records use the same photograph.
    await p.goto(url+'page=mine&sample=mall&art=shelf-order&artItem=5&artSet=harmony');
    await check('order-mate80.jpg','mine/mall','art.shelf-order',5,2);
    await p.goto(url+'page=service&sample=chargeGuide&art=digest&artItem=7&artSet=harmony');
    await check('guide-9.jpg','service/chargeGuide','art.digest',7);
    await p.goto(url+'page=mine&sample=points&art=accessory&artItem=1&artSet=harmony');
    const small=await check('reward-0.jpg','mine/points','art.accessory',1);
    await p.goto(url+'page=mine&sample=pointsGoods&art=accessory&artSet=harmony');
    assert((await check('reward-0.jpg','mine/pointsGoods','art.accessory',0))[0]>small[0]);
    assert.deepEqual(errors,[]);
    console.log('PASS',engine,'same-state artwork selection, link, repeated asset and both exports');
  }catch(error) {
    console.error(p.url(),errors.slice(0,4));
    await p.screenshot({path:out+'/'+engine+'-placement-error.jpg'});
    throw error;
  }finally{await b.close();}
})();
