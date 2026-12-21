const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const engine = process.env.ENGINE || 'chromium';
const root = process.env.ROOT || 'http://127.0.0.1:4174/';
const out = process.env.OUT || 'output/playwright/guide';
fs.mkdirSync(out,{recursive:true});
(async()=>{
  const browser=await pw[engine].launch(process.env.TEST_PROXY ? {proxy:{server:process.env.TEST_PROXY}} : {});
  const page=await browser.newPage({viewport:{width:1512,height:982},reducedMotion:'reduce'});
  page.setDefaultTimeout(process.env.TEST_PROXY?30000:8500);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.stack||e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()]);});
  page.on('request',r=>{if(r.method()!=='GET')errors.push(r.method());});
  const click=s=>page.locator(s).first().click();
  const load=async query=>{
    await page.goto(root+'os7.html?'+query);
    await page.waitForFunction(()=>window.HimaBench?.snapshot().record);
  };
  const save=async (id,file)=>{
    const [result]=await Promise.all([page.waitForEvent('download'),click('#'+id)]);
    const target=path.join(out,engine+'-'+file);
    await result.saveAs(target);
    return fs.readFileSync(target,'utf8');
  };
  const noOverflow=async()=>{
    const issues=await page.evaluate(()=>['#mediaGuide','#artDetail','#artPreviews','#artProof','#artMeta','.art-sliders','html'].flatMap(s=>{
      const el=document.querySelector(s);return el.clientWidth && el.scrollWidth>el.clientWidth+1?[[s,el.clientWidth,el.scrollWidth]]:[];
    }));
    assert.deepEqual(issues,[]);
  };
  const photo=async id=>page.screenshot({path:out+'/'+engine+'-'+id+'.png',clip:await page.locator('#mediaGuide').boundingBox()});
  const guideReady=()=>page.waitForFunction(()=>document.querySelector('#mediaGuide').open &&
    document.querySelector('#artSource img').naturalWidth && document.querySelectorAll('#artPreviews img').length>0 &&
    document.querySelector('#artTest').getAttribute('aria-busy')==='false');
  try{
    await load('page=discover&model=xt&os=harmony&art=discover');
    await guideReady();
    assert.equal(await page.locator('#artTitle').textContent(),'发现轮播');
    const checkMediaHeadings=async()=>{
      const names=await page.locator('#artList h4').allTextContents();
      assert.equal(new Set(names).size,names.length,'repeated media headings '+names);
    };
    await checkMediaHeadings();
    const count=await page.locator('#artList [data-art]').count();
    assert.equal(count,await page.evaluate(()=>HimaArt.art.length));
    await noOverflow();await photo('guide');
    const recorded=await page.evaluate(()=>HimaArtSizes);
    const groups=Object.keys(recorded.groups);
    for (const key of groups) {
      await page.selectOption('#artSet',key);
      const sizes=await page.locator('#artPreviews figure').evaluateAll(nodes=>nodes.map(n=>n.dataset.size));
      assert.deepEqual(sizes,recorded.groups[key].map(k=>recorded.rules['art.discover'].samples[k].slot.join(',')));
    }
    await page.selectOption('#artSet','all');
    assert.equal(await page.locator('#artAuditList > div').count(),recorded.windows);
    await click('#artAudit summary');
    await click('#drawSubject');
    assert.equal(await page.locator('#artAuditList [data-state=risk]').count(),0);
    await noOverflow();
    await photo('audit');
    const all=JSON.parse(await save('artExportJSON','artwork-all.json'));
    assert.equal(new Set(all.trial.frames.map(f=>f.windowIndex)).size,recorded.windows);
    assert.equal(all.trial.plan.solution,'keep');
    assert.equal(all.trial.shared.percent,100);
    await click('#drawSubject');
    await page.selectOption('#artSet','bundle');
    const destinations=page.locator('.art-targets select');
    assert.equal(await destinations.count(),3);
    assert.equal(await destinations.first().locator('option').count(),Object.keys(recorded.rules).length);
    await click('#artCrop');
    await click('#drawSubject');
    await noOverflow();await photo('reuse');
    await click('#artOptimize');
    const reuse=JSON.parse(await save('artExportJSON','reuse.json')).trial;
    assert.equal(reuse.reuse.masters,1);
    assert.equal(reuse.reuse.extraPerPlatform,0);
    assert.deepEqual(reuse.reuse.placements.map(p=>p.fit),['cover','cover','contain']);
    assert.ok(reuse.frames.every(f=>f.fits));
    assert.ok(reuse.frames.length>=recorded.windows*3);
    assert.match(await save('artExportMarkdown','bundle.md'),/同一活动可用 1 张母图/);
    await click('#artAudit summary');
    await page.waitForFunction(n=>document.querySelectorAll('#artAuditList > div').length===n,reuse.frames.length);
    await destinations.nth(1).selectOption('art.showroom');
    await page.waitForSelector('#artAuditList [data-state=risk]',{state:'attached'});
    await click('#artOptimize');
    assert.equal(await page.locator('#artAuditList [data-state=risk]').count(),0);
    await click('#artAudit summary');
    await click('#drawSubject');
    await page.selectOption('#artSet','reuse');
    await click('#artCrop');
    assert.match(await page.locator('#artSafety').innerText(),/56\.2/);
    await click('#drawSubject');
    assert.equal(await page.locator('#artSolve').innerText(),'切换完整显示');
    await click('#artSolve');
    assert.equal(await page.locator('#artFit').getAttribute('aria-pressed'),'true');
    await click('#drawSubject');
    await page.selectOption('#artSet','stress');
    await click('#artCrop');
    assert.match(await page.locator('#artPreviews figure').nth(1).innerText(),/裁去 43\./);
    await photo('stress');
    await click('#drawSubject');
    assert.equal(await page.locator('#artSolve').innerText(),'切换完整显示');
    const subject=await page.locator('#artSource').boundingBox();
    await page.mouse.move(subject.x+subject.width*.02,subject.y+subject.height*.25);
    await page.mouse.down();
    await page.mouse.move(subject.x+subject.width*.34,subject.y+subject.height*.66,{steps:6});
    await page.mouse.up();
    assert.equal(await page.locator('#artSolve').innerText(),'应用对齐点');
    await photo('subject');
    await click('#artSolve');
    assert.match(await page.locator('#artDecision').innerText(),/完整/);
    await page.selectOption('#artScale','3');
    const proposal=JSON.parse(await save('artExportJSON','subject.json'));
    assert.equal(proposal.trial.plan.multiplier,3);
    assert.equal(proposal.trial.plan.solution,'keep');
    assert.equal(proposal.inventory.find(i=>i.id==='art.discover').uniqueFiles,2);
    await page.locator('#subjectFields input').nth(2).fill('95');
    assert.equal(await page.locator('#artSolve').innerText(),'切换完整显示');
    await click('#artSolve');
    await page.locator('#artFit[aria-pressed=true]').waitFor();
    assert.equal(await page.locator('#artFit').getAttribute('aria-pressed'),'true');
    await click('#drawSubject');
    await click('#artCrop');
    const clipped=await page.evaluate(()=>[...document.querySelectorAll('#artPreviews img')].filter(i=>
      i.clientWidth>i.parentElement.clientWidth+1||i.clientHeight>i.parentElement.clientHeight+1).length);
    assert.equal(clipped,0);
    await page.locator('#alignX').press('Home');
    assert.equal(await page.locator('#alignX').inputValue(),'0');
    await page.setInputFiles('#artFile',{name:'sample-do-not-export.webp',mimeType:'image/webp',
      buffer:fs.readFileSync(path.join(__dirname,'..','assets/d19/wenjie.webp'))});
    await guideReady();
    assert.equal(await page.locator('#artSource img').evaluate(n=>n.naturalWidth),342);
    assert.ok(await page.locator('#artShare').isHidden());
    const json=await save('artExportJSON','local-art.json');
    assert(!json.includes('sample-do-not-export')&&!json.includes('blob:'));
    const report=JSON.parse(json);
    assert.equal(report.trial.frames.length,3);
    assert.equal(report.trial.shared.rect[0],0);
    assert.equal(report.trial.set,'stress');
    assert(report.trial.shared.percent>0 && report.trial.shared.percent<100);
    assert.equal(report.catalog.length,count);
    assert.ok(report.active.find(a=>a.id==='art.discover'));
    const md=await save('artExportMarkdown','local-art.md');
    assert.ok(md.includes('art.charge')&&md.includes('共同可见')&&md.includes('跨端实测'));
    assert(!md.includes('sample-do-not-export'));
    await click('#artReset');await guideReady();
    await page.fill('#artSearch','banner');
    await checkMediaHeadings();
    assert.ok(await page.locator('#artList [data-art]').count()>=5);
    await page.fill('#artSearch','');
    for (const key of Object.keys(recorded.rules)) {
      await click('#artList [data-art="'+key+'"]');
      await guideReady();
      assert.equal(await page.locator('#artList [aria-pressed=true]').getAttribute('data-art'),key);
      assert.ok(await page.locator('#artPreviews img').evaluateAll(imgs=>
        imgs.every(i=>i.src===document.querySelector('#artSource img').src)),key);
      await noOverflow();
      const rows=await page.locator('#artPreviews figure').count();
      assert.equal(rows,3,key);
      await page.selectOption('#artSet','all');
      await page.waitForFunction(n=>document.querySelectorAll('#artAuditList > div').length===n,recorded.windows);
      const shown=await page.locator('#artAuditList [data-state=ok]').count();
      assert.equal(shown,recorded.rules[key].matrix.filter(Boolean).length,key);
      if (key==='art.campaign') {
        await click('#artCrop');
        await click('#drawSubject');
        await page.locator('#subjectFields input').nth(0).fill('0');
        await page.locator('#subjectFields input').nth(1).fill('0');
        await page.locator('#subjectFields input').nth(2).fill('100');
        await page.locator('#subjectFields input').nth(3).fill('100');
        assert.ok(await page.locator('#artAuditList [data-state=risk]').count()>0);
        await click('#artSolve');
        assert.equal(await page.locator('#artAuditList [data-state=risk]').count(),0);
      }
    }
    await click('#artList [data-art="art.map"]');
    assert.ok(await page.locator('#artTest').isHidden());
    await page.keyboard.press('Escape');
    await page.locator('#mediaGuide').waitFor({state:'hidden'});
    await page.waitForFunction(()=>!new URL(location.href).searchParams.has('art'));
    await page.check('#inspect');
    const banner=page.locator('.discover-page .banner-carousel');
    await banner.click();
    await page.locator('#materialForSelection').waitFor();
    assert.equal(await page.locator('#materialForSelection').getAttribute('data-art'),'art.discover');
    await click('#materialForSelection');await guideReady();
    for (const width of [390,320]) {
      await page.setViewportSize({width,height:840});
      await page.waitForFunction(w=>innerWidth===w && document.querySelector('#subjectEditor').hidden,width);
      await noOverflow();
      await click('#drawSubject');
      await page.locator('#subjectEditor').waitFor({state:'visible'});
      await noOverflow();
      await photo('guide-'+width);
      await click('#drawSubject');
      await page.locator('#subjectEditor').waitFor({state:'hidden'});
    }
    await click('#artClose');
    await page.setViewportSize({width:1512,height:982});
    await page.uncheck('#inspect');
    await page.check('#reduceTransparency');
    assert.equal(new URL(page.url()).searchParams.get('transparency'),'reduce');
    await page.reload();await page.waitForFunction(()=>window.HimaBench?.snapshot().record);
    const opaque=async()=> {
      const results=await page.evaluate(()=>['.bottom-nav','.top-backdrop','.search-field'].map(s=>{
        const n=[...document.querySelectorAll('#screen '+s)].find(el=>el.offsetWidth);
        if(!n)return null;
        const c=getComputedStyle(n);
        return {fill:c.backgroundColor,filter:c.backdropFilter||c.webkitBackdropFilter};
      }));
      for(const r of results.filter(Boolean)) {assert.equal(r.filter,'none');assert.ok(!r.fill.includes('rgba'),JSON.stringify(r));}
    };
    await opaque();
    await click('#platforms [data-os=ios]');await opaque();
    await page.uncheck('#reduceTransparency');
    const back=await page.locator('.bottom-nav').evaluate(el=>getComputedStyle(el).backdropFilter||getComputedStyle(el).webkitBackdropFilter);
    assert.match(back,/blur/);
    await click('#platforms [data-os=android]');
    assert.ok(await page.locator('#solidRow').isHidden());
    await click('#platforms [data-os=harmony]');
    const d=JSON.parse(await save('exportSpec','design.json'));
    assert.equal(d.artwork.catalog.length,count);
    const renderCases=require('./review-windows.cjs');
    const presets=renderCases.filter(c=>!c.rotated && !c.fold && !c.split && !c.edge && !c.contentEdge && !c.big);
    assert.equal(Object.keys(d.artwork.windows.viewports).length,presets.length);
    assert.equal(recorded.windows,renderCases.length);
    for(const c of presets) {
      const k=c.model+(c.pose?':'+c.pose:'');
      const ref=d.artwork.windows.viewports[k];
      assert.deepEqual([ref.width,ref.height],[c.width,c.height],k);
      assert(Object.values(recorded.groups).some(group=>group.includes(k)),k);
    }
    assert.deepEqual(recorded.groups.harmony,['xt:2','xt:1','xt']);
    assert.deepEqual(recorded.groups.trifold,['tri:1','tri']);
    assert.ok(d.rules.some(r=>r.artwork.includes('art.discover')));
    assert.ok((await save('exportMd','design.md')).includes('art.showroom'));
    console.log(engine,count,'rules, measured layouts, crop, annotation, upload isolation, exports and material fallback PASS');
    await load('page=service&sample=models&model=x5&stateId=new-m7');
    await click('#mediaOpen');await guideReady();
    assert.equal(await page.locator('#artTitle').textContent(),'选车与年款缩略图');
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(()=>HimaBench.snapshot().record.pageId),'models');
    assert.deepEqual(errors,[]);
  }catch(e){
    console.error('While checking',page.url(),errors.slice(0,2));
    await page.screenshot({path:out+'/'+engine+'-guide-fail.png'}).catch(()=>{});
    throw e;
  } finally{await browser.close();}
})();
