// Capture the real workbench, including safe areas, rails, overlaid sheets and sticky actions.
// Local review output only. Run the same command against a previous local build for comparison.
const fs=require('node:fs'),path=require('node:path');
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const {devices}=require('../layout-rules');
const root=process.env.ROOT||'http://127.0.0.1:4174/';
const engine=process.env.ENGINE||'chromium';
const car=process.env.CAR_SAMPLE;
if(car && !['m6','ultra'].includes(car))throw Error('Unknown vehicle sample');
const dest=path.join(process.env.OUT||'output/playwright/postures',car?'vehicles/'+car:'',process.env.RUN||engine);
const match=(key,rx)=>!rx||new RegExp(rx).test(key);
const profiles=Object.entries(devices).flatMap(([os,list])=>Object.entries(list)
  .filter(([m])=>!['base','kit'].includes(m)).flatMap(([model,[name,...poses]])=>
  poses.map(([label,width,height],pose)=>({os,model,name,label,width,height,pose,id:model+pose}))));
if(process.env.ROTATE) for(const c of profiles) {
  [c.width,c.height]=[c.height,c.width];
  c.rotated=true;
}
const order=['xt2','xt1','xt0','tri1','tri0','xmax2','xmax1','xmax0','purax1','purax0',
  'x51','x50','fold71','fold70','duo1','duo0'];
