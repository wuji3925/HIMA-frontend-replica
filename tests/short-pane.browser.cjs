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
    for(const [os,model,width,height] of [['harmony','xt',776,350],['android','fold7',840,360],['ios','iphone',852,393],['harmony','purax',326,326]]) {
      await enter(new URLSearchParams({os,model,width,height,page:'service',sample:'showroom',stateId:'m8',bigText:true}));
      await test('.o-ctas button',2);
      await test('.o-car button');
      await test('.o-sky [aria-pressed=true]',2);
      const feed=p.locator('.journey:not([hidden]) .j-flow');
      await feed.evaluate(e=>e.scrollTop=e.scrollHeight);
      await p.locator('.o-down .o-docked').waitFor();
      await test('.o-docked button',2);
      await feed.evaluate(e=>e.scrollTop=0);
      await p.locator('.o-down .o-docked').waitFor({state:'hidden'});
      await test('.o-ctas button',2);
      await p.locator('.o-car button').click();
      await p.waitForFunction(()=>HimaBench.snapshot().record?.pageId==='m8Detail');
      await test('.o-buy button',2);
      const measure=()=>p.evaluate(()=>{
        const route=document.querySelector('.journey:not([hidden])');
        const rect=q=>route.querySelector(q).getBoundingClientRect();
        const b=rect('.o-buy'),photo=rect('.o-product img'),scroll=rect('.j-flow');
        return {whole:photo.top>=scroll.top-1 && photo.bottom<=scroll.bottom+1,
          aside:photo.right<=b.left+1, title:HimaBench.snapshot().component.result};
      });
      const initial=await measure();
      assert(initial.whole && initial.aside && initial.title.includes('操作在右'),JSON.stringify(initial));
      await pic('poster-'+model);
      await p.locator('.journey:not([hidden]) .j-flow').evaluate(el=>el.scrollTop=el.scrollHeight);
      if (width>=680) assert((await measure()).whole,'car still visible next to benefits '+model);
      await test('.o-buy button',2);
      await p.locator('.o-buy [data-go=edition]').click();
      await p.waitForFunction(()=>HimaBench.snapshot().record?.pageId==='edition');
    }
    console.log(engine,'short showroom, M8 portrait and edition entry PASS');
    // Real poster edges, Back, status contrast and the phone field all have
    // to survive rotation before focusing anything or opening the keyboard.
    const landscape=[
      ['harmony','x5',801,345,'trial-m6'],['harmony','xt',776,350,'default'],
      ['android','fold7',840,360,'new-m7'],['ios','se',667,375,'r7'],
      ['ios','iphone',852,393,'r7'],['android','fold7',640,360,'trial-m6'],
      ['android','fold7',641,360,'r7'],
    ];
    for(const [os,model,width,height,stateId] of landscape){
      const q=new URLSearchParams({os,model,width,height,pose:0,stateId,page:'service',sample:'drive'});
      await enter(q);
      await test('.journey [data-route-back]');
      await test('.journey input[type=tel]');
      await test('.journey .j-foot button');
      const check=async()=>p.evaluate(()=>{
        const d=document.querySelector('.journey[data-journey=drive]');
        const el=s=>d.querySelector(s),rect=s=>el(s).getBoundingClientRect();
        const fields=el('.trial-title').parentElement;
        const img=el('.trial-art img'),photo=rect('.trial-art'),btn=rect('[data-route-back]');
        const box=img.getBoundingClientRect(),footer=rect('.j-foot');
        const bar=getComputedStyle(el('.status-bar')),time=getComputedStyle(el('.status-time'));
        return {edge:photo.left-btn.right,whole:rect('.j-card').bottom<footer.top-1,
          fits:fields.scrollHeight-fields.clientHeight,ratio:box.width/box.height/(img.naturalWidth/img.naturalHeight),
          bg:bar.backgroundColor,ink:time.color,role:HimaBench.snapshot().component.result};
      });
      const a=await check(),reason=JSON.stringify({model,width,height,a});
      assert(a.whole && a.fits<=1 && a.edge>=5 && Math.abs(a.ratio-1)<.008,reason);
      assert.match(a.role,/收紧行距/);
      if(model==='se'){
        assert(a.bg.startsWith('rgb(') && a.bg!==a.ink,reason);
        await pic('se-rotated-r7');
        await p.click('.journey [data-go=models]');
        await p.waitForFunction(()=>HimaBench.snapshot().record?.pageId==='models');
        const back=await check();
        assert.equal(back.bg,a.bg);
        assert.equal(back.ink,a.ink);
      }else await pic('trial-'+model+'-'+width);
    }
    console.log(engine,landscape.length,'landscape trial layouts, whole form and centred clock PASS');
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
