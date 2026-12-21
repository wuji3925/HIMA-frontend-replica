// Check composited pixels. An intact white rectangle can pass every object-fit check.
const assert=require('node:assert/strict');
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const root=process.env.ROOT||'http://127.0.0.1:4174/';
const engine=process.env.ENGINE||'chromium';
const windows=require('./review-windows.cjs');
const checks=[
  ['tires','default','tire',0],['tires','m6','tire',0],
  ['seat','default','seats',10],['seat','m6','seats6',8],
  ['battery','default','power',0],['battery','m6','power6',0],
  ['sentry','default','sentry',0],['version','default','m6card',0],
  ['vehicles','default','ultra',0],['booking','default','maxcard',0],
  ['serviceOrders','default','emptyBox',0],['prepare','default','ready',0],
  ...['edition1','edition2'].map(file=>['edition','default',file,0]),
  ...Array.from({length:6},(_,i)=>['series','default','type'+i,0]),
];
const targets=['xt2','xt1','xt0','tri0','fold70','xmax0','duo0'];
async function sample({png,w,h}){
  const source=new Image();source.src='data:image/png;base64,'+png;await source.decode();
  const canvas=document.createElement('canvas');
  canvas.width=source.width;canvas.height=source.height;
  const ctx=canvas.getContext('2d');
  ctx.drawImage(source,0,0);
  const s=Math.min(source.width/w,source.height/h);
  const point=(x,y)=>{
    const px=Math.round((source.width-s*w)/2+x*s*w);
    const py=Math.round((source.height-s*h)/2+y*s*h);
    const raw=ctx.getImageData(px-1,py-1,3,3).data;
    const channel=i=>Math.round(Array.from({length:9},(_,n)=>raw[n*4+i]).reduce((a,b)=>a+b,0)/9);
    return [0,1,2].map(channel);
  };
  return {edge:point(.025,.06),left:point(.068,.354),right:point(.934,.354),
    editionDoor:point(.52,.65),v8Hood:point(.25,.51),roof:point(.43,.123),cell:point(.411,.603),car:point(.63,.57),seat:point(.28,.32)};
}
(async()=>{
  const browser=await pw[engine].launch(process.env.TEST_PROXY?{proxy:{server:process.env.TEST_PROXY}}:{});
  try {
    const page=await browser.newPage({viewport:{width:1690,height:1140},locale:'zh-CN',reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    let captures=0, runs=0;
    for(const [id,state,file,buttons] of checks){
      if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(file))continue;
      const query='?os=harmony&model=xt&pose=1&page=service&motion=reduce&sample='+id+'&stateId='+state+'&theme=dark';
      await page.goto(root+'os7.html'+query);
      runs++;
      const selector='.journey:not([hidden]) img[src$="/'+file+'.webp"]';
      const img=page.locator(selector).first();
      await img.waitFor();
      await img.evaluate(async el=>{await el.decode();await document.fonts.ready});
      const issues=await page.evaluate(async({selector,windows,buttons})=>{
        const problems=[], $=k=>document.getElementById(k);
        for(const c of windows){
          Object.assign(BenchHost.cfg,{os:c.os,model:c.model,pose:c.pose,basis:'engineering'});
          for(const k of ['width','height','fold','split'])$(k).value=c[k]??(k==='fold'?'none':1);
          $('bigText').checked=!!c.big;
          BenchHost.refresh();
          await new Promise(requestAnimationFrame);
          const el=document.querySelector(selector),m=HimaArt.measureImage(el);
          const rect=el.getBoundingClientRect();
          const hot=[...el.parentElement.querySelectorAll('button[data-go=offline]')];
          const overlap=buttons&&hot.some((b,i)=>{
            const r=b.getBoundingClientRect();
            return r.top<rect.top-1||r.bottom>rect.bottom+1||r.left<rect.left-1||r.right>rect.right+1||
              hot.slice(i+1).some(other=>{
                const o=other.getBoundingClientRect();
                return Math.min(o.right,r.right)>Math.max(o.left,r.left)+1&&
                  Math.min(o.bottom,r.bottom)>Math.max(o.top,r.top)+1;
              });
          });
          if(el.src.endsWith('/type5.webp') && !m.sourceLimit?.includes('E1908'))problems.push([c.model,'G9 missing source warning']);
          if(!m.sampleMask || m.croppedPercent>0.1 || m.stretched || !rect.width || overlap || (buttons&&hot.length!==buttons))
            problems.push([c.model,c.pose,c.width,c.height,buttons,hot.length,!!overlap,m.croppedPercent,m.sampleMask?.note]);
        }
        return problems;
      },{selector,windows,buttons});
      if(issues.length)errors.push([file,issues.length,issues.slice(0,3)]);
      for(const target of targets){
        const c=windows.find(c=>c.model+c.pose===target&&!c.rotated);
        assert(c,target);
        const size=await page.evaluate(async({c,selector})=>{
          Object.assign(BenchHost.cfg,{os:c.os,model:c.model,pose:c.pose,basis:'engineering'});
          BenchHost.selectProfile(true);
          await new Promise(requestAnimationFrame);
          const el=document.querySelector(selector);
          return {w:el.naturalWidth,h:el.naturalHeight};
        },{c,selector});
        const png=await img.screenshot({animations:'disabled'});
        const r=await page.evaluate(sample,{png:png.toString('base64'),...size});
        captures++;
        const lo=a=>Math.min(...a);
        if(Math.max(...r.edge)>104 ||
          (file==='tire' && (lo(r.left)<118||lo(r.right)<118||lo(r.roof)<147)) ||
          (file==='power' && r.cell[1]<r.cell[0]+13) ||
          (file==='ultra'&&r.car[2]<r.car[0]+25) ||
          (file==='maxcard'&&r.car[0]<r.car[2]+14) ||
          (file==='edition1'&&lo(r.editionDoor)<116) ||
          (file==='type4'&&lo(r.v8Hood)<145) ||
          (file==='edition2'&&Math.max(...r.editionDoor)>96) ||
          (buttons&&lo(r.seat)<105))errors.push([file,target,r]);
      }
      await page.click('#rawView');
      if(file==='type5')assert.match(await img.evaluate(i=>HimaArt.measureImage(i)?.sourceLimit||''),/E1908/);
      assert.equal(await img.evaluate(i=>getComputedStyle(i).maskImage!=='none'||
        getComputedStyle(i).filter.includes('hima-dark-vehicle')||
        !!getComputedStyle(i).getPropertyValue('--sample-treatment')),false,file+' in original mode');
    }
    assert(runs>0);
    assert(!errors.length,JSON.stringify([errors.length,...errors.slice(0,12)]));
    console.log(engine,windows.length*runs,'dark vehicle frames,',captures,'pixel samples, original mode unaffected');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