const rank=id=>order.includes(id)?order.indexOf(id):50;
profiles.sort((a,b)=>rank(a.id)-rank(b.id));
const targets=profiles.filter(c=>match(c.id,process.env.PROFILES));
function route(r){
  return new URLSearchParams({page:r.domain,...(r.pageId===r.domain ? {channel:r.stateId}:
    {sample:r.stateId==='comments'?'comments':r.pageId,stateId:r.stateId})}).toString();
}
async function apply({c,key}) {
  const $=s=>document.querySelector(s);
  Object.assign(BenchHost.cfg,{os:c.os,model:c.model,pose:c.pose,basis:'engineering'});
  BenchHost.selectProfile(true, c.rotated?c:undefined);
  const ready=()=>new Promise(r=>requestAnimationFrame(r));
  await ready();
  const box=$('#windowBox'), scene=$('#screen');
  const imgs=[...box.querySelectorAll('img')].filter(i=>i.offsetWidth&&i.getAttribute('src'));
  await Promise.all(imgs.filter(i=>!i.complete||!i.naturalWidth).map(i=>{i.loading='eager';return i.decode().catch(()=>{});}));
  await ready();
  const {record:r}=HimaBench.snapshot(), L=BenchHost.layout(), frame=box.getBoundingClientRect();
  if (r.pageId+'-'+r.stateId!==key || L.w!==c.width || L.h!==c.height) throw Error('mismatch '+key+' '+c.id+' '+r.pageId+'-'+r.stateId+' '+L.w+'×'+L.h);
  const scale=frame.width/L.w;
  const topEl=scene.querySelector('.journey:not([hidden])')||scene.querySelector('.replica-route:not([hidden])')||scene.querySelector('.main-page:not([hidden])');
  const warnings=[],rows=[];
  const round=n=>Math.round(n*10)/10;
  if (topEl) for (const el of topEl.querySelectorAll('img,button,.j-row,.j-card,.o-card,.j-foot,.o-footer,.j-body,.o-reader,.j-grid,.j-pair,.control-rail,.j-heading,.rx-gallery,.j-hero,.j-flow,.j-tabs,.hero,.banner-carousel,.replica-card')) {
    if (!el.offsetWidth || el.closest('[hidden],.tab-panel[inert]')) continue;
    const rect=el.getBoundingClientRect();
    if (rect.bottom<frame.top||rect.top>frame.bottom||rect.left>frame.right||rect.right<frame.left) continue;
    const x=round((rect.x-frame.x)/scale),y=round((rect.y-frame.y)/scale);
    const w=round(rect.width/scale),h=round(rect.height/scale);
    if (w<1||h<1) continue;
    const name=el.classList[0]||el.dataset.go||el.tagName.toLowerCase();
    if (el.tagName==='IMG' && (w>=70||h>=70)) {
      // Adjacent carousel slides can geometrically intersect the app
      // window while the parent clips every pixel. Check every ancestor
      // before assigning a marker, including in the old baseline.
      let left=Math.max(frame.left,rect.left),right=Math.min(frame.right,rect.right);
      let top=Math.max(frame.top,rect.top),bottom=Math.min(frame.bottom,rect.bottom);
      for(let parent=el.parentElement;parent && parent!==box;parent=parent.parentElement) {
        const css=getComputedStyle(parent);
        if(css.overflowX==='visible' && css.overflowY==='visible') continue;
        const p=parent.getBoundingClientRect();
        if(css.overflowX!=='visible'){left=Math.max(left,p.left);right=Math.min(right,p.right);}
        if(css.overflowY!=='visible'){top=Math.max(top,p.top);bottom=Math.min(bottom,p.bottom);}
      }
      if((right-left)/scale<50 || (bottom-top)/scale<38)continue;
      const iw=el.naturalWidth,ih=el.naturalHeight,fit=getComputedStyle(el).objectFit;
      const mismatch=1-Math.min((w*ih)/(h*iw),(h*iw)/(w*ih));
      if (!iw || (mismatch>.13 && fit!=='contain')) warnings.push(['image',el.src.split('/').at(-1),fit,w,h,Math.round(mismatch*100)]);
      const image=[name,x,y,w,h,el.src.split('/').at(-1),fit,iw,ih];
      const m=window.HimaArt?.measureImage?.(el);
      // Older baselines don't have separate content and border boxes.
      // Keep the measured outline either way. Never infer an old CTA overlap.
      if(m?.borderBox && m.viewport) {
        const v=m.viewport, detail=[...m.slot,m.croppedPercent,v.inScrollport,v.underAction,v.exposed];
        if(v.occlusion)detail.push(v.underNavigation,...v.occlusion);
        image.push(detail);
        if(m.sampleMask || m.sourceLimit)image.push([m.sourceLimit,m.sampleMask?.note].filter(Boolean).join(' · '));
      }
      rows.push(image);
    } else if (el.tagName!=='BUTTON') rows.push([name,x,y,w,h]);
    if (el.matches('.brand-cards button')) {
      const group=el.parentElement.getBoundingClientRect();
      if (rect.bottom>group.bottom+1) warnings.push(['brand grid',name,Math.round(rect.bottom-group.bottom)]);
    }
    if (el.tagName==='BUTTON' && el.scrollWidth>el.clientWidth+3) warnings.push(['width',name,el.scrollWidth-el.clientWidth]);
    if (el.tagName==='BUTTON' && el.scrollHeight>el.clientHeight+4) warnings.push(['height',name,el.scrollHeight-el.clientHeight]);
  }
  return {clip:{x:frame.x,y:frame.y,width:frame.width,height:frame.height},content:L.content,rows,warnings,
    appearance:document.body.dataset.theme,
    feed:L.feed, spread:L.spread, pageColumns:L.columns,
    // Match the primary tab's live explanation as well as detail pages.
    // Use each window's actual text instead of guessing a layout by width.
    component:HimaBench.snapshot().component?.result || $('#rule')?.textContent?.trim(),
    nav:L.navigation,
    inset:[L.top,L.right,L.bottom,L.left],
    invalid:imgs.filter(i=>!i.naturalWidth).map(i=>i.src.split('/').at(-1))};
}
(async()=>{
 fs.mkdirSync(dest,{recursive:true});
 const launch=()=>pw[engine].launch(process.env.TEST_PROXY?{proxy:{server:process.env.TEST_PROXY}}:{});
 const browser=await launch();
 const errors=[];
 try{
  const viewport={width:2020,height:1320},opts={viewport,reducedMotion:'reduce',locale:'zh-CN'};
  const index=await browser.newPage(opts);
  await index.goto(root+'os7.html'+(car?'?page=car&vehicle='+car+'&motion=reduce':''));
  let defaultCar;
  const ledger=(await index.evaluate(()=>HimaBench.ledger)).map((r,n)=>({
    n,key:r.pageId+'-'+r.stateId,domain:r.business,entry:r.entry,title:r.title,state:r.stateLabel,
    evidence:r.evidenceId,route:route(r)}));
  if(car){
    // The same ledger page, a different real vehicle and evidence ID. Keep
    // its raw image with the sample; never reuse the default M8 screenshot.
    const record=await index.evaluate(()=>({selected:OwnerRoutes.carId(garage[0]),...HimaBench.snapshot().record}));
    if(record.selected!==car || record.pageId!=='car')throw Error('Unexpected vehicle '+record.selected);
    const row=ledger.find(r=>r.key==='car-0');
    Object.assign(row,{route:row.route+'&vehicle='+car,evidence:record.evidenceId,role:record.role});
    if(process.env.RUN==='after'){
      await index.click('#rawView');
      await index.evaluate(async()=>{
        state.carReady=true;pages.get('car').classList.add('car-ready');
        await document.fonts.ready;
        await Promise.all([...document.querySelectorAll('#screen img')].filter(i=>i.offsetWidth).map(i=>i.decode()));
      });
      await index.locator('#screen').screenshot({path:path.join(dest,'car-0-raw.png')});
      await index.goto(root+'os7.html?page=car&motion=reduce');
      defaultCar=await index.evaluate(()=>{
        const {record:r}=HimaBench.snapshot();
        return {vehicle:OwnerRoutes.carId(garage[0]),evidence:r.evidenceId,role:r.role};
      });
      if(defaultCar.vehicle!=='max')throw Error('Default car has changed');
    }
  }
  await index.close();
  const variant={profiles,ledger,engine,defaultCar,theme:process.env.THEME||'light',build:process.env.BUILD||''};
  fs.writeFileSync(path.join(dest,'cases.json'),JSON.stringify(variant,null,2));
  const queue=ledger.filter(r=>car?r.key==='car-0':match(r.key,process.env.ONLY));
  if(!queue.length||!targets.length)throw Error('empty selection');
  const priority=[0,1,2,3,4,8,9,10,238,98,28,61,126,127,64,43,166,229,251,56,44,250,235,112,19,39];
  const score=r=>priority.includes(r.n)?priority.indexOf(r.n):100+r.n;
  queue.sort((a,b)=>score(a)-score(b));
  let done=0;
  await Promise.all(Array.from({length:+process.env.WORKERS||3},async()=>{
    let worker=browser,processed=0;
    try { while(queue.length){
      const {key,route:q}=queue.shift(),dir=path.join(dest,key);
      if(engine==='webkit' && processed++%16===0){
        if(worker!==browser)await worker.close();
        worker=await launch();
      }
      fs.mkdirSync(dir,{recursive:true});
      const p=await worker.newPage(opts);
      p.on('pageerror',e=>errors.push([key,e.message]));
      p.on('response',r=>{if(r.status()>=400) errors.push([key,r.status(),r.url()]);});
      const data={};
      try{
        await p.goto(root+'os7.html?motion=reduce&theme='+(process.env.THEME||'light')+'&'+q);
        await p.evaluate(()=>{state.carReady=true;pages.get('car')?.classList.add('car-ready');return document.fonts.ready;});
        if(car && await p.evaluate(()=>OwnerRoutes.carId(garage[0]))!==car)throw Error('Vehicle changed');
        const checks=path.join(dir,'checks.json');
        const previous=fs.existsSync(checks)?JSON.parse(fs.readFileSync(checks,'utf8')):{};
        for(const c of targets) {
          const file=path.join(dir,c.id+'.jpg');
          if(process.env.RESUME&&fs.existsSync(file)&&previous[c.id]) continue;
          const {clip,...item}=await p.evaluate(apply,{c,key});
          if(item.invalid.length)errors.push([key,c.id,item.invalid]);
          await p.screenshot({path:file,quality:90,clip,caret:'hide'});
          data[c.id]=item;
        }
        fs.writeFileSync(checks,JSON.stringify({...previous,...data}));
      } catch(e) {errors.push([key,String(e).slice(0,160)]);console.error(errors.at(-1));}
      finally {await p.close();}
      if(++done%10===0||done<=5)console.log(done,key,'remaining',queue.length,'errors',errors.length,errors.slice(-1));
    }} finally { if(worker!==browser)await worker.close(); }
  }));
  console.log(engine,ledger.length,'ledger,',done,'captured ×',targets.length,'presets. Errors',errors.length);
  fs.writeFileSync(path.join(dest,'errors.json'),JSON.stringify(errors,null,2));
  if(errors.length)process.exitCode=1;
 } finally {await browser.close();}
})();
