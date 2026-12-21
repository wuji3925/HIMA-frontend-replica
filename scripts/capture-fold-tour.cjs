// Record the running workbench, including starts, release, scroll and reverse.
// The only visual added for the recording is the pointer indicator.
// Keep the real browser timing. The chapters describe the web preview only.
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const fs=require('node:fs');
const path=require('node:path');
const root=process.env.ROOT||'http://127.0.0.1:4174/';
const out=path.resolve(process.env.OUT||'output/playwright/fold26');
fs.mkdirSync(out,{recursive:true});
const assert=require('node:assert/strict');
(async()=>{
  const b=await pw.chromium.launch();
  const size={width:1536,height:1000};
  const ctx=await b.newContext({viewport:size,locale:'zh-CN',recordVideo:{dir:path.join(out,'raw-tour'),size},reducedMotion:'no-preference'});
  const p=await ctx.newPage();
  const start=Date.now(),chapters=[];
  const mark=title=>chapters.push({title,ms:chapters.length?Date.now()-start:0});
  // Touch indicator for the walk-through recording only.
  await p.addInitScript(()=>{
    const touch=document.createElement('span');
    touch.setAttribute('aria-hidden','true');
    touch.style.cssText='position:fixed;display:block;box-sizing:border-box;z-index:2147483000;pointer-events:none;width:16px;height:16px;border-radius:50%;border:2px solid white;box-shadow:0 0 0 5px #1263ff33,0 2px 8px #121f5b44;background:#145dffdd;transform:translate(-50%,-50%);transition:opacity 160ms,width 100ms,height 100ms';
    for(const kind of ['pointermove','pointerdown','pointerup'])document.addEventListener(kind,e=>{
      const target=document.querySelector('dialog[open]')||document.body;
      if (touch.parentElement!==target)target.append(touch);
      touch.style.left=e.clientX+'px';touch.style.top=e.clientY+'px';
      touch.style.opacity=e.clientY<8?0:1;
      touch.style.width=touch.style.height=e.buttons?'24px':'16px';
    },{capture:true});
  });
  const v=p.video(), err=[];
  const state=()=>p.evaluate(()=>window.HimaBench?.snapshot().record?.pageId);
  p.on('pageerror',e=>err.push(e.message));
  p.on('response',r=>{if(r.status()>=400)err.push(r.status()+' '+r.url());});
  p.setDefaultTimeout(20000);
  const pause=t=>p.waitForTimeout(t);
  const click=async (el,t=800)=>{await p.hover(el);await pause(170);await p.click(el,{delay:115});await pause(120);await p.mouse.move(20,5);await pause(t);};
  const progress=()=>p.locator('#foldSlider').evaluate(el=>el.valueAsNumber/Number(el.max));
  const drag=async (a,z,steps=24)=>{
    const r=await p.locator('#foldSlider').boundingBox();
    const pos=x=>p.mouse.move(r.x+9+(r.width-18)*x,r.y+r.height/2);
    await pos(a);await p.mouse.down();
    for (let i=1;i<=steps;i++){await pos(a+(z-a)*i/steps);await pause(i===12 ? 470:29);}
    await p.mouse.up();await p.mouse.move(20,5);
    await pause(840);
    assert.equal(await progress(),z,'unexpected hinge stop');
  };
  try {
    mark('服务 · Mate XT 单屏到双屏');
    await p.goto(root+'os7.html?os=harmony&model=xt&pose=2&page=service&vehicle=m6&motion=full');
    await p.waitForFunction(()=>window.HimaFold && window.HimaBench?.snapshot().record?.pageId==='service');
    await p.evaluate(()=>{
      window.folds=[];
      let log;
      function trace(t){
        const g=document.querySelector('#foldGhost'),c=g?.dataset.progress;
        if(c!=null){
          if(!log){log=[];window.folds.push(log)}
          log.push([Math.round(t),g.dataset.turn,c,document.getElementById('foldSlider').value]);
        }else log=null;
        requestAnimationFrame(trace);
      }
      requestAnimationFrame(trace);
    });
    await p.evaluate(()=>document.fonts.ready);
    await pause(1750);
    await drag(0,.5);
    mark('服务 · 锁定门店横幅后展开第三屏');
    await p.locator('#inspect').check();
    await p.hover('#screen .main-page:not([hidden]) .store img');
    await pause(940);
    await p.click('#screen .main-page:not([hidden]) .store img');await pause(675);
    await drag(.5,1,30);
    await pause(850);
    await p.locator('#inspect').uncheck();
    await p.mouse.move(20,5);
    await pause(420);
    mark('爱车 · 三屏折回双屏和单屏');
    await click('#jump [data-page=car]',1350);
    await drag(1,.5);
    await drag(.5,0);
    mark('爱车 · iOS 双屏预览');
    await click('#platforms [data-os=ios]',650);
    await p.selectOption('#device','duo');await pause(1000);
    await click('#foldToggle',1350);
    mark('爱车 · Android Fold7');
    await click('#platforms [data-os=android]',620);
    await p.selectOption('#device','fold7');await pause(1000);
    await click('#foldToggle',1450);
    mark('爱车 · TriFold 展开与收起');
    await p.selectOption('#device','tri');await pause(990);
    const tri=await progress();
    await drag(tri,1-tri,36);await drag(1-tri,tri,36);
    assert.equal(await state(),'car');
    mark('发现 · 选择母图和三个用途');
    await click('#jump [data-page=discover]',1060);
    const segments=await p.evaluate(()=>window.folds);
    for (const list of segments){
      const times=list.slice(1).map(([t],i)=>t-list[i][0]);
      const dt=list.at(-1)[0]-list[0][0];
      console.log('timing',list.length,'frames',dt+'ms','p50/p90/max',...[.5,.9,1].map(x=>times.sort((a,b)=>a-b)[Math.max(0,Math.ceil(times.length*x)-1)]), list[0][1],list.at(-1)[1]);
    }
    fs.writeFileSync(path.join(out,'tour-times.json'),JSON.stringify(segments));
    await click('#mediaOpen',460);
    await click('#artList [data-art="art.discover"]',1040);
    await p.selectOption('#artSet','bundle');await pause(900);
    await click('#artCrop',250);
    mark('配图 · 框选要保留的内容并检查裁切');
    await click('#drawSubject',500);
    const r=await p.locator('#artSource img').boundingBox();
    await p.mouse.move(r.x+r.width*.05,r.y+r.height*.1);
    await p.mouse.down();
    await p.mouse.move(r.x+r.width*.96,r.y+r.height*.98,{steps:33}); await p.mouse.up();await pause(850);
    await click('#artOptimize',1500);
    await p.locator('#artShare').scrollIntoViewIfNeeded();await pause(1250);
    await p.keyboard.press('Escape');await pause(610);
    mark('智选购车 · 展开后保留阅读位置');
    await p.goto(root+'os7.html?page=service&sample=showroom&stateId=v8&os=harmony&model=xt&pose=1&motion=full');
    await pause(1200);
    const right=p.locator('#screen .journey:not([hidden]) .j-flow').first();
    const view=await right.boundingBox();
    await p.mouse.move(view.x+view.width*.74,view.y+view.height*.47);
    for(let i=0;i<22;i++){await p.mouse.wheel(0,53);await pause(24)}
    await pause(1050);
    const bottom=await right.evaluate(el=>el.scrollTop+el.clientHeight>=el.scrollHeight-1);
    assert(bottom,'benefits not at the end');
    await drag(.5,1,28);
    await drag(1,.5);
    assert(await right.evaluate(el=>el.scrollTop+el.clientHeight>=el.scrollHeight-1),'lost scroll');
    mark('对照 · 拖动分隔线查看改前改后');
    await p.goto(root+'docs/fold/index.html#key=service-0&mode=diff&model=xt&pose=0&wipe=1&at=85');
    await pause(900);
    const r2=await p.locator('.compareBox').boundingBox();
    const pos=x=>p.mouse.move(r2.x+r2.width*x,r2.y+.5*r2.height);
    await pos(.85);await p.mouse.down();
    for (let i=85;i>=0;i-=2) {await pos(i/100);await pause(22)}
    await p.mouse.up();await p.mouse.move(20,5);await pause(900);
    mark('标注 · 查看栅格、避让与图框');
    await click('[data-mode=fold]',720);
    await click('#layoutMarks',850);await p.locator('#plans').scrollIntoViewIfNeeded();await pause(1650);
    await click('#layoutMarks',380);
    await p.locator('#marks').check();await pause(710);
    await p.locator('#readings summary').click();await pause(420);
    await p.locator('#readings tbody tr:first-child button').last().click();
    await p.locator('#readings').scrollIntoViewIfNeeded();await p.mouse.move(20,5);await pause(1900);
    mark('总览 · 按机型并排查看三折叠');
    await click('#overview',650);
    await click('#both',1170);
    await click('#fullIndex',570);
    await p.locator('#photos[data-ready]').waitFor();
    await p.locator('#inspectToggle').check();await pause(1000);
    mark('预约 · 从台账找到 M6');
    await p.locator('#search').click();
    await p.keyboard.type('booking-m6',{delay:82});
    await p.waitForFunction(()=>location.hash.startsWith('#booking-m6&'));
    await p.locator('#photos[data-ready]').waitFor();
    await pause(1320);
    await click('#photos [data-key=booking-m6][data-profile=xt1]',1020);
    await p.waitForFunction(()=>window.HimaBench?.snapshot()?.record?.stateId==='m6');
    assert(await p.locator('#inspect').isChecked());
    await p.locator('#inspect').uncheck();await p.mouse.move(20,5);await pause(800);
    mark('预约 · 展开和折回保留所选车型');
    await drag(.5,1,24);
    await drag(1,0,40);
    await pause(1200);
    assert.equal(await state(),'booking');
    assert.equal(await p.evaluate(()=>HimaBench.snapshot().record.stateId),'m6');
    const end=Date.now()-start;
    const chapterLines=[';FFMETADATA1','title=鸿蒙智行折叠屏验收台 · 网页操作录屏'];
    chapters.forEach(({title,ms},i)=>{
      const next=chapters[i+1]?.ms||end;
      chapterLines.push('[CHAPTER]','TIMEBASE=1/1000','START='+ms,'END='+next,'title='+title);
      console.log((ms/1000).toFixed(1)+'s',title);
    });
    assert.deepEqual(err,[]);
    fs.writeFileSync(path.join(out,'tour.ffmetadata'),chapterLines.join('\n')+'\n');
    fs.writeFileSync(path.join(out,'tour-chapters.json'),JSON.stringify({chapters,end},null,2));
    await ctx.close();
    await v.saveAs(path.join(out,'tour.webm'));
    await v.delete();
    console.log('PASS',chapters.length,'chapters',segments.length,'folds before the artwork guide');
  } finally {
    await b.close();
  }
})();
