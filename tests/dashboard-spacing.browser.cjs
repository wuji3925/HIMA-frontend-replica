// Measure both edges in the actual two-column dashboard. A rotated inner
// screen used to leave 300+ logical units below the final cards even though
// all click and overflow checks succeeded.
const assert=require('node:assert/strict');
const pw=require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const engine=process.env.ENGINE||'chromium';
const root=process.env.ROOT||'http://127.0.0.1:4174/';
const cases=require('./review-windows.cjs').filter(c=>!c.edge && !c.contentEdge && !c.split && !c.fold && !c.big);
const {resolve}=require('../layout-rules');
const targets=cases.filter(c=>{
  const layout=resolve({...c,safe:true});
  return layout.pairContent && layout.serviceColumns===2 && layout.dashboardRoom>=596;
});
(async()=>{
  const browser=await pw[engine].launch(process.env.TEST_PROXY?{proxy:{server:process.env.TEST_PROXY}}:{});
  const records=[],issues=[];
  try {
    const page=await browser.newPage({viewport:{width:1680,height:1090},reducedMotion:'reduce'});
    page.on('pageerror',e=>issues.push(e.message));
    for(const domain of ['car','service'])for(const vehicle of ['max','ultra','m6']){
      await page.goto(root+'os7.html?os=harmony&model=xt&pose=1&motion=reduce&page='+domain+'&vehicle='+vehicle);
      await page.waitForFunction(id=>window.HimaBench?.snapshot().record?.pageId===id,domain);
      const results=await page.evaluate(async({targets,domain})=>{
        // Measure the scale within the application, not on the outer stage.
        const frame=document.querySelector('#frame');
        const rows=[];
        await document.fonts.ready;
        for(const big of [false,true])for(const c of targets){
          Object.assign(BenchHost.cfg,{os:c.os,model:c.model,pose:c.pose,basis:'engineering'});
          document.querySelector('#bigText').checked=big;
          BenchHost.selectProfile(true,c.rotated?c:undefined);
          const root=document.querySelector('#screen .'+domain+'-content');
          const scroll=root.closest('.plain-scroll');
          scroll.scrollTop=0;
          await Promise.all([...root.querySelectorAll('img')].filter(i=>i.offsetWidth).map(i=>i.decode()));
          await new Promise(requestAnimationFrame);
          await new Promise(requestAnimationFrame);
          const issues=[], L=BenchHost.layout();
          const rect=node=>node.getBoundingClientRect();
          const bounds=rect(root), scale=bounds.width/root.offsetWidth;
          const get=selector=>root.querySelector(selector);
          const limit=bounds.top+L.dashboardRoom*scale;
          const cards=(domain==='car'?['.car-more','.settings-list']:['.maintenance','.service-grid']).map(get);
          const bottom=Math.max(...cards.map(node=>rect(node).bottom));
          const blank=Math.round((limit-bottom)/scale);
          const columns=(domain==='car'?L.carSettingsColumns:L.serviceColumns);
          const last=domain==='car'?[...get('.settings-list').querySelectorAll('button:not([hidden])')].at(-1):get('.book-service');
          const b=rect(last);
          const hit=document.elementFromPoint(b.left+b.width*.5,b.top+b.height*.5);
          if(L.w!==c.width || L.h!==c.height || columns!==2 || (frame.dataset.large==='true')!==big)issues.push('wrong profile');
          if(!b.width || !b.height || !last.contains(hit))issues.push('tap covered '+hit?.className);
          if(rect(cards[0]).right>rect(cards[1]).left+.5)issues.push('overlap');
          if(domain==='service' && Math.abs(rect(cards[0]).bottom-rect(cards[1]).bottom)>1)issues.push('bottom mismatch');
          if(bounds.height/scale+1<L.pairHeight || blank>Math.max(0,L.dashboardRoom-L.pairHeight)+84)issues.push('unused room');
          if(L.navigation==='bottom' && rect(last).bottom>rect(document.querySelector('#screen .bottom-nav')).top+.5)issues.push('last control under dock');
          const rule=HimaComponents.create(L).find(root);
          if(rule?.id!==domain+'.page'||!rule.how.includes('双栏最小高度 '+L.pairHeight))issues.push('inspection mismatch');
          if(domain==='service'){
            const photos=[get('.store img'), get('.charging-card img')];
            for (const img of photos) {
              const {width,height}=rect(img);
              if(Math.abs(width/img.naturalWidth*img.naturalHeight-height)>1)issues.push('banner distortion');
            }
          }
          rows.push({id:c.model+c.pose+(c.rotated?'R':'')+(big?'+':''),height:L.dashboardRoom,blank,issues});
        }
        return rows;
      },{domain,targets});
      records.push(...results);
      for(const r of results)if(r.issues.length)issues.push({domain,vehicle,...r});
    }
    assert(targets.some(c=>c.model==='xt'&&c.pose===0&&c.rotated));
    assert(targets.some(c=>c.model==='xt'&&c.pose===1&&!c.rotated));
    assert.equal(records.length,targets.length*2*3*2);
    console.log(engine,targets.map(c=>c.model+c.pose+(c.rotated?'R':'')).join(' '),records.length,'views',issues.length,'issues');
    assert.deepEqual(issues,[]);
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
