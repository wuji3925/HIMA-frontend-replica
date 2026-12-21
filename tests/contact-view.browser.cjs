// Open the real local sheets. Match clickable cells to all recorded profiles.
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const engine=process.env.ENGINE||'chromium';
const dir=path.resolve(process.env.OUT||'output/playwright/fold26');
const input=JSON.parse(fs.readFileSync(path.join(dir,'after/cases.json'),'utf8'));
const base=pathToFileURL(path.join(dir,'contact/index.html')).href;
(async()=>{
  const browser=await pw[engine].launch();
  const p=await browser.newPage({viewport:{width:1552,height:1030},locale:'zh-CN'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(7800);
  try{
    await p.goto(base+'#service-0');
    const tracks=await p.locator('#track option').evaluateAll(opts=>opts.map(o=>o.value));
    assert.deepEqual(tracks,['after','before','dark','rotated','webkit']);
    for(const track of tracks){
    await p.selectOption('#track',track);
    const states=await p.evaluate(async track=>{
      const keys=[], group=document.getElementById('group');
      for(const opt of group.options){
        group.value=opt.value;
        group.dispatchEvent(new Event('change'));
        const image=document.querySelector('#photos img');
        await image.decode();
        const panel=image.getBoundingClientRect();
        if(Math.abs(panel.width/panel.height-image.naturalWidth/image.naturalHeight)>.01)throw Error('stretched');
        const links=[...document.querySelectorAll('#photos a')];
        for(const a of links){
          const q=new URLSearchParams(a.hash.slice(1));
          if(q.get('key')!==a.dataset.key || q.get('model')+q.get('pose')!==a.dataset.profile)
            throw Error(a.href);
          keys.push([a.dataset.key,a.dataset.profile].join('/'));
        }
        if(track==='before'){
          for(const missing of document.querySelectorAll('#photos a.none')){
            if(missing.querySelector('img')||!missing.hash.includes('mode=fold'))throw Error('borrowed baseline');
          }
        }
        const end=links.at(-1).getBoundingClientRect();
        if(Math.max(Math.abs(end.bottom-panel.bottom),Math.abs(end.right-panel.right))>1)throw Error('misalignment');
      }
      return keys;
    },track);
    assert.deepEqual(states,input.ledger.flatMap(r=>input.profiles.map(c=>r.key+'/'+c.id)));
    }
    await p.selectOption('#track','after');
    const shot=async name=>{
      await p.locator('#photos img').evaluate(i=>i.decode());
      await p.screenshot({path:path.join(dir,engine+'-overview-'+name+'.jpg'),quality:92});
    };
    await p.fill('#search','E755');
    await p.waitForURL(/#manualVersion-default$/);
    await p.locator('[data-key="manualVersion-default"][data-profile="xt1"]').hover();
    assert.match(await p.innerText('#focus'),/Mate XT.*双屏.*712/);
    await shot('manual');
    await p.click('#zoom');await p.click('#zoom');
    await p.fill('#search','service-0');
    await p.locator('[data-key="service-0"][data-profile="xt0"]').hover();
    await shot('desktop');
    await p.setViewportSize({width:390,height:844});await shot('phone');
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await p.locator('[data-key="service-0"][data-profile="duo0"]').click();
    await p.waitForFunction(()=>location.pathname.endsWith('/index.html') && !location.pathname.endsWith('contact/index.html'));
    const q=new URLSearchParams(new URL(p.url()).hash.slice(1));
    assert.equal(q.get('key'),'service-0');assert.equal(q.get('model'),'duo');assert.equal(q.get('pose'),'0');
    assert.equal(q.get('mode'),'diff');
    if(!process.env.PREVIEW){
      const link=await p.locator('#overview').evaluate(a=>a.href);
      assert.equal(link,base+'#service-0');
      await p.click('#overview');
      assert.equal(await p.locator('#names a[aria-current=true] b').textContent(),'服务');
    }
    await p.setViewportSize({width:1540,height:980});
    await p.click('#both');
    assert.equal(await p.inputValue('#scope'),'triple');
    const labels='#photos a[data-key="service-0"]';
    assert.deepEqual(await p.locator(labels).evaluateAll(links=>links.map(a=>a.dataset.profile)),['xt2','xt1','xt0','tri1','tri0']);
    await p.selectOption('#track','rotated');
    const exact=p.locator(labels+'[data-profile=xt1]');
    await exact.hover();
    assert.match(await p.innerText('#focus'),/776 × 712/);
    await exact.click();
    await p.waitForSelector('#grid .picture');
    assert.equal(await p.inputValue('#run'),'rotated');
    await p.reload();await p.click('#overview');
    assert.equal(await p.inputValue('#track'),'rotated');
    assert.equal(await p.inputValue('#scope'),'triple');
    await p.selectOption('#track','dark');
    await p.locator(labels+' img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
    await p.screenshot({path:path.join(dir,engine+'-overview-night.jpg'),quality:92});
    await p.locator('#columns button').nth(1).click();
    assert.equal(await p.inputValue('#scope'),'xt');
    await p.selectOption('#track','before');
    await exact.click();await p.waitForSelector('#grid .picture');
    await p.click('#overview');
    assert.equal(await p.inputValue('#scope'),'xt');
    assert.equal(await p.inputValue('#track'),'before');
    assert.deepEqual(errors,[]);
    console.log(engine,input.ledger.length*input.profiles.length,'cells ×',tracks.length,'tracks, triple, return, keyboard search and mobile navigation PASS');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
