// Public examples must work on a GitHub Pages subpath. Only allow the
// selected web screenshots. No local reference image or path may leave the archive.
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const fs=require('node:fs'), assert=require('node:assert/strict');
const engine=process.env.ENGINE||'chromium',root=process.env.ROOT||'http://127.0.0.1:4174/';
const base=new URL('docs/fold/index.html',root);
const out=process.env.OUT||'output/playwright/examples';
const keys=Object.keys(require('../scripts/fold-highlights.json'));
const models=['xt','duo','tri'];
(async()=>{
  const b=await pw[engine].launch(process.env.TEST_PROXY?{proxy:{server:process.env.TEST_PROXY}}:{});
  try {
    fs.mkdirSync(out,{recursive:true});
    const p=await b.newPage({viewport:{width:1536,height:1000},locale:'zh-CN'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
    p.on('request',r=>{
      if(r.resourceType()==='image'&&r.headers().referer?.includes('docs/fold/')&&!r.url().startsWith(new URL('.',base).href))errors.push('unexpected resource '+r.url());
    });
    await p.goto(root+'os7.html?page=service&sample=showroom&stateId=v8&model=xt&pose=1&os=harmony');
    const url=await p.locator('#foldAlbum').evaluate(x=>x.href);
    const review=new URLSearchParams(new URL(url).hash.slice(1));
    assert.deepEqual(Object.fromEntries(review),{mode:'fold',key:'showroom-v8',model:'xt',pose:'1'});
    assert.equal(url.split('#')[0],base.href);
    await p.check('#inspect');
    await p.waitForFunction(()=>document.getElementById('foldAlbum').hash.includes('grid=1'));
    const marked=await p.locator('#foldAlbum').evaluate(x=>Object.fromEntries(new URLSearchParams(x.hash.slice(1))));
    assert.deepEqual(marked,{...Object.fromEntries(review),grid:'1'});
    await p.uncheck('#inspect');
    await p.waitForFunction(()=>!document.getElementById('foldAlbum').hash.includes('grid=1'));
    const publicHtml=await (await p.goto(url)).text();
    assert(!/file:|\/Users\/|manifest\.csv|\.\.\/\.\.\/\.\.\/.*(?:packages|raw\.png)|"raw":|"refs":/.test(publicHtml));
    assert.equal(await p.locator('#modes [data-mode=proof]').count(),0);
    assert.equal(await p.locator('#tree button').count(),keys.length);
    assert.equal(await p.locator('#pose').inputValue(),'1');
    const check=async (name,expected,capture=false)=>{
      const result=await p.evaluate(async ()=>{
        const shown=[...document.images].filter(e=>e.getClientRects().length);
        await Promise.all(shown.map(i=>i.decode()));
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        const pics=[...document.querySelectorAll('.picture')].filter(e=>e.offsetWidth);
        return {width:Math.max(0,...[document.documentElement,...document.querySelectorAll('main,#controls,#grid,.caption,figcaption,#readings,#readings table,#plans,#planGrid,#planGrid section')].map(e=>e.scrollWidth-e.clientWidth)),
          empty:document.querySelectorAll('.noimage').length,pics:pics.length,shown:shown.length,
          wrong:pics.filter(e=>{
            const image=e.querySelector('img');
            return e.clientWidth<38 || Math.abs((e.clientWidth/e.clientHeight)/(image.naturalWidth/image.naturalHeight)-1)>.025;
          }).map(e=>e.title),
          href:document.querySelector('#live').href};
      });
      assert(result.width<=2&&!result.empty&&result.shown>=expected&&result.pics===expected&&result.wrong.length===0,
        name+' '+JSON.stringify(result));
      assert(result.href.startsWith(root+'os7.html?'),name+' '+result.href);
      if(capture)await p.screenshot({path:out+'/'+engine+'-example-'+name+'.jpg',quality:90});
    };
    await check('linked-vehicle',3);
    await p.check('#layoutMarks');
    await check('vehicle-grid',3,true);
    assert.equal(await p.locator('#planGrid .exports a').count(),0,'no local exports in the published album');
    assert.deepEqual(await p.locator('.guideline').evaluateAll(es=>es.map(e=>e.childElementCount)),[4,8,12]);
    assert.equal(await p.locator('#plans section').count(),3);
    assert.match(await p.locator('#plans').innerText(),/中栏权益/);
    assert.match(await p.locator('#plans a').nth(1).getAttribute('href'),/pose=1.*inspect=true/);
    assert.match(p.url(),/grid=1/);
    await p.reload();
    assert(await p.isChecked('#layoutMarks'));
    await p.uncheck('#layoutMarks');
    assert.equal(await p.locator('#tree [aria-current=true]').getAttribute('data-key'),'showroom-v8');
    await p.click('[data-mode=diff]');
    await check('pair',2,true);
    await p.check('#marks');await p.click('#readings summary');
    assert(await p.locator('#readings tbody tr').count()>=3);
    assert(await p.locator('#readings .partial').count());
    await p.locator('#readings tbody button').last().click();
    assert.equal(await p.locator('#grid i[data-lit]').count(),1);
    await check('dimensions',2,true);
    await p.click('#readings summary');await p.uncheck('#marks');
    await p.check('#wipe');
    await check('swipe',1,true);
    assert.equal(await p.locator('.comparison img').count(),2);
    const box=await p.locator('.compareBox').boundingBox();
    const seek=(x)=>p.mouse.move(box.x+box.width*x,box.y+box.height/2);
    await seek(.5);await p.mouse.down();await seek(.28);await p.mouse.up();
    await p.waitForFunction(()=>new URLSearchParams(location.hash.slice(1)).get('at')==='28');
    await p.reload();
    assert.equal(await p.inputValue('#reveal'),'28');
    const halves=()=>p.locator('.compareBox').evaluate(el=>{
      const r=el.getBoundingClientRect();
      return [.14,.37,.79].map(f=>document.elementFromPoint(r.left+r.width*f,r.top+r.height*.31).closest('.side')?.className);
    });
    await check('split',1);
    assert.deepEqual(await halves(),['side old','side new','side new']);
    for(const [key,at,side] of [['Home','0','new'],['End','100','old']]){
      await p.locator('#reveal').press(key);
      assert.equal(await p.inputValue('#reveal'),at);
      assert.deepEqual(await halves(),Array(3).fill('side '+side));
    }
    await p.locator('#reveal').press('ArrowLeft');
    assert.equal(await p.inputValue('#reveal'),'99');
    await p.locator('.comparison figcaption button').first().click();
    assert.match(await p.getAttribute('#large','src'),/before/);
    await p.keyboard.press('Escape');await p.uncheck('#wipe');
    for(const key of keys) {
      await p.click('#tree button[data-key="'+key+'"]');
      await p.click('[data-mode=fold]');
      for(const model of models) {
        await p.selectOption('#model',model);
        await check(key+'-'+model,model==='xt'?3:2,model==='xt');
        if(key==='service-0'){
          await p.check('#layoutMarks');
          await check('systems-'+model,model==='xt'?3:2,true);
          const copy=await p.locator('#planGrid').innerText();
          assert.match(copy,model==='duo'?/右侧工具区 80/:model==='tri'?/左侧导航 80/:/高宽比/);
          assert.doesNotMatch(copy,/undefined|NaN|待核实/);
          await p.uncheck('#layoutMarks');
        }
        if(key==='car-0'&&model==='xt'){
          await p.check('#marks');
          assert(await p.locator('.picture i').count()>=3);
          await p.locator('.picture').first().click();
          await p.click('#size');
          await p.keyboard.press('Escape');
          await p.uncheck('#marks');
        }
        await p.click('[data-mode=diff]');
        for(let pose=0;pose<(model==='xt'?3:2);pose++) {
          await p.selectOption('#pose',String(pose));
          await check('diff-'+key+model+pose,2);
        }
        await p.click('[data-mode=motion]');
        await check('film-'+key+model,0);
        assert.equal(await p.locator('#filmstrip button').count(),model==='xt'?27:model==='tri'?18:12);
        const anchors=model==='xt'?[0,10,21,24,26]:model==='tri'?[0,7,13,15,17]:[0,9,10,11];
        assert.deepEqual(await p.locator('#moments button').evaluateAll(bs=>bs.map(b=>+b.dataset.frame)),anchors);
        if(model==='xt') {
          assert.equal(await p.inputValue('#seek'),'0');
          await p.locator('#filmstrip button').filter({hasText:'双屏'}).click();
          assert.match(await p.locator('#frameName').innerText(),/双屏/);
          const q=new URL(await p.locator('#live').evaluate(a=>a.href)).searchParams;
          assert.equal(q.get('pose'),'1');
          if(key==='car-0'){
            assert.equal(q.get('vehicle'),'max');
            for(const [id,code] of [['m6','D19-E1 '],['ultra','D19-E621'],['max','D19-E340']]){
              await p.selectOption('#carSample',id);
              await check('car-'+id+'-movie',0,id==='m6');
              assert.equal(await p.inputValue('#seek'),'10');
              if(id==='m6')await p.reload();
              assert.equal(await p.inputValue('#carSample'),id);
              assert((await p.locator('#entry').textContent()).includes(code));
              const path=id==='max' ? '/fold/after/' : '/vehicles/'+id+'/after/';
              assert((await p.locator('#still').evaluate(el=>el.src)).includes(path));
              const live=new URL(await p.locator('#live').evaluate(a=>a.href));
              assert.equal(live.searchParams.get('vehicle'),id);
              assert.equal(live.searchParams.get('pose'),'1');
              await p.click('[data-mode=diff]');await p.check('#wipe');
              await check('car-'+id+'-wipe',1);
              const media=await p.locator('#grid img').evaluateAll(els=>els.map(e=>e.src));
              assert.equal(media.length,2);
              assert(media.every(x=>x.includes(id==='max'?'/fold/':'/vehicles/'+id+'/')&&x.endsWith('/car-0/xt1.jpg')));
              await p.uncheck('#wipe');await p.click('[data-mode=fold]');
              await check('car-'+id+'-stills',3,id==='ultra');
              await p.check('#layoutMarks');
              assert(await p.locator('#planGrid a').evaluateAll((els,v)=>els.length===3&&els.every(e=>new URL(e.href).searchParams.get('vehicle')===v),id));
              await p.uncheck('#layoutMarks');
              await p.click('[data-mode=diff]');await p.click('[data-mode=motion]');
            }
          }
        }
        await p.click('[data-mode=fold]');
      }
    }
    const profiles=require('./review-windows.cjs').filter(c=>!c.rotated&&!c.edge&&!c.contentEdge&&!c.big&&!c.split&&!c.fold);
    const devices=[...new Set(profiles.map(c=>c.model))];
    assert.deepEqual((await p.locator('#model option').evaluateAll(items=>items.map(o=>o.value))).sort(),devices.slice().sort());
    await p.click('#tree button[data-key="service-0"]');
    for(const model of devices.filter(m=>!models.includes(m))){
      await p.selectOption('#model',model);
      const views=profiles.filter(c=>c.model===model);
      await check('all-'+model,views.length);
      await p.click('[data-mode=diff]');
      for(const {pose} of views){
        if(views.length>1)await p.selectOption('#pose',String(pose));
        await check('all-'+model+pose,2);
        const q=new URL(await p.locator('#live').evaluate(a=>a.href)).searchParams;
        assert.equal(q.get('model'),model);assert.equal(q.get('pose'),String(pose));
      }
      if(model==='phone'||views.length===1)assert(await p.locator('[data-mode=motion]').isDisabled());
      else{
        await p.click('[data-mode=motion]');
        for(const pose of model==='xmax'?['0','1']:['0']){
          if(model==='xmax')await p.selectOption('#pose',pose);
          await check('frames-'+model+pose,0);
          assert.equal(await p.locator('#filmstrip button').count(),model==='tri'?18:12);
          assert.equal(await p.inputValue('#model'),model);
        }
      }
      await p.click('[data-mode=fold]');
    }
    await p.selectOption('#model','xt');
    await p.click('#tree button[data-key="service-0"]');
    await p.click('[data-mode=diff]');
    await p.selectOption('#pose','1');
    await p.click('[data-mode=motion]');
    const at=async i=>{
      assert.equal(+await p.inputValue('#seek'),i);
      assert.equal(+await p.getAttribute('#moments [aria-pressed=true]','data-frame'),i);
      const q=new URLSearchParams(new URL(p.url()).hash.slice(1));
      assert.equal(q.get('frame'),String(i));
      assert.equal(q.get('pose'),new URL(await p.locator('#live').evaluate(a=>a.href)).searchParams.get('pose'));
    };
    const select=async i=>{await p.click('#moments [data-frame="'+i+'"]');await at(i)};
    await at(10);
    await select(21);
    await p.click('#tree button[data-key="car-0"]');await at(21);
    await select(24);
    await p.click('#tree button[data-key="service-0"]');await at(24);
    await p.reload();await at(24);
    await p.selectOption('#model','tri');await at(15);
    assert.match(await p.locator('#frameName').innerText(),/回折 52% · 左侧已收/);
    assert.match(await p.locator('#note').innerText(),/先左后右/);
    await select(7);
    assert.match(await p.locator('#frameName').innerText(),/右侧已展/);
    await select(15);
    await p.selectOption('#model','xt');await at(24);
    await select(26);await select(10);
    await p.click('[data-mode=diff]');assert.equal(await p.inputValue('#pose'),'1');
    await p.click('[data-mode=fold]');
    await p.check('#marks');
    await p.click('#readings summary');
    const banner=p.locator('#readings tbody tr').filter({hasText:'service-banner.png'}).first();
    assert.equal(await banner.locator('button').count(),3);
    assert.match(await banner.innerText(),/337 × 189\.5/);
    const shop=p.locator('#readings tbody tr').filter({hasText:'store.webp'});
    assert.match(await shop.innerText(),/页签相交 36\.6%/);
    assert.match(await shop.innerText(),/净露出 34\.2%/);
    assert.equal(await p.locator('#grid .overlap').count(),1);
    await banner.locator('button').last().click();
    await p.locator('#readings').scrollIntoViewIfNeeded();
    const sameBanner=async()=>{
      assert.equal(await p.locator('#grid i[data-lit]').count(),1);
      assert.equal(await p.locator('#grid i[data-peer]').count(),2);
      const headings=await p.locator('#grid [data-match]').allTextContents();
      assert.deepEqual(headings.map(t=>t.split(' · ')[1]),['318 × 178.8 vp','326 × 183.3 vp','337 × 189.5 vp']);
    };
    await sameBanner();
    await check('banner',3,true);
    await p.setViewportSize({width:821,height:900});
    await p.evaluate(()=>document.querySelector('#grid').scrollIntoView({block:'center'}));
    await check('aligned',3,true);await sameBanner();
    const stages=await p.locator('#grid .picture').evaluateAll(pics=>pics.map(pic=>pic.getBoundingClientRect().y));
    assert(Math.max(...stages)-Math.min(...stages)<2,JSON.stringify(stages));
    await banner.locator('button').last().click();
    assert.equal(await p.locator('#grid :is([data-lit],[data-peer])').count(),0);
    await p.click('#readings summary');
    await p.setViewportSize({width:390,height:844});
    await p.evaluate(()=>scrollTo(0,0));
    await check('phone',3,true);
    await p.click('[data-mode=diff]');await p.selectOption('#pose','0');await p.check('#wipe');
    await p.locator('#reveal').evaluate(e=>{e.value=52;e.dispatchEvent(new Event('input'));e.dispatchEvent(new Event('change'))});
    for (const k of ['.old','.new'])assert(await p.locator('.comparison '+k+' i').count()>0);
    await check('phone-swipe',1,true);
    await p.setViewportSize({width:320,height:710});await check('mini-swipe',1,true);
    await p.click('#readings summary');
    await banner.locator('button').last().click();
    assert.equal(await p.inputValue('#reveal'),'0');
    await banner.locator('button').first().click();
    assert.equal(await p.inputValue('#reveal'),'100');
    await p.locator('#readings').scrollIntoViewIfNeeded();
    await check('mini-metrics',1,true);
    const shift=await p.evaluate(()=>{
      const h=document.querySelectorAll('#readings thead th'),r=document.querySelectorAll('#readings tbody tr:first-child td');
      return [...r].map((el,i)=>Math.abs(el.getBoundingClientRect().x-h[i+1].getBoundingClientRect().x));
    });
    assert(shift.length===2 && shift.every(x=>x<2),JSON.stringify(shift));
    await p.reload();
    assert(await p.locator('#readings').evaluate(e=>e.open));
    assert.equal(await p.inputValue('#reveal'),'100');
    await p.click('#readings summary');
    await p.setViewportSize({width:390,height:844});
    await p.uncheck('#wipe');
    await p.click('[data-mode=motion]');
    await check('phone-motion',0,true);
    await p.reload();await check('phone-reload',0);
    await p.goto(root+'os7.html?os=ios&model=duo&pose=0&page=car&sample=seat');
    await p.goto(await p.locator('#foldAlbum').evaluate(a=>a.href));
    assert.match(p.url(),/contact\/ledger\.html#seat-default&scope=duo&pose=0/);
    assert.equal(await p.inputValue('#scope'),'duo');
    const target=p.locator('#photos [data-current]');
    assert.equal(await target.getAttribute('data-key'),'seat-default');
    assert.equal(await target.getAttribute('data-profile'),'duo0');
    await p.click('#album');
    assert.equal(await p.locator('#photos a').count(),9*5);
    await p.click('#fullIndex');
    assert.match(p.url(),/contact\/ledger\.html#car-0&scope=triple/);
    await p.goto(root+'os7.html?page=car&os=harmony&model=xt&pose=1&vehicle=m6&inspect=true');
    const carLink=await p.locator('#foldAlbum').evaluate(a=>a.href);
    assert.equal(new URLSearchParams(new URL(carLink).hash.slice(1)).get('vehicle'),'m6');
    await p.goto(carLink);
    await check('phone-m6',3,true);
    assert.equal(await p.inputValue('#carSample'),'m6');
    await p.selectOption('#carSample','ultra');
    await check('phone-ultra',3);
    assert((await p.locator('#finding').innerText()).includes('地平线'));
    await p.click('[data-mode=motion]');await check('phone-ultra-frames',0);
    assert.equal(new URL(await p.locator('#live').evaluate(a=>a.href)).searchParams.get('vehicle'),'ultra');
    await p.click('#overview');
    await p.waitForSelector('#photos a');
    assert.equal(await p.locator('#photos a').count(),9*profiles.length);
    assert.match(p.url(),/vehicle=ultra/);
    assert.equal(await p.locator('#track option').count(),2);
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await p.click('#both');
    assert.equal(await p.locator('#photos a').count(),45);
    await p.setViewportSize({width:1540,height:1010});
    await p.fill('#search','service-0');
    for(const track of ['after','before']){
      await p.selectOption('#track',track);
      const cards=p.locator('#photos a[data-key="service-0"] img');
      await cards.evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
      assert.equal(await cards.count(),5);
      assert(await cards.evaluateAll((imgs,track)=>imgs.every(i=>i.src.includes('/'+track+'/service-0/')),track));
      await p.screenshot({path:out+'/'+engine+'-public-triple-'+track+'.jpg',quality:92});
    }
    await p.fill('#search','m6');
    await p.locator('#photos a[href*="vehicle=m6"][data-profile="xt1"]').click();
    await check('m6-overview',2);
    assert.equal(await p.inputValue('#carSample'),'m6');
    assert.equal(await p.inputValue('#pose'),'1');
    await p.reload();await p.click('#overview');
    assert.equal(await p.inputValue('#scope'),'triple');
    assert.equal(await p.inputValue('#track'),'before');
    assert.match(p.url(),/vehicle=m6/);
    assert.deepEqual(errors,[]);
    console.log(engine,keys.length,'examples, all',devices.length,'presets,',profiles.length,'windows, fold / diff / motion, mobile PASS');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
