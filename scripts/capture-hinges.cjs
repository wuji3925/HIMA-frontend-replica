// Drag the same visible control a user operates. All frames are captured from the
// workbench, with no animation clock override, native input or fake device angle.
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const {devices,hinges}=require('../layout-rules');
const fs=require('node:fs'),assert=require('node:assert/strict');
const engine=process.env.ENGINE||'chromium', root=process.env.ROOT||'http://127.0.0.1:4174/';
const car=process.env.CAR_SAMPLE;
if(car)assert(['m6','ultra'].includes(car));
const out=(process.env.OUT||'output/playwright/postures')+(car?'/vehicles/'+car:'')+'/'+(process.env.RUN||'review')+'/motion/'+engine;
const scenes=[
  ['car','page=car&vehicle='+(car||'max')],['service','page=service'],['discover','page=discover&channel=0'],['shop','page=select'],
  ['account','page=mine'],['map','page=service&sample=stationMap&stateId=pin0-list'],
  ['drive','page=service&sample=drive&stateId=trial-m6&trial=6&shopIndex=4&fromStore=1'],
  ['controls','page=car&sample=controls&stateId=m6&vehicle=m6'],['bill','page=service&sample=bill&stateId=default'],
  ['article','page=discover&sample=storage&stateId=discussion'],
  ['models','page=service&sample=models&stateId=new-m7&sheet=full'],
  ['showroom','page=service&sample=showroom&stateId=v8'],
  ['v8','page=discover&channel=3'],['plaza','page=discover&channel=2'],
  ['detail','page=service&sample=m8Detail'],['alerts','page=service&sample=chargeAlerts'],
];
const include=(s,re)=>!re||new RegExp(re).test(s);
const full=!!process.env.LEDGER;
const variants=['xt','tri','x5','xmax','xmaxP','purax','fold7','duo'];
const samples=require('./fold-samples.json');
const file=out+'/frames.json';
const prev=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):[];
const index=new Map(prev.map(f=>[f.title,f]));
const saveIndex=()=>{
  fs.writeFileSync(file+'.part',JSON.stringify([...index.values()]));
  fs.renameSync(file+'.part',file);
};
// Optional exhaustive sweep. Keep the 16 named task scenarios with explicit
// UI choices, then open every other state from the same ledger as the stills.
const stateOf=query=>{
  const q=new URLSearchParams(query);
  return [q.get('sample')||q.get('page'),q.get('stateId')||(q.has('sample')?'default':q.get('channel')||'0')].join('-');
};
if (full) {
  fs.mkdirSync(out,{recursive:true});
  const data=JSON.parse(fs.readFileSync(out+'/../../cases.json'));
  const covered=new Set(scenes.map(([,query])=>stateOf(query)));
  for (const {key,route} of data.ledger) if(!covered.has(key)){
    assert.match(key,/^[a-zA-Z0-9_-]+$/);
    scenes.push(['page-'+key,route,key]);
  }
  assert.equal(scenes.length,data.ledger.length);
}
(async()=>{
 const b=await pw[engine].launch(process.env.TEST_PROXY?{proxy:{server:process.env.TEST_PROXY}}:{});
 const errors=[];
 const open=async()=>{
   const p=await b.newPage({viewport:{width:1536,height:1000},reducedMotion:'no-preference',locale:'zh-CN'});
   p.on('pageerror',e=>errors.push(e.message));
   p.on('response',r=>{if(r.status()>=400)errors.push([r.url(),r.status()])});
   return p;
 };
 let p=await open(), count=0;
 fs.mkdirSync(out,{recursive:true});
 const ledger=[];
 try {
  for(const variant of variants.filter(s=>include(s,process.env.PROFILES))){
    const vertical=variant==='xmaxP', model=vertical?'xmax':variant;
    const {forward,reverse}=samples[variant]||samples.pair;
    const os=Object.keys(devices).find(k=>devices[k][model]);
    const stops=vertical ? [hinges[model].poses[0],hinges[model].portrait] : hinges[model].poses;
    for(const [name,query,key] of scenes.filter(([n])=>car?n==='car':include(n,process.env.ONLY||(full||model==='xt'?'':'service|map')))){
      if(process.env.RESUME && index.get(variant+'-'+name+'-returned')?.route===query &&
        forward.every(t=>index.has(variant+'-'+name+'-'+t)) &&
        reverse.every(t=>index.has(variant+'-'+name+'-back'+t)))continue;
      if(++count%16===0) {
        await p.close();
        p=await open();
      }
      await p.goto(root+'os7.html?os='+os+'&model='+model+'&pose='+(vertical?stops[1]:stops[0])+'&motion=full&'+query);
      await p.waitForFunction(()=>window.HimaFold && HimaBench.snapshot()?.record?.stateId!=null);
      if(vertical) {
        await p.click('#poses [data-pose="'+stops[0]+'"]');
        await p.waitForFunction(pose=>BenchHost.cfg.pose===pose && !document.getElementById('foldGhost'),stops[0]);
      }
      await p.evaluate(()=>document.fonts.ready);
      await p.waitForTimeout(320);
      const clip=await p.locator('#space').boundingBox(),bar=await p.locator('#foldSlider').boundingBox();
      const state=()=>p.evaluate(()=>{const r=HimaBench.snapshot().record;return [r.pageId,r.stateId];});
      const slide=()=>p.evaluate(()=>+document.querySelector('#screen .banner-carousel')?.dataset.slide||0);
      const baselineSlide=name==='discover'?await slide():null;
      const orig=await state();
      const checkVehicle=async()=>{
        if(name==='car')assert.equal(await p.evaluate(()=>OwnerRoutes.carId(garage[0])),car||'max');
      };
      await checkVehicle();
      assert.equal(orig.join('-'),key||stateOf(query),model+' '+name+' '+orig.join('-'));
      const move=t=>p.mouse.move(Math.round(bar.x+9+(bar.width-18)*t/100),bar.y+bar.height/2);
      const save=async t=>{
        const title=variant+'-'+name+'-'+t;
        if(baselineSlide!==null)assert.equal(await slide(),baselineSlide,title+' changed campaign');
        // Never label the temporary last-good surface as the new angle.
        if(!['closed','open','returned'].includes(t)) {
          await p.waitForFunction(()=>document.querySelector('#foldGhost:not([data-loading])') &&
            !document.getElementById('foldHold'),null,{timeout:7000});
        }
        const shot=await p.evaluate(()=>{
          const el=document.getElementById('foldGhost');
          return {value:document.getElementById('foldSlider').value,panels:el?.dataset.leaves,left:el?.dataset.left,right:el?.dataset.right,progress:el?.dataset.progress,pose:BenchHost.cfg.pose};
        });
        const position=Number(String(t).replace(/^back/,''));
        if(Number.isFinite(position))assert.equal(+shot.value,position*(stops.length-1),title+' pointer position');
        if(variant==='tri'&&Number.isFinite(position)){
          const left=Number(shot.left),right=Number(shot.right);
          assert(left>=0&&left<=1000&&right>=0&&right<=1000&&(!left||right===1000),title+' wing order');
          assert((position===0)===(right===0)&&(position===100)===(left===1000),title+' travel');
        }
        await p.screenshot({path:out+'/'+title+'.jpg',clip,quality:key?(model==='xt'?89:84):92});
        ledger.push({title,...shot,model,variant,name,step:String(t),route:query,key:orig.join('-')});
      };
      await save('closed');await move(0);await p.mouse.down();
      for(const t of forward) {
        await move(t);await p.waitForTimeout(35);
        await save(t);
      }
      await p.mouse.up();
      await p.waitForFunction(pose=>BenchHost.cfg.pose===pose && !document.getElementById('foldGhost'),stops.at(-1));
      await save('open');assert.deepEqual(await state(), orig);
      await move(100);await p.mouse.down();
      for (const t of reverse){await move(t);await p.waitForTimeout(40);await save('back'+t);}
      await move(0);await p.mouse.up();
      await p.waitForFunction(pose=>BenchHost.cfg.pose===pose && !document.getElementById('foldGhost'),stops[0]);
      await save('returned');assert.deepEqual(await state(),orig);
      assert.deepEqual(errors,[]);
      // Replace the whole scene so newly inserted steps do not end up
      // after 'returned' when only one device path has been re-recorded.
      const known=new Set(ledger.map(f=>f.title));
      for(const [title,frame] of index){
        if((frame.variant||frame.model)===variant&&frame.name===name){
          index.delete(title);
          if(!known.has(title))throw Error('Obsolete frame to review: '+title);
        }
      }
      for(const frame of ledger.splice(0))index.set(frame.title,frame);
      await checkVehicle();
      if(count%10===0)saveIndex();
      console.log(engine,variant,name,index.size,'frames',errors.length,'errors');
    }
  }
  assert.deepEqual(errors,[]);
 }finally{
   saveIndex();
   await b.close();
 }
})();
