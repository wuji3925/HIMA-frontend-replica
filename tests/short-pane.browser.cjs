// Check the hit target, not only whether a control has visible CSS.
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const engine = process.env.ENGINE || 'chromium', root = process.env.ROOT || 'http://127.0.0.1:4174/';
const out=process.env.OUT || 'output/playwright/compact';
fs.mkdirSync(out,{recursive:true});
(async()=>{
  const b = await pw[engine].launch(process.env.TEST_PROXY ? {proxy:{server:process.env.TEST_PROXY}} : {});
  const p = await b.newPage({viewport:{width:1512,height:980},reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror', e=>errors.push(e.message));
  p.setDefaultTimeout(process.env.TEST_PROXY ? 30000 : 7000);
  const enter=async q=>{
    await p.goto(root+'os7.html?motion=reduce&'+q);
    await p.waitForFunction(()=>!!window.HimaBench?.snapshot()?.record);
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
  };
  const pic=async label=>p.screenshot({path:out+'/'+engine+'-compact-'+label+'.png',clip:await p.locator('#windowBox').boundingBox()});
  const test=async (selector,count=1)=>{
    const issues=await p.evaluate(({selector,count})=>{
      const els=[...document.querySelectorAll(selector)].filter(e=>e.offsetWidth).slice(0,count);
      const result=els.length===count?[]:['count '+els.length];
      const bounds=document.querySelector('#frame').getBoundingClientRect();
      for (const e of els) {
        const r=e.getBoundingClientRect();
        const mid=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
        if (r.top<bounds.top-1||r.bottom>bounds.bottom+1||r.left<bounds.left-1||r.right>bounds.right+1||
          !e.contains(mid) && !mid?.contains(e))
          result.push([e.className,r.toJSON(),mid?.outerHTML?.slice(0,100)]);
      }
      return result;
    },{selector,count});
    assert.deepEqual(issues,[],selector+' in '+p.url());
  };
  try {
    for(const [page,selector,n] of [['discover','.quick-action',2],['car','.car-page .range'],['service','.charging-actions button',3],['select','.products .product']]){
      await enter('os=harmony&model=purax&pose=1&page='+page);
      assert.ok(await p.evaluate(()=>BenchHost.layout().shortPane));
      await test(selector,n);
      if (page==='car') await test('.car-model');
      await pic(page);
    }
    await enter('os=harmony&model=purax&pose=1&page=service&sample=showroom');
    await test('.o-ctas button',2);
    await p.click('.o-brands [data-go="show:1"]');
    await p.click('.o-models [data-go="show:2"]');
    for(const pose of [0,1]){
      await p.locator('#foldToggle').click();
      await p.waitForFunction(v=>BenchHost.cfg.pose===v && HimaBench.snapshot()?.record?.stateId==='m8',pose);
    }
    await test('.o-ctas button',2);
    await pic('showroom');
    console.log(engine,'square cover, 5 pages, selection and button hit tests PASS');
    const trials=[
      ['android','fold7',720,799,'none'],['android','fold7',720,799,'table'],['android','fold7',720,799,'book'],
      ['android','fold7',720,390],['android','fold7',639,360],['android','fold7',640,360],['android','fold7',641,360],
      ['harmony','xt',1107,776],['harmony','x5',711,798],['harmony','purax',326,326],
      ['ios','duo',951,669],['ios','duo',669,951],['ios','iphone',844,390],
    ];
    for(const [os,model,width,height,fold='none'] of trials){
      const q=new URLSearchParams({os,model,width,height,fold,pose:model==='purax'?1:0,ime:true,bigText:true,
        page:'service',sample:'drive',stateId:'trial-m6'});
      await enter(q);
      const number=p.locator('.journey input[type=tel]');
      await number.evaluate(el=>el.focus({preventScroll:true}));
      await p.keyboard.type('13000000000');
      await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
      assert.ok(await p.locator('#keyboard').isVisible());
      const tel=await number.boundingBox(),cta=await p.locator('.j-foot').boundingBox(),kb=await p.locator('#keyboard').boundingBox();
      await pic(model+'-'+width+'-'+fold);
      assert.ok(tel.y + tel.height <= cta.y+1 && cta.y + cta.height <= kb.y+1,JSON.stringify({q:String(q),tel,cta,kb}));
      await test('.j-foot button');await test('.journey input[type=tel]');
      assert.ok(!p.url().includes('13000000000'));
    }
    console.log(engine,trials.length,'window/keyboard variants with large text PASS');
    assert.deepEqual(errors,[]);
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
