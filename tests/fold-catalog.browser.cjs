// Public web thumbnails only. Validate the actual links against the page and
// posture ledgers, including a Pages subpath and the offline file:// path.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const engine=process.env.ENGINE||'chromium',out=process.env.OUT||'output/playwright/catalog';
const root=new URL(process.env.ROOT||'http://127.0.0.1:4174/');
const url=new URL('docs/fold/contact/ledger.html',root);
const deep=process.env.CATALOG_ROUTES==='1';
const local=pathToFileURL(path.resolve('docs/fold/contact/ledger.html'));
const source=JSON.parse(fs.readFileSync((process.env.ARCHIVE||'output/playwright/fold26')+'/after/cases.json','utf8'));
const {profiles,ledger}=source;
const highlights=Object.keys(require('../scripts/fold-highlights.json'));
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const b=await pw[engine].launch(process.env.TEST_PROXY?{proxy:{server:process.env.TEST_PROXY}}:{});
  const p=await b.newPage({viewport:{width:1536,height:998},locale:'zh-CN',reducedMotion:'reduce'});
  const errors=[];
  const preview=async(name)=>{
    await p.screenshot({path:out+'/'+engine+'-catalog-'+name+'.jpg',quality:94});
  };
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
  p.setDefaultTimeout(24000);
  try{
    const html=await (await p.goto(url.href+'#service-0')).text();
    assert(!/file:|\/Users\/|\.csv|manifest\.json|HIMA-2026|"raw":|"refs":|\.png|\.jpg"|\/packages\//.test(html));
    const rows=await p.evaluate(async()=>{
      const groups=document.querySelector('#group'),result=[];
      for(const opt of groups.options){
        groups.value=opt.value;
        groups.dispatchEvent(new Event('change'));
        await new Promise((resolve,reject)=>{
          const check=()=>document.querySelector('#photos[aria-busy=true]')?requestAnimationFrame(check):
            document.querySelector('#photos>img')?resolve():reject(new Error('Missing group '+opt.value));
          check();
        });
        const sheet=document.querySelector('#photos>img');
        await sheet.decode();
        const list=Array.from(document.querySelectorAll('#photos a'),a=>[a.dataset.key,a.dataset.profile,a.href]);
        result.push({src:sheet.src,w:sheet.naturalWidth,h:sheet.naturalHeight,list});
      }
      return result;
    });
    const cells=rows.flatMap(r=>r.list),all=[];
    assert.equal(cells.length,profiles.length*ledger.length);
    for(const row of rows){
      assert(row.src.startsWith(new URL('ledger-',url).href)&&row.src.endsWith('.webp'),row.src);
      assert(row.w>2000&&row.h>=180*row.list.length/profiles.length,[row.w,row.h]);
    }
    for(const [i,item] of cells.entries()){
      const r=ledger[Math.floor(i/profiles.length)],c=profiles[i%profiles.length];
      const [key,device,href]=item;
      assert.equal(key,r.key);
      assert.equal(device,c.id);
      const live=new URL(href);
      assert.equal(live.origin+live.pathname,new URL('os7.html',root).href);
      assert.deepEqual(Object.fromEntries(live.searchParams),{
        ...Object.fromEntries(new URLSearchParams(r.route)),os:c.os,model:c.model,pose:String(c.pose),basis:'engineering',theme:'light'});
      if(i%profiles.length===Math.floor(i/profiles.length)%profiles.length)all.push({key,device,href,c});
    }
    assert.equal(all.length,ledger.length);
    const missing=await p.locator('#gaps option').evaluateAll(items=>items.map(o=>o.value).slice(1));
    assert.equal(missing.length,13);
    for(const key of missing){
      await p.selectOption('#gaps',key);
      assert(p.url().includes('#'+key));
      assert.match(await p.locator('#names [aria-current=true]').innerText(),/仅相关图|缺参考图/);
    }
    const previous=p.url();
    await p.focus('#search');
    await p.keyboard.type('booking-m',{delay:25});
    assert.equal(p.url(),previous,'selecting unrelated pages while still typing');
    await p.keyboard.type('6');
    await p.waitForURL(/#booking-m6(?:&|$)/);
    await p.locator('#search').evaluate(field=>{
      field.dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true}));
      field.value='car-0';
      field.dispatchEvent(new InputEvent('input',{bubbles:true,isComposing:true}));
    });
    assert(p.url().includes('#booking-m6'),'changed sheet during IME composition');
    await p.locator('#search').evaluate(field=>field.dispatchEvent(new CompositionEvent('compositionend',{bubbles:true})));
    await p.waitForURL(/#car-0(?:&|$)/);
    await p.locator('#photos>img').evaluate(im=>im.decode());
    await preview('windows');
    await p.click('#both');
    const verifyDetails=async(count)=>{
      await p.waitForSelector('#photos[data-ready]');
      const result=await p.evaluate(async()=>{
        const tiles=Array.from(document.querySelectorAll('#photos .crop'));
        if(location.protocol!=='file:'){
          for(const t of tiles){
            if(t.getContext('2d').getImageData(20,20,1,1).data[3]!==255)throw Error('Unpainted cell');
          }
        }
        return {count:tiles.length,broken:tiles.filter(el=>{
          const r=el.getBoundingClientRect(),box=el.parentElement.getBoundingClientRect();
          return r.width<22||r.height<52||r.width>box.width+1||r.height>box.height+1||
            Math.abs(r.width/r.height-el.width/el.height)>.04;
        }).length,overflow:document.documentElement.scrollWidth-innerWidth};
      });
      assert.equal(result.overflow,0);
      assert.equal(result.broken,0);
      assert.equal(result.count,count*await p.locator('#names a').count());
    };
    await verifyDetails(5);
    await preview('triple');
    for(const model of new Set(profiles.map(c=>c.model))){
      await p.selectOption('#scope',model);
      await verifyDetails(profiles.filter(c=>c.model===model).length);
    }
    const screenshots=[['seat-default','duo',0],['booking-m6','xt',1],['noticeDetail-comments','tri',0],
      ['config-rims','fold7',1],['tires-m6','xt',0],['station-default','purax',1]];
    for(const [key,model,pose] of screenshots){
      await p.goto(new URL('ledger.html#'+key+'&scope='+model+'&pose='+pose+'&grid=1',url).href);
      await p.reload();
      const target=p.locator('#photos [data-current]');
      assert.equal(await target.getAttribute('data-key'),key);
      assert.equal(await target.getAttribute('data-profile'),model+pose);
      assert(await p.isChecked('#inspectToggle'));
      const c=profiles.find(c=>c.id===model+pose);
      await verifyDetails(profiles.filter(c=>c.model===model).length);
      if(model==='duo'||key==='booking-m6')await preview(key);
      assert.equal(new URL(await target.getAttribute('href'),url).searchParams.get('inspect'),'true');
      await p.click('#inspectToggle');
      assert(!new URL(await target.getAttribute('href'),url).searchParams.has('inspect'));
      await p.click('#inspectToggle');
      await target.click();
      await checkState(key,c,true);
    }
    async function checkState(key,c,inspect){
      await p.waitForFunction(()=>window.HimaBench?.snapshot()?.record&&window.BenchHost?.layout());
      const actual=await p.evaluate(()=>{
        const s=HimaBench.snapshot(),cfg=BenchHost.cfg,L=BenchHost.layout();
        return [s.record.pageId+'-'+s.record.stateId,cfg.model+cfg.pose,L.w,L.h,!!cfg.inspect,document.querySelector('#foldAlbum').href];
      });
      assert.deepEqual(actual.slice(0,5),[key,c.id,c.width,c.height,inspect]);
      const back=new URL(actual[5]);
      const detailed=highlights.includes(key);
      assert.equal(back.pathname,detailed?new URL('../index.html',url).pathname:url.pathname);
      if(detailed)assert.equal(new URLSearchParams(back.hash.slice(1)).get('key'),key);
      else assert.equal(back.hash,'#'+key+'&scope='+c.model+'&pose='+c.pose+(inspect?'&grid=1':''));
    }
    await p.setViewportSize({width:390,height:844});
    await p.goto(local.href+'#service-0&scope=triple');
    await verifyDetails(5);
    assert.equal(await p.locator('#scroll').evaluate(el=>el.scrollLeft),0);
    await preview('phone');
    await p.fill('#search','station-default');
    await p.selectOption('#scope','xt');
    await verifyDetails(3);
    assert(await p.locator('#photos [data-current]').evaluate(el=>{
      const box=el.getBoundingClientRect(),sc=document.querySelector('#scroll');
      return box.left>=document.querySelector('#names').getBoundingClientRect().right-1 && box.right<=sc.getBoundingClientRect().right+1;
    }));
    await preview('phone-station');
    await p.selectOption('#gaps','stationMap-pin0');
    await verifyDetails(3);
    assert.match(await p.innerText('#focus'),/仅相关图/);
    await preview('phone-gap');
    await p.selectOption('#scope','all');
    await p.locator('#photos>img').evaluate(im=>im.decode());
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
    if(deep){
      await p.setViewportSize({width:1460,height:930});
      const failures=[];
      for(const [i,{key,c,href}] of all.entries()){
        try{
          await p.goto(href);
          await checkState(key,c,false);
        }catch(e){failures.push([key,c.id,String(e).slice(0,220)])}
        if(i%30===29)console.log(engine,i+1,'routes, failures',failures.length,failures.slice(-1));
      }
      assert.deepEqual(failures,[]);
    }
    assert.deepEqual(errors,[]);
    console.log(engine,cells.length,'catalog links,',rows.length,'sheets,',screenshots.length,'inspected routes,',deep?all.length:0,'direct routes OK');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
