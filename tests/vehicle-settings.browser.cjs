// The M6 has two more entries than the M8 and hides a row in the middle.
// Test the actual grid, including selection, hit area and text wrapping.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const {devices}=require('../layout-rules');
const engine=process.env.ENGINE||'chromium', root=process.env.ROOT||'http://127.0.0.1:4174/';
const out=(process.env.OUT||'output/playwright/vehicles')+'/'+engine+'-settings';
const cases=Object.entries(devices).flatMap(([os,models])=>Object.entries(models)
  .filter(([name])=>!['base','kit'].includes(name))
  .flatMap(([model,[,...poses]])=>poses.map((_,pose)=>({os,model,pose}))));
(async()=>{
 const browser=await pw[engine].launch(process.env.TEST_PROXY?{proxy:{server:process.env.TEST_PROXY}}:{});
 try {
  const p=await browser.newPage({viewport:{width:1680,height:1030},reducedMotion:'reduce'});
  const errors=[],failures=[];
  p.on('pageerror',e=>errors.push(e.message));
  fs.mkdirSync(out,{recursive:true});
  for (const vehicle of ['max','ultra','m6']) {
   await p.goto(root+'os7.html?motion=reduce&page=car&vehicle='+vehicle);
   await p.waitForFunction(()=>window.HimaBench?.snapshot().record?.pageId==='car');
   for(const large of [false,true])for(const c of cases) {
    const name=vehicle+'-'+c.model+c.pose+(large?'-large':'');
    const data=await p.evaluate(async ({c,large,vehicle})=>{
     Object.assign(BenchHost.cfg,{...c,basis:'engineering'});
     const step=()=>new Promise(r=>requestAnimationFrame(r));
     document.querySelector('#bigText').checked=large;
     BenchHost.selectProfile(true);
     const screen=document.querySelector('#screen'), list=screen.querySelector('.car-content .settings-list');
     const scroll=list.closest('.plain-scroll');
     scroll.scrollTop=0;
     await step();await step();
     const L=BenchHost.layout(),issues=[];
     const rows=[...list.querySelectorAll('button:not([hidden])')];
     const box=el=>el.getBoundingClientRect();
     if(list.closest('.car-page').dataset.vehicle!==vehicle)issues.push('vehicle changed');
     if((document.querySelector('#frame').dataset.large==='true')!==large)issues.push('wrong text size');
     const cols=getComputedStyle(list).gridTemplateColumns;
     if((cols==='none'?1:cols.split(' ').length)!==L.carSettingsColumns)issues.push(cols);
     if(rows.length!==(vehicle==='m6'?10:8))issues.push('vehicle rows '+rows.length);
     const visible=el=>{
       const b=box(el);
       return [.15,.5,.85].every(y=>el.contains(document.elementFromPoint(b.x+b.width*.5,b.y+b.height*y)));
     };
     for(const [i,el] of rows.entries()) {
       const span=el.querySelector('span'), title=span.firstChild.textContent;
       for(const target of [el,span]){
         if(target.scrollWidth>target.clientWidth+1 || target.scrollHeight>target.clientHeight+1)
           issues.push(title+' clipped');
       }
       if(el.offsetHeight<48 || box(el).left<box(list).left-.5 || box(el).right>box(list).right+.5)issues.push('size '+title);
       if(L.carSettingsColumns===2 && i%2===1 && (Math.abs(box(el).y-box(rows[i-1]).y)>.5 ||
         box(el).left<box(rows[i-1]).right-.5))issues.push('alignment '+title);
       if(L.pairContent && !visible(el))issues.push('first screen '+title);
     }
     if(L.pairContent && L.navigation==='bottom' && box(list).bottom>box(screen.querySelector('.bottom-nav')).top+.5)
       issues.push('under navigation');
     return {issues,pair:L.pairContent};
    },{c,large,vehicle});
    if((process.env.SHOTS==='1'&&data.pair)||data.issues.length)
      await p.locator('#screen').screenshot({path:out+'/'+name+'.jpg',quality:92});
    const last=p.locator('#screen .car-content .settings-item:visible').last();
    const clear=await last.evaluate(async el=>{
      // On compact screens the promotions follow the settings, so scrolling
      // to the very end would put the button above the top of the viewport.
      el.scrollIntoView({block:'center',behavior:'instant'});
      await new Promise(r=>requestAnimationFrame(r));
      const b=el.getBoundingClientRect();
      return [.1,.5,.9].every(f=>el.contains(document.elementFromPoint(b.x+b.width*.5,b.y+b.height*f)));
    });
    if(!clear)data.issues.push('tail inaccessible');
    if(data.issues.length)failures.push([name,data.issues]);
   }
  }
  console.log(engine,3*2*cases.length,'checked',failures.length,'issues',JSON.stringify(failures.slice(0,12)));
  assert.deepEqual(errors,[]);assert.deepEqual(failures,[]);
  await p.locator('#screen .car-content .settings-item:visible').last().click();
  await p.waitForFunction(()=>HimaBench.snapshot().record?.pageId==='version');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});
