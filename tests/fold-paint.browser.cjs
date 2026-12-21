// A no-store response can leave cloned media unpainted even though the
// original is on screen. Observe every frame, including the first and an
// interrupted handover. Engines that keep decoded images need no hold.
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const assert=require('node:assert/strict'),fs=require('node:fs');
const engine=process.env.ENGINE||'chromium',root=process.env.ROOT||'http://127.0.0.1:4174/';
const out=process.env.OUT||'output/playwright/fold-paint';
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const b=await pw[engine].launch(process.env.TEST_PROXY?{proxy:{server:process.env.TEST_PROXY}}:{});
  try{
    const p=await b.newPage({locale:'zh-CN',reducedMotion:'no-preference',viewport:{width:1536,height:1000}});
    let held=null,requests=0;
    const block=()=>{
      let release;
      held=new Promise(done=>{release=done});
      return ()=>{held=null;release()};
    };
    p.setDefaultTimeout(process.env.TEST_PROXY?30000:9000);
    const errors=[];p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const attach=Element.prototype.attachShadow,roots=new WeakMap();
      Element.prototype.attachShadow=function(o){
        const r=attach.call(this,o);roots.set(this,r);return r;
      };
      window.paint={frames:0,live:0,hold:0,failures:[],commits:[]};
      const originalReplace=history.replaceState;
      history.replaceState=function(...args){
        const pose=new URL(location.href).searchParams.get('pose');
        originalReplace.apply(this,args);
        const next=new URL(location.href).searchParams.get('pose');
        if(pose!==next)paint.commits.push(next);
      };
      const shown=el=>el && getComputedStyle(el).opacity!=='0';
      function observe(){
        requestAnimationFrame(observe);
        const host=document.getElementById('foldGhost'),last=document.getElementById('foldHold');
        if(!host)return;
        const live=document.getElementById('windowBox');
        paint.frames++;
        if(shown(live))paint.live++;
        if(shown(last))paint.hold++;
        if([live,last,host].filter(shown).length!==1)paint.failures.push('missing or duplicate surface');
        const surface=shown(host)?host:shown(last)?last:null;
        if(!surface)return;
        const copy=roots.get(surface);
        for(const img of copy.querySelectorAll('.o-car img,.o-details>img,.o-links img')){
          if(img.offsetWidth && (!img.complete || !img.naturalWidth))paint.failures.push(img.getAttribute('src'));
        }
      }
      requestAnimationFrame(observe);
    });
    await p.route('**/assets/original/**',async route=>{
      if(held){requests++;await held}
      const res=await route.fetch();
      await route.fulfill({response:res,headers:{...res.headers(),'cache-control':'no-store'}});
    });
    const start=root+'os7.html?model=xt&os=harmony&pose=0&motion=full&page=service&sample=showroom&stateId=v8';
    await p.goto(start);
    const shot=id=>p.locator('#space').screenshot({path:out+'/'+engine+'-paint-'+id+'.jpg',quality:92});
    const stable=pose=>p.waitForFunction(n=>BenchHost.cfg.pose===n && new URL(location.href).searchParams.get('pose')===String(n)
      && !document.querySelector('#foldGhost,#foldHold'),pose);
    const settled=()=>p.waitForFunction(()=>document.querySelector('#foldGhost:not([data-loading])') &&
      !document.getElementById('foldHold'));
    await stable(0);
    await p.evaluate(async()=>{
      const sc=document.querySelector('.journey:not([hidden]) .j-flow');
      await Promise.all([...sc.querySelectorAll('img')].map(im=>im.decode()));
      sc.scrollTop=sc.scrollHeight;
    });
    const box=await p.locator('#foldSlider').boundingBox();
    const move=t=>p.mouse.move(box.x+9+(box.width-18)*t,box.y+box.height/2);
    const scroll=()=>p.locator('.journey:not([hidden]) .j-flow').first().evaluate(el=>el.scrollTop);
    const original=await scroll();
    assert.ok(original>0);
    await shot('original');
    let release=block();
    await move(1);await p.mouse.down();await p.waitForTimeout(100);
    await shot('waiting');
    await move(.82);release();await settled();await shot('extension');
    await move(.5);await settled();
    release=block();await move(.43);await p.waitForTimeout(70);await shot('crossing');
    await move(.55);await p.keyboard.press('Escape');await p.mouse.up();
    release();await stable(0);
    assert.equal(await scroll(),original);
    await p.waitForTimeout(200);
    assert.equal(await p.locator('#foldGhost,#foldHold').count(),0);
    release=block();await p.click('#poses [data-pose="1"]');await p.waitForTimeout(85);release();
    await stable(1);await shot('dual');
    // Let the preset timeout expire. Decode completion must not bring a
    // previous posture back or clobber the final scroll position.
    release=block();await p.click('#poses [data-pose="0"]');await stable(0);
    release();await p.waitForTimeout(150);await stable(0);
    assert.equal(await scroll(),original);
    const record=await p.evaluate(()=>paint);
    assert.ok(record.frames>4);
    assert.deepEqual(record.commits,['1','0'],'only commit a final posture, never a partially decoded target');
    assert.deepEqual(record.failures.slice(0,5),[]);
    assert.deepEqual(errors,[]);
    console.log(engine,requests,'deferred requests',record.frames,'frames',record.live,'live',record.hold,'previous leaf');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
