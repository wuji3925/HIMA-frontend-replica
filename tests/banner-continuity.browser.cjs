// Use wall-clock cycles. Waiting only for #foldGhost to disappear misses an
// interval callback that fires shortly after a settled or cancelled turn.
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const assert=require('node:assert/strict');
const engine=process.env.ENGINE||'chromium';
const root=process.env.ROOT||'http://127.0.0.1:4174/';
(async()=>{
  const b=await pw[engine].launch(process.env.TEST_PROXY?{proxy:{server:process.env.TEST_PROXY}}:{});
  try{
    const page=await b.newPage({locale:'zh-CN',viewport:{width:1536,height:1000},reducedMotion:'no-preference'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{
      window.events=[];
      document.addEventListener('foldsettled',()=>window.events.push(['rest',performance.now()]),true);
      new MutationObserver(changes=>{
        for(const {target} of changes)if(target.matches('.banner-carousel'))
          window.events.push(['slide',performance.now(),+target.dataset.slide]);
      }).observe(document,{subtree:true,attributes:true,attributeFilter:['data-slide']});
    });
    const base=root+'os7.html?os=android&model=tri&pose=1&page=discover&channel=0&motion=';
    await page.goto(base+'full');
    await page.waitForFunction(()=>window.HimaFold && document.querySelector('#screen .banner-carousel'));
    const current=()=>page.evaluate(()=>+document.querySelector('#screen .banner-carousel').dataset.slide||0);
    for(const [operation,pose] of [['open',0],['close',1],['cancel',1]]){
      // Interrupt the automatic cycle a few seconds into its dwell.
      await page.waitForTimeout(2350);
      const start=await current(),count=await page.evaluate(()=>events.length);
      if(operation==='cancel'){
        const box=await page.locator('#foldSlider').boundingBox();
        await page.mouse.move(box.x+9,box.y+box.height*.5);
        await page.mouse.down();
        await page.mouse.move(box.x+box.width*.63,box.y+box.height*.5,{steps:8});
        await page.waitForSelector('#foldGhost');
        await page.keyboard.press('Escape');
        await page.mouse.up();
      }else await page.click('#foldToggle');
      await page.waitForFunction(p=>!document.getElementById('foldGhost') && BenchHost.cfg.pose===p,pose);
      assert.equal(await current(),start);
      await page.waitForFunction(n=>events.slice(n).some(e=>e[0]==='slide'),count,{timeout:17000});
      const trace=await page.evaluate(n=>events.slice(n),count);
      assert.deepEqual(trace.map(e=>e[0]),['rest','slide']);
      const dwell=trace[1][1]-trace[0][1];
      assert.ok(dwell>=6450,'campaign did not get another full dwell '+JSON.stringify(trace));
      assert.equal(trace[1][2],1-start);
      console.log(engine,operation,Math.round(dwell),'ms after rest');
    }
    await page.goto(base+'reduce');
    await page.waitForFunction(()=>window.HimaFold && document.body.dataset.motion==='reduce');
    await page.click('#foldToggle');
    await page.waitForTimeout(7050);
    assert.equal(await current(),0);
    assert.equal(await page.evaluate(()=>events.filter(e=>e[0]==='slide').length),0);
    assert.deepEqual(errors,[]);
    console.log(engine,'no automatic advance in reduced motion');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
