// Real pointer and keyboard input against the same page and renderer. The decision
// to commit a posture is tested separately from the illustrative hinge animation.
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const engine = process.env.ENGINE || 'chromium';
const root = process.env.ROOT || 'http://127.0.0.1:4174/';
const out = process.env.OUT || 'output/playwright/fold';
fs.mkdirSync(out,{recursive:true});
(async()=>{
  const b=await pw[engine].launch(process.env.TEST_PROXY ? {proxy:{server:process.env.TEST_PROXY}} : {});
  const errors=[];
  const p=await b.newPage({viewport:{width:1550,height:1030},reducedMotion:'no-preference'});
  p.setDefaultTimeout(process.env.TEST_PROXY ? 30000 : 8000);
  p.on('pageerror',e=>errors.push(e.stack||e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()]);});
  p.on('request',r=>{if(r.method()!=='GET')errors.push(r.method());});
  const go=async query=>{
    await p.goto(root+'os7.html?'+query);
    await p.waitForFunction(()=>window.HimaFold && window.HimaBench?.snapshot().record);
  };
  const at=async (id,state)=>p.waitForFunction(([id,state])=>{
    const r=HimaBench.snapshot().record;
    return r?.pageId===id && (!state || r.stateId===state);
  },[id,state]);
  const done=async (pose)=>{
    await p.waitForFunction(pos=>!document.querySelector('#foldGhost') && BenchHost.cfg.pose===pos,pose);
    await p.waitForFunction(pos=>+new URL(location.href).searchParams.get('pose')===pos,pose);
    assert.equal(await p.locator('#foldSlider').getAttribute('aria-valuetext'),
      await p.locator('#poses [aria-pressed=true]').innerText());
  };
  const pos=async f=>{
    const rect=await p.locator('#foldSlider').boundingBox();
    await p.mouse.move(rect.x+9+(rect.width-18)*f,rect.y+rect.height/2);
  };
  const drag=async (f,g)=>{await pos(f);await p.mouse.down();await pos(g);};
  const number=async()=>p.locator('#foldGhost').evaluate(el=>[+el.dataset.leaves,+el.dataset.progress,el.inert]);
  const image=async (selector,name)=>p.screenshot({path:out+'/'+engine+'-'+name+'.png',clip:await p.locator(selector).boundingBox()});
  const noFilm=async act=>{
    const before=await p.evaluate(()=>window.__folds);
    await act();
    assert.equal(await p.evaluate(()=>window.__folds),before,'reduced motion created a shadow animation');
  };
  await p.addInitScript(()=>{
    window.__folds=0;
    new MutationObserver(records=>{
      for(const r of records) for(const node of r.addedNodes) if(node.id==='foldGhost')window.__folds++;
    }).observe(document,{childList:true,subtree:true});
  });
  try {
    await go('os=harmony&model=xt&pose=0&page=service&sample=drive&stateId=trial-m6&motion=full');
    await at('drive','trial-m6');
    const tel=p.locator('.journey:not([hidden]) input[type=tel]');
    await tel.fill('13000000000');
    const old=p.url();
    await drag(1,.73);
    const [leaves,progress,inert]=await number();
    assert.equal(leaves,3);
    assert.ok(progress>38 && progress<55 && inert);
    assert.equal(p.url(),old,'intermediate posture must not rewrite the URL');
    assert.equal(await p.locator('#screen').count(),1);
    await image('#space','three-leaves');
    await pos(.48);await p.mouse.up();await done(1);
    assert.equal(await tel.inputValue(),'13000000000');
    await p.locator('#foldSlider').press('Home');await done(2);
    await p.locator('#foldSlider').press('ArrowRight');await done(1);
    await p.locator('#foldSlider').press('End');await done(0);
    await p.locator('#foldToggle').click();await done(2);
    assert.equal(await tel.inputValue(),'13000000000');
    await p.click('#rawView');
    assert.ok(await p.locator('#foldToggle').isHidden());
    assert.equal(await tel.inputValue(),'13000000000');
    await p.click('#targetView');await at('drive','trial-m6');
    await p.click('#platforms [data-os=ios]');
    await p.selectOption('#device','duo');
    await p.click('#poses [data-pose="1"]');await done(1);
    assert.equal(await tel.inputValue(),'13000000000');
    await p.click('#platforms [data-os=android]');
    await p.selectOption('#device','fold7');
    await p.locator('details:has(#fold) > summary').click();
    await p.selectOption('#fold','book');
    const before=await p.evaluate(()=>[location.href,BenchHost.layout().activePane.width,BenchHost.layout().platform[0]]);
    assert.deepEqual(before.slice(1),[352,'Medium']);
    await drag(1,.38);
    assert.equal((await number())[0],2);
    await p.keyboard.press('Escape');await p.mouse.up();await done(0);
    assert.deepEqual(await p.evaluate(()=>[location.href,BenchHost.layout().activePane.width,BenchHost.layout().platform[0]]),before);
    assert.equal(await tel.inputValue(),'13000000000');
    assert.ok(!p.url().includes('13000000000'));
    await p.reload();await at('drive','trial-m6');
    assert.equal(await p.locator('#fold').inputValue(),'book');
    assert.equal(await tel.inputValue(),'','share URLs cannot include phone numbers');
    console.log(engine,'pointer, snap, cancel, keyboard, Android 720/352, raw switch and phone draft PASS');

    await go('page=service&sample=models&stateId=new-m7&model=x5&sheet=full&motion=full');
    await at('models','new-m7');
    await drag(1,.63);await image('#space','sheet-in-flight');await pos(.13);
    await p.mouse.up();await done(1);
    assert.equal(await p.locator('.hs-grip').getAttribute('aria-expanded'),'true');
    assert.equal(await p.locator('.hs-trial:not([hidden])').count(),2);
    await p.click('#broad');await done(0);
    await at('models','new-m7');
    await p.check('#reduceMotion');
    await noFilm(()=>p.click('#slim'));
    await p.uncheck('#reduceMotion');
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.waitForFunction(()=>document.body.dataset.motion==='reduce');
    await noFilm(()=>p.click('#broad'));
    await at('models','new-m7');
    await p.emulateMedia({reducedMotion:'no-preference'});
    await go('page=car&sample=alerts&stateId=ultra&model=purax');
    await at('alerts','ultra');
    await drag(1,.62);assert.equal((await number())[0],2);await image('#space','clamshell');
    await pos(.07);await p.mouse.up();await done(1);
    assert.equal(await p.locator('.hs-alert').count(),3);
    console.log(engine,'sheet and clamshell, reduced motion while switching views PASS');

    await go('page=service&sample=stationMap&stateId=pin1-list&os=android&model=tri&pose=1&motion=full');
    await at('stationMap','pin1-list');
    await drag(0,.68);assert.equal((await number())[0],3);
    await pos(1);await p.mouse.up();await done(0);await at('stationMap','pin1-list');
    assert.equal(await p.locator('#poses button').count(),2,'no unsupported middle preset');
    await p.click('#foldToggle');await done(1);await at('stationMap','pin1-list');
    await go('page=service&sample=contact&stateId=empty&model=xt&pose=2&motion=full');
    await at('contact','empty');
    await p.fill('.journey:not([hidden]) textarea','draft-qa');
    await p.click('#foldToggle');await done(1);
    await p.click('#foldToggle');await done(0);
    assert.equal(await p.locator('.journey:not([hidden]) textarea').inputValue(),'draft-qa');
    assert.ok(!p.url().includes('draft-qa'));
    console.log(engine,'map pin, list & form continuity PASS');
    await p.click('#stageFocus');
    await p.click('#foldToggle');await done(2);
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('#stageFocus').getAttribute('aria-pressed'),'false');
    assert.equal(await p.locator('.journey:not([hidden]) textarea').inputValue(),'draft-qa');
    for (const [width,height] of [[320,640],[393,850],[768,1024]]) {
      await p.setViewportSize({width,height});
      await go('page=service&model=xt&pose=2&motion=reduce');
      await p.waitForFunction(()=>document.querySelector('#jump').getBoundingClientRect().bottom<=innerHeight);
      for(const query of ['#platforms','#device','#stageFocus','#foldMotion','#foldToggle','#jump']) {
        const r=await p.locator(query).boundingBox();
        assert.ok(r && r.x>=0 && r.y>=0 && r.x+r.width<=width+1 && r.y+r.height<=height+1,query+' outside '+width);
      }
      const size=()=>p.locator('#windowBox').evaluate(el=>el.offsetHeight);
      const start=await size();
      const position=p.url();
      await p.click('#stageFocus');
      await p.waitForFunction(h=>document.querySelector('#windowBox').offsetHeight>h,start);
      assert.equal(p.url(),position);
      await image('#canvas','mobile-focus-'+width);
      await p.click('#foldToggle');await done(1);
      await p.click('#foldToggle');await done(0);
      await image('#canvas','mobile-expanded-'+width);
      await p.click('#stageFocus');
      await at('service','0');
      await done(0);
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
    }
    assert.deepEqual(errors,[]);
    console.log(engine,'mobile stage 320, 393, 768, focus and fold controls PASS');
  } catch(e) {
    console.error('URL',p.url(),errors.slice(0,4));
    await p.screenshot({path:out+'/'+engine+'-fold-fail.png'}).catch(()=>{});
    throw e;
  } finally { await b.close(); }
})();
