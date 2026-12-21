// The copy changes with the active car. E1404, E1492 and D19-E45 show the two layouts.
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const {devices} = require('../layout-rules');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const engine = process.env.ENGINE || 'chromium';
const root = process.env.ROOT || 'http://127.0.0.1:4174/';
const out = (process.env.OUT || 'output/playwright/reminders')+'/'+engine+'-reminder';
const targets = Object.entries(devices).flatMap(([os,list])=>Object.entries(list)
  .filter(([model])=>!['base','kit'].includes(model)).flatMap(([model,[, ...poses]])=>
    poses.map(([label,width,height],pose)=>({os,model,pose,width,height}))));
(async()=>{
 const browser=await pw[engine].launch(process.env.TEST_PROXY?{proxy:{server:process.env.TEST_PROXY}}:{});
 try {
  fs.mkdirSync(out,{recursive:true});
  const p=await browser.newPage({viewport:{width:1690,height:1040},reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  for(const vehicle of ['max','ultra','m6']){
   await p.goto(root+'os7.html?page=service&motion=reduce&vehicle='+vehicle);
   await p.waitForFunction(()=>window.HimaBench?.snapshot().record?.pageId==='service');
   for(const c of targets){
    const tag=vehicle+'-'+c.model+c.pose;
    const data=await p.evaluate(async c=>{
     Object.assign(BenchHost.cfg,{os:c.os,model:c.model,pose:c.pose,basis:'engineering'});
     BenchHost.selectProfile(true);
     const wait=()=>new Promise(resolve=>requestAnimationFrame(resolve));
     await wait();await wait();
     const root=document.querySelector('.service-content .maintenance');
     const button=root.querySelector('.book-service'),note=root.querySelector('.maintenance-note');
     const b=button.getBoundingClientRect(),a=note.getBoundingClientRect(),r=root.getBoundingClientRect();
     const issues=[];
     for(const el of root.querySelectorAll('button,small,strong,.maintenance-note:not([hidden]),.progress-track')){
       const z=el.getBoundingClientRect();
       if(z.left<r.left-.5||z.right>r.right+.5||z.bottom>r.bottom+.5||z.top<r.top-.5||el.scrollWidth>el.clientWidth+1)issues.push(el.textContent.trim()+' clipped');
       if(el!==button && Math.min(z.right,b.right)-Math.max(z.left,b.left)>.5 && Math.min(z.bottom,b.bottom)-Math.max(z.top,b.top)>.5) issues.push('covered '+el.textContent.trim());
     }
     if(!note.hidden && (a.left>=b.left || a.top<root.querySelector('.progress-track').getBoundingClientRect().bottom-.5))issues.push('reminder not below progress');
     if(getComputedStyle(button,'::before').content.includes('待检查'))issues.push('copy inside button');
     if(button.offsetHeight+1<(parseFloat(getComputedStyle(button).getPropertyValue('--hit'))||40))issues.push('short booking action');
     return {issues,note:!note.hidden&&a.width>0,vehicle:new URL(location.href).searchParams.get('vehicle')||'max'};
    },c);
    assert.equal(data.vehicle,vehicle,tag);
    assert.equal(data.note,vehicle==='m6',tag);
    assert.deepEqual(data.issues,[],tag);
    if(process.env.SHOTS==='1'){
     await p.locator('.maintenance').evaluate(x=>x.scrollIntoView({block:'center',behavior:'instant'}));
     await p.locator('.maintenance').screenshot({path:out+'/'+tag+'.jpg',quality:93});
    }
   }
  }
  await p.locator('.book-service').click();
  await p.waitForFunction(()=>HimaBench.snapshot().record?.pageId==='booking');
  assert.deepEqual(errors,[]);
  console.log(engine,'service maintenance',targets.length,'postures × 3 cars, booking entry PASS');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
