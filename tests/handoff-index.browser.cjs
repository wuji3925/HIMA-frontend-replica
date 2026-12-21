// Unzip and open index.html with no development server or network.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {pathToFileURL,fileURLToPath}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const engine=process.env.ENGINE||'chromium',out=path.resolve(process.env.OUT||'output/playwright/fold26');
const packages=process.env.PACK_ONLY?[process.env.PACK_ONLY]:['handoff','handoff-all'];
(async()=>{
  const b=await pw[engine].launch();
  const errors=[];
  try{
    const p=await b.newPage({viewport:{width:1512,height:980},locale:'zh-CN'});
    // Playwright's offline emulation also blocks file: navigations on
    // WebKit. Reject network schemes explicitly and leave local assets alone.
    await p.route(/^https?:/,route=>route.abort());
    p.setDefaultTimeout(8000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
    for(const dir of packages){
      const folder=path.resolve(out,dir),file=path.join(folder,'index.html');
      const entry=pathToFileURL(file).href;
      const raw=fs.readFileSync(file,'utf8');
      assert(!/file:|\/Users\/|localhost:|\/packages\/|"raw":|"refs":|127\.0\.0\.1/.test(raw));
      const all=dir==='handoff-all';
      const check=async (key,model,wide,marks=false)=>{
        await p.setViewportSize(wide?{width:1512,height:980}:{width:375,height:830});
        await p.goto(entry+'#key='+key+'&model='+model+(marks?'&marks=1&grid=1':''));
        await p.reload();
        await p.waitForSelector('#grid figure .picture img');
        await p.evaluate(async()=>Promise.all([...document.querySelectorAll('#grid figure .picture img')].map(i=>i.decode())));
        assert.equal(await p.locator('#tree button').count(),all?259:18);
        assert.equal(await p.locator('#modes').isVisible(),false);
        const snapshots=await p.locator('#grid figure').evaluateAll(figs=>figs.map(el=>({
          hrefs:[...el.querySelectorAll('figcaption a')].map(a=>a.href),
          jpeg:el.querySelector('img').src
        })));
        assert.equal(snapshots.length,model==='xt'?3:model==='tri'||model==='duo'?2:1);
        for(const {hrefs,jpeg} of snapshots){
          const here=fileURLToPath(jpeg);
          assert.equal(path.dirname(here),path.join(folder,key));
          const tag=path.basename(here,'.jpg');
          assert(tag.startsWith(model));
          assert.equal(hrefs.length,3);
          assert.deepEqual(hrefs.slice(0,2).map(href=>fileURLToPath(href)),['.md','.json'].map(ext=>path.join(folder,key,tag+ext)));
          const meta=JSON.parse(fs.readFileSync(fileURLToPath(hrefs[1]),'utf8'));
          const online=new URL(hrefs[2]);
          assert.equal(online.origin,'https://wuji3925.github.io');
          const inspect=new URL(meta.url);
          inspect.searchParams.delete('inspect');
          for(const [k,v] of inspect.searchParams)assert.equal(online.searchParams.get(k),v,k+' '+here);
        }
        assert.equal(await p.evaluate(()=>Math.max(...[document.documentElement,...document.querySelectorAll('main,#grid,figure,#plans,.caption,figcaption')]
          .map(el=>el.scrollWidth-el.clientWidth)))<=1,true);
        await p.screenshot({path:path.join(out,engine+'-'+dir+'-'+key+'-'+model+'.jpg'),quality:90});
      };
      await check('service-0','xt',true,true);
      await p.click('button[aria-label="下一机型"]');
      assert.equal(await p.inputValue('#model'),'tri');
      await p.click('button[aria-label="上一机型"]');
      assert.equal(await p.inputValue('#model'),'xt');
      await p.selectOption('#model','tri');
      assert.equal(await p.locator('#grid figure').count(),2);
      await check('car-0','tri',true);
      await check('bank-default','duo',true,true);
      await check('showroom-v8','xt',false);
      if(all)await check('brands-default','pura70',true,true);
      console.log(engine,dir,'offline assets, states, labels, exact files, live routing and fit PASS');
    }
    assert.deepEqual(errors,[]);
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
