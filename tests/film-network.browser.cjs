// Hold the 50% XT frame, fail the following two, then change scenes
// during another pending request. No external service is required.
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const engine=process.env.ENGINE||'chromium',root=process.env.ROOT||'http://127.0.0.1:4174/';
const out=process.env.OUT||'output/playwright/film-network';
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const b=await pw[engine].launch(process.env.TEST_PROXY?{proxy:{server:process.env.TEST_PROXY}}:{});
  let release,depart;
  const gate=new Promise(resolve=>release=resolve),second=new Promise(resolve=>depart=resolve);
  try {
    const p=await b.newPage({viewport:{width:1400,height:950},locale:'zh-CN'});
    p.setDefaultTimeout(process.env.TEST_PROXY?40000:9500);
    const errors=[],tries={};
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('**/xt-service-*.jpg*',async route=>{
      const url=new URL(route.request().url());
      const step=url.pathname.match(/xt-service-([^.]+)\.jpg/)[1];
      const attempt=tries[step]=(tries[step]||0)+1;
      if(step==='50')await gate;
      if(step==='63')await second;
      if(step==='51' && attempt===1 || step==='54' && attempt<=2)return route.abort('failed');
      return route.continue();
    });
    await p.goto(root+'docs/fold/index.html#key=service-0&mode=fold&model=xt');
    await p.evaluate(()=>document.fonts.ready);
    await p.click('[data-mode=motion]');
    await p.locator('#filmstrip button').nth(9).click();
    const stage=()=>p.evaluate(()=>{
      const $=id=>document.getElementById(id);
      return {value:+$('seek').value,src:$('still').getAttribute('src'),text:$('frameName').textContent,
        dest:$('live').href,href:location.hash,playing:$('play').textContent};
    });
    const ready=suffix=>p.waitForFunction(suffix=>{
      const img=document.getElementById('still');
      return img.complete&&img.naturalWidth&&new URL(img.src).pathname.endsWith(suffix+'.jpg');
    },suffix);
    await ready('xt-service-49');
    const first=await stage();assert.equal(first.value,9);
    await p.click('#play');
    await p.waitForFunction(()=>document.getElementById('frameHint').textContent.includes('11'));
    await p.waitForTimeout(575);
    const held=await stage();
    assert.deepEqual(held,{...first,playing:'暂停'});
    assert.equal(await p.isVisible('#retryFrame'),false);
    await p.screenshot({path:out+'/'+engine+'-wait.jpg',quality:92});
    release();
    await ready('xt-service-50');
    assert.equal((await stage()).value,10);
    await p.locator('#retryFrame').waitFor();
    assert.equal(tries['51'],2);assert.equal(tries['54'],2);
    const failed=await stage();
    assert.equal(failed.value,11);
    assert.match(failed.src,/xt-service-51\.jpg/);
    assert.match(failed.playing,/播放/);
    await p.waitForTimeout(360);assert.deepEqual(await stage(),failed);
    await p.screenshot({path:out+'/'+engine+'-retry.jpg',quality:92});
    await p.click('#retryFrame');await ready('xt-service-54');
    assert.equal((await stage()).value,12);
    assert.equal(await p.isVisible('#frameStatus'),false);
    // A deferred frame must never overwrite the next model's first image.
    await p.locator('#filmstrip button').nth(14).click();
    await p.locator('#frameStatus').waitFor();
    await p.selectOption('#model','tri');
    await p.click('#moments [data-frame="7"]');
    await ready('tri-service-52');
    depart();await p.waitForTimeout(300);
    const final=await stage();
    assert.match(final.src,/tri-service-52\.jpg/);
    assert.match(final.href,/model=tri/);
    assert.equal(await p.isVisible('#frameStatus'),false);
    assert.deepEqual(errors,[]);
    console.log(engine,'49% held until dual ready, retry, manual recovery, late XT ignored PASS');
  }finally{release();depart();await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
