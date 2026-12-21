// E1806/1807 are the same two source images on every posture. Verify the
// selected source, actual viewport, switch, URL and actions together.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const engine=process.env.ENGINE||'chromium';
const out=process.env.OUT||'output/playwright/charger';
const root=process.env.ROOT||'http://127.0.0.1:4174/';
(async()=>{
  const b=await pw[engine].launch(process.env.TEST_PROXY?{proxy:{server:process.env.TEST_PROXY}}:{});
  fs.mkdirSync(out,{recursive:true});
  try {
    const p=await b.newPage({viewport:{width:1520,height:1024},locale:'zh-CN',hasTouch:true});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
    p.setDefaultTimeout(process.env.TEST_PROXY?45000:10000);
    const el=s=>p.locator('.journey:not([hidden]) '+s).first();
    const save=async s=>p.screenshot({path:out+'/'+engine+'-charger-'+s+'.jpg',clip:await p.locator('#windowBox').boundingBox(),quality:91});
    async function check(id,dual,tag){
      await p.waitForFunction(i=>window.HimaBench?.snapshot()?.record?.pageId===i &&
        !document.querySelector('#foldGhost,.cc-strip.tracking') &&
        new URLSearchParams(location.search).get('sample')===i,id);
      await p.waitForFunction(()=>!document.querySelector('#frame.reflowing'));
      await p.waitForTimeout(360);
      const result=await el('.cc-strip').evaluate(async strip=>{
        await Promise.all([...strip.querySelectorAll('img')].map(img=>img.decode()));
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        const route=strip.closest('.journey'),actions=[...route.querySelectorAll('.j-foot>button,.cc-more')];
        const pictures=[...strip.querySelectorAll('img')].filter(el=>getComputedStyle(el).visibility==='visible');
        const art=HimaArt.handoff().active.filter(r=>['art.poster','art.installation'].includes(r.id));
        const fit=pictures.map(i=>[i.alt,HimaArt.measureImage(i)]);
        const active=strip.querySelector('[aria-pressed=true] img');
        const bound=active.getBoundingClientRect(),area=route.querySelector('.j-flow').getBoundingClientRect();
        return {
          page:route.dataset.journey,output:art.map(r=>r.id).sort(),fit,
          button:actions.map(e=>{
            const r=e.getBoundingClientRect();
            return [e.innerText,e.offsetWidth,e.offsetHeight,e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))];
          }),
          asset:active.getAttribute('src'),mark:route.querySelector('.cc-switch [aria-pressed=true]').dataset.go,
          inView:bound.left>=area.left-1 && bound.right<=area.right+1,
          evidence:route.dataset.evidence,
          equal:pictures.every(i=>Math.abs(i.offsetWidth-active.offsetWidth)<2)
        };
      });
      console.log(engine,id,tag,result.fit.map(([k,m])=>[m.slot,m.viewport.exposed]));
      if(tag)await save(tag);
      assert.equal(result.page,id);assert.equal(result.mark,'chargerPage:'+id);
      assert.ok(result.asset.includes(id==='home'?'charger.webp':'install.webp'));
      assert.equal(result.fit.length,dual?2:1);
      assert.deepEqual(result.output,dual?['art.installation','art.poster']:[id==='home'?'art.poster':'art.installation']);
      assert.ok(result.inView && result.equal,JSON.stringify(result));
      for(const [label,m] of result.fit)assert.ok(m.viewport.exposed>=98 && m.croppedPercent<1 && !m.viewport.underAction,label+' '+JSON.stringify(m));
      assert(result.button.every(([,w,h,hit])=>hit && w>=40 && h>=40),JSON.stringify(result.button));
      assert(result.evidence.includes(id==='home'?'E1806':'E1807'));
    }
    async function fold(pose) {
      await p.click('#foldStops [data-pose="'+pose+'"]');
      await p.waitForFunction(i=>BenchHost.cfg.pose===i && !document.querySelector('#foldGhost'),pose);
    }
    async function swipe(dx) {
      const r=await el('.cc-viewport').boundingBox();
      const y=r.y+r.height*.44,x=r.x+r.width*(dx<0?.8:.2);
      await p.mouse.move(x,y);
      await p.mouse.down();
      await p.mouse.move(x+r.width*dx,y,{steps:10});
      await p.mouse.up();
    }
    await p.goto(root+'os7.html?os=harmony&model=xt&pose=2&page=service&sample=home&motion=full');
    await check('home',false,'cover');
    await swipe(-.07);await check('home',false);
    await swipe(-.54);await check('install',false,'second');
    await fold(1);await check('install',true,'dual');
    await fold(0);await check('install',true,'triple');
    await el('.cc-page:first-child').click();await check('home',true);
    await fold(2);await check('home',false);
    await el('.cc-switch button:last-child').tap();await check('install',false);
    await p.reload();await check('install',false,'refresh');
    await swipe(.55);await check('home',false);
    for(const selector of ['.cc-scan','.cc-consult','.cc-more']){
      await el(selector).click();
      await p.waitForTimeout(120);
      await check('home',false);
      assert(!await p.locator('.replica-route[data-item]:not([hidden])').count());
    }
    for (const q of ['harmony&model=purax&pose=1','ios&model=se&pose=0','android&model=fold7&pose=0','ios&model=duo&pose=0']){
      const dual=q.includes('fold7') || q.includes('duo');
      await p.goto(root+'os7.html?os='+q+'&page=service&sample=install&motion=reduce&theme=dark');
      await check('install',dual,q.split('=')[1].split('&')[0]);
      if(!dual) {await swipe(.5);await check('home',false);}
    }
    await el('.j-primary').click();
    await p.locator('.replica-route[data-item="charger"]:not([hidden])').waitFor();
    assert.deepEqual(errors,[]);
    console.log(engine,'charger posters → drag, cancel, fold, local actions, refresh, paired sources PASS');
  } finally {await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
