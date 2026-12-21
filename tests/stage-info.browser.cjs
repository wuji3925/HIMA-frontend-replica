// Verify the host toolbar as well as the device being shown in it.
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const fs=require('node:fs'),assert=require('node:assert/strict');
const sizes=require('./review-windows.cjs').filter(c=>!c.big&&!c.fold&&!c.split&&!c.edge&&!c.contentEdge);
const root=process.env.ROOT||'http://127.0.0.1:4174/';
const engine=process.env.ENGINE||'chromium';
const out=process.env.OUT||'output/playwright/host';
fs.mkdirSync(out,{recursive:true});
(async()=>{
  const b=await pw[engine].launch(process.env.TEST_PROXY?{proxy:{server:process.env.TEST_PROXY}}:{});
  const p=await b.newPage({viewport:{width:1550,height:1030},locale:'zh-CN',reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const results=[];
  try {
    await p.goto(root+'os7.html?page=service&model=xt&pose=1&motion=reduce');
    await p.waitForFunction(()=>window.HimaBench?.snapshot()?.record);
    for(const [width,height] of [[320,640],[393,850],[568,320],[730,360],[844,390],[801,890],[930,970],[1015,920],[1550,1030]]){
      await p.setViewportSize({width,height});
      await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));
      const rows=await p.evaluate(async profiles=>{
        const $=id=>document.getElementById(id);
        const result=[];
        for(const c of profiles){
          Object.assign(BenchHost.cfg,{os:c.os,model:c.model,pose:c.pose,basis:'engineering'});
          $('width').value=c.width;$('height').value=c.height;
          BenchHost.refresh();
          await new Promise(ok=>requestAnimationFrame(ok));
          const bar=$('modelTitle').parentElement.getBoundingClientRect();
          const bad=[];
          for(const id of ['quickSizes','modelTitle','stageFocus']){
            const el=$(id),box=el.getBoundingClientRect();
            if(!box.width||box.x<bar.x-1||box.right>bar.right+1||box.bottom>bar.bottom+1||box.top<bar.top-1||
                el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)
              bad.push([id,Math.round(box.width),Math.round(box.height),el.scrollWidth,el.scrollHeight]);
          }
          const title=$('modelTitle').textContent;
          if(!title.includes(c.width+' × '+c.height))bad.push('wrong size');
          result.push([innerWidth,c.model,c.pose,title,bad]);
        }
        return result;
      },sizes);
      results.push(...rows);
      for(const i of [0,1]){
        const model=i?'m18':'xt';
        const shot=sizes.find(s=>s.model===model && s.pose===0 && !s.rotated);
        await p.evaluate(target=>{
          Object.assign(BenchHost.cfg,{os:target.os,model:target.model,pose:target.pose,basis:'engineering'});
          for(const k of ['width','height'])document.getElementById(k).value=target[k];
          BenchHost.refresh();
        },shot);
        assert.equal(await p.locator('#modelTitle').evaluate((e,s)=>e.textContent.includes(s.width+' × '+s.height)
          && !e.textContent.includes('自定义'),shot),true);
        await p.locator('#canvas .stage-info').screenshot({path:out+'/'+engine+'-title-'+width+'-'+model+'.png'});
      }
    }
    const issues=results.filter(r=>r.at(-1).length);
    fs.writeFileSync(out+'/'+engine+'-titles.json',JSON.stringify(results));
    console.log(engine,sizes.length,'targets,',results.length,'host checks,',issues.length,'clipped');
    assert.deepEqual(errors,[]);
    assert.deepEqual(issues.slice(0,4),[]);
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
