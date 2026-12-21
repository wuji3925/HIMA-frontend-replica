// Optional local audit outputs. Do not publish the atlas or the phone originals.
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path'),fs=require('node:fs');
const engine=process.env.ENGINE||'chromium';
const root=path.resolve(process.env.OUT||'output/playwright/postures');
(async()=>{
 const b=await pw[engine].launch();
 try {
  const p=await b.newPage({viewport:{width:1580,height:980},locale:'zh-CN'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(6000);
  const main=pathToFileURL(path.join(root,'index.html')).href;
  const file=label=>path.join(root,engine+'-view-'+label+'.jpg');
  const check=async(label,save=false)=>{
    await p.evaluate(async()=>{
      await Promise.all([...document.images].filter(i=>i.offsetWidth).map(i=>i.decode()));
      await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);
    });
    const result=await p.evaluate(()=>({
      broken:[...document.images].filter(i=>i.offsetWidth&&!i.naturalWidth).map(i=>i.alt),
      errors:errorsInView(),
      width:document.documentElement.scrollWidth-innerWidth,
      cards:[...document.querySelectorAll('.picture')].filter(e=>e.offsetWidth).map(e=>[e.clientWidth,e.clientHeight]),
      live:document.getElementById('live').href,
      badSize:Array.from(document.querySelectorAll('.picture img')).filter(im=>im.offsetWidth&&Math.abs((im.width/im.height)/(im.naturalWidth/im.naturalHeight)-1)>.018).map(im=>im.alt)
    }));
    assert.deepEqual(result.errors,[],label+' missing pictures');
    assert.deepEqual(result.badSize,[],label+' distorted pictures');
    assert.deepEqual(result.broken,[],label+' broken image');
    assert.ok(result.width<=1,label+' content overflow '+result.width);
    assert.equal(errors.length,0,errors.join('\n'));
    if(save)await p.screenshot({path:file(label),quality:91});
    return result;
  };
  await p.addInitScript(()=>window.errorsInView=()=>Array.from(document.querySelectorAll('.noimage')).filter(n=>n.offsetWidth&&n.textContent.includes('本机')).map(n=>n.textContent));
  await p.goto(main+'#model=xt&key=service-0');
  await p.waitForSelector('#grid img');
  const first=await check('service',true);assert.equal(first.cards.length,3);assert.ok(fs.existsSync(require('node:url').fileURLToPath(first.live)));
  await p.check('#layoutMarks');await check('service-grid',true);
  const bundle=fs.existsSync(path.join(root,'handoff-all-verified.json'));
  const handoff=p.locator('#planGrid .exports a');
  assert.equal(await handoff.count(),bundle?6:0);
  for(const link of await handoff.evaluateAll(items=>items.map(a=>a.href))){
    assert.match(link,/handoff-all\/service-0\/xt[012]\.(md|json)$/);
    assert.ok(fs.statSync(require('node:url').fileURLToPath(link)).size>100,link);
  }
  for(const model of await p.locator('#model option').evaluateAll(options=>options.map(o=>o.value))){
    await p.selectOption('#model',model);
    for(const run of ['after','webkit','dark','rotated']){
      await p.selectOption('#run',run);
      await check('layout '+model+' '+run);
      assert.equal(await handoff.count(),run==='after' && bundle?2*await p.locator('#planGrid section').count():0);
      const state=await p.evaluate(()=>[...document.querySelectorAll('#grid .picture')].map((pic,i)=>{
        const plan=document.querySelectorAll('#planGrid section')[i], grid=pic.querySelector('.guideline');
        const col=grid.firstElementChild.getBoundingClientRect().width;
        return [plan.innerText.includes(grid.childElementCount+' 列基准栅格'),col>0&&grid.clientWidth<=pic.clientWidth,
          !!plan.querySelector('p').textContent,plan.querySelector('a').href.includes('inspect=true')];
      }));
      assert(state.length>0 && state.flat().every(Boolean),model+' '+run+' '+JSON.stringify(state));
    }
  }
  await p.selectOption('#run','after');await p.selectOption('#model','xt');await p.uncheck('#layoutMarks');
  await p.check('#marks');await check('marked',true); assert.ok(await p.locator('#grid i').count()>0);
  await p.click('[data-mode=diff]');await p.selectOption('#pose','1');await check('diff',true);
  await p.locator('#grid .picture').first().click();await p.click('#size');await p.keyboard.press('Escape');
  await p.click('[data-mode=proof]');await check('evidence',true);
  const hasRefs=await p.evaluate(()=>Object.keys(current.refs).length);
  if(hasRefs)assert.equal((await check('proof')).cards.length,3);
  await p.check('#missing'); assert.ok((await p.locator('#tree button').count())>0);
  assert.ok((await p.locator('#grid .noimage').count())>0);
  await p.uncheck('#missing');await p.fill('#search','service-0');await p.locator('#tree button[data-key="service-0"]').click();
  await p.fill('#search','');await p.click('[data-mode=fold]');
  await p.check('#marks'); await p.check('#layoutMarks');
  await p.click('[data-key="guideArticle-default"]');
  await check('sample-mask',true);assert.match(await p.locator('#readings .mask').first().textContent(),/仅样图/);
  await p.click('[data-key="service-0"]');await p.uncheck('#layoutMarks');
  await p.click('[data-mode=motion]');await p.selectOption('#engine',engine);
  for(const model of ['xt','tri','duo','purax','fold7','x5','xmax']) {
    await p.selectOption('#model',model);assert.equal(await p.locator('#filmstrip button').count(),model==='xt'?27:model==='tri'?18:12);
    if(model==='xmax')await p.selectOption('#pose','1');
    await p.locator('#filmstrip button').nth(6).click();await check('film-'+model,model==='xt');
  }
  await p.selectOption('#model','xt');
  await p.selectOption('#scene','car');
  await p.locator('#filmstrip button').nth(10).click();
  const live=new URL(await p.locator('#live').getAttribute('href'),p.url());
  assert.equal(live.searchParams.get('pose'),'1');
  assert.equal(live.searchParams.get('vehicle'),'max');
  await p.selectOption('#carSample','m6');
  assert.equal((new URL(await p.locator('#live').getAttribute('href'),p.url())).searchParams.get('vehicle'),'m6');
  assert.match(await p.locator('#still').getAttribute('src'),/vehicles\/m6\/after/);
  assert.equal(await p.inputValue('#seek'),'10');
  await p.reload();
  await p.waitForFunction(()=>Number(document.querySelector('#seek').value)===10);
  assert.match(await p.locator('#frameName').textContent(),/双屏/);
  await p.locator('#filmstrip button').nth(6).click();
  await p.click('#play');await p.waitForFunction(()=>Number(document.querySelector('#seek').value)>6);
  await p.click('#play');await p.selectOption('#scene','article');await check('comment');
  await p.click('[data-mode=fold]');await p.selectOption('#model','xt');
  await p.click('[data-key="car-0"]');await p.click('[data-mode=proof]');
  for(const [id,code] of [['ultra','D19-E621'],['m6','D19-E1 '],['max','D19-E340']]){
    await p.selectOption('#carSample',id);await check('car-proof-'+id,true);
    assert((await p.locator('#entry').textContent()).includes(code));
    if(id!=='max')assert.equal(await p.locator('#grid img[src*="vehicles/'+id+'/"][src$="car-0-raw.png"]').count(),1);
  }
  await p.click('[data-mode=fold]');
  await p.click('[data-key="storage-discussion"]');
  const full=await p.evaluate(()=>data.runs.length===5);
  if(full)for(const k of ['dark','rotated','webkit','after']){await p.selectOption('#run',k);await check(k);}
  if(!await p.evaluate(()=>data.draft)) {
    assert(await p.evaluate(()=>Object.values(data.films).every(f=>Object.keys(f).length===data.ledger.length)));
    for (const key of ['purchaseDetail-default','purchaseHistory-default','purchaseMap-default','editSignature-default','avatarView-default']) {
      await p.goto(main+'#mode=diff&model=xt&key='+key);
      await p.reload();
      await p.waitForFunction(k=>current.key===k,key);
      await check('new-'+key);
      assert.equal(await p.locator('#grid .noimage').count(),1);
      await p.click('[data-mode=motion]');
      assert.equal(await p.locator('#filmstrip button').count(),27);
      assert.equal(await p.evaluate(()=>current.key),key);
      await p.click('[data-mode=proof]');
      const proof=await check('new-proof-'+key);
      const linked=await p.evaluate(()=>Object.keys(current.refs).length>0);
      assert.equal(proof.cards.length,linked?3:2);
    }
  }
  if(full){
    await p.goto(main+'#mode=fold&model=xt&key=service-0&marks=1');
    await p.reload();
    for (const run of ['after','rotated','dark','webkit']) {
      await p.selectOption('#run',run);
      await check(run+'-boxes');
      const target=await p.evaluate(()=>current.stats[document.getElementById('run').value].xt1[2][0]);
      assert.equal(await p.locator('#grid figure:nth-child(2) i span').first().innerText(),target[2]+'×'+target[3]);
    }
  }
  for (const key of ['car-0','discover-2','pointsGoods-default','edition-default','storage-discussion']){
    await p.goto(main+'#mode=proof&model=xt&key='+key);
    await p.reload(); await p.waitForFunction(k=>current.key===k,key);await check(key);
  }
  await p.setViewportSize({width:390,height:844});await p.click('[data-mode=fold]');await check('mobile',true);
  await p.click('[data-mode=motion]');await check('mobile-motion',true);
  assert.deepEqual(errors,[]);
  console.log(engine,full?'complete':'draft','viewer OK, references on disk',hasRefs);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
