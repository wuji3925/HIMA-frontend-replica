// Independently check the real frame and painted photo, not just object-fit.
// Hiding a third of a perfectly scaled img with overflow:hidden is a failure.
const assert=require('node:assert/strict');
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const engine=process.env.ENGINE||'chromium';
const root=process.env.ROOT||'http://127.0.0.1:4174/';
const cases=require('./review-windows.cjs');
const assets={max:'m8-max.webp',m6:'m6.webp',ultra:'m8-ultra-offline.webp'};
(async()=>{
  const browser=await pw[engine].launch(process.env.TEST_PROXY?{proxy:{server:process.env.TEST_PROXY}}:{});
  try{
    const p=await browser.newPage({viewport:{width:1710,height:1110},locale:'zh-CN',reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    let count=0;
    for(const [vehicle,asset] of Object.entries(assets)) for(const theme of ['light','dark']){
      await p.goto(root+'os7.html?os=harmony&model=xt&pose=1&page=car&motion=reduce&vehicle='+vehicle+'&theme='+theme);
      await p.waitForFunction(()=>window.HimaBench?.snapshot().record?.pageId==='car');
      const issues=await p.evaluate(async({cases,vehicle,asset,theme})=>{
        await document.fonts.ready;
        const issues=[], $=k=>document.getElementById(k);
        for(const c of cases){
          Object.assign(BenchHost.cfg,{os:c.os,model:c.model,pose:c.pose,basis:'engineering'});
          for(const k of ['width','height','fold','split'])$(k).value=c[k]??(k==='fold'?'none':1);
          $('bigText').checked=!!c.big;
          BenchHost.refresh();
          await new Promise(requestAnimationFrame);
          const img=document.querySelector('#screen .car-ready[data-scenery=horizon] .car-model > img');
          if(!img || !img.src.endsWith('/'+asset) || img.closest('.car-page').dataset.vehicle!==vehicle ||
            document.body.dataset.theme!==theme)throw new Error('Unexpected sample '+[asset,theme,img?.src]);
          await img.decode();
          const slot=img.parentElement, frame=$('frame'), layout=BenchHost.layout();
          const scale=frame.getBoundingClientRect().width/frame.offsetWidth;
          const box=slot.getBoundingClientRect(),pic=img.getBoundingClientRect();
          const {how,id}=HimaComponents.create(layout).find(slot);
          const m=HimaArt.measureImage(img);
          const desc=node=>{
            const style=getComputedStyle(node);
            return [style.width,style.height].map(s=>Math.round(parseFloat(s)*10)/10).join(' × ')+' '+layout.unit;
          };
          const over=[box.top-pic.top,pic.bottom-box.bottom,box.left-pic.left,pic.right-box.right];
          const delta=Math.max(...over,Math.abs(over[0]-over[1]),Math.abs(over[2]-over[3]))/scale;
          if(pic.width<=0 || !(delta<=1) || m.croppedPercent || m.stretched || m.viewport.exposed<99.5 ||
             id!=='car.hero' || !how.includes(desc(img)) || !how.includes(desc(slot)) || !m.sampleMask?.note.includes('车景'))
            issues.push({c,over,how,slot:desc(slot),img:desc(img),delta,exposed:m.viewport.exposed,mask:m.sampleMask?.note});
        }
        return issues;
      },{cases,vehicle,asset,theme});
      assert.equal(issues.length,0,[theme,vehicle,issues.length,JSON.stringify(issues.slice(0,2))].join(' '));
      count+=cases.length;
    }
    assert.deepEqual(errors,[]);
    console.log(engine,count,'light/dark vehicle photos fit their frame, visible and measured in the guide');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
