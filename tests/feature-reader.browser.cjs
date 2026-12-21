// A paragraph must survive the auto-inserted header, the expansion of
// the second hinge and the switch back from a clamped two-column viewport.
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const engine=process.env.ENGINE||'chromium',root=process.env.ROOT||'http://127.0.0.1:4174/';
const out=process.env.OUT||'output/playwright/reader';
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const b=await pw[engine].launch(process.env.TEST_PROXY?{proxy:{server:process.env.TEST_PROXY}}:{});
  const page=await b.newPage({viewport:{width:1536,height:1000},locale:'zh-CN',reducedMotion:'no-preference'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
    const attach=Element.prototype.attachShadow;
    Element.prototype.attachShadow=function(o){
      const r=attach.call(this,o);
      if(this.id==='foldGhost')window.foldTest=r;
      return r;
    };
  });
  const tick=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
  const read=()=>page.evaluate(()=>{
    function measure(frame){
      const route=frame.querySelector('.journey:not([hidden])'),q=s=>route.querySelector(s);
      const flow=q('.j-flow'), intro=q('.o-intro'), photo=q('.o-prose>img');
      const y=el=>{
        let offset=0;
        for(;el&&el!==flow;el=el.offsetParent)offset+=el.offsetTop;
        return offset-flow.scrollTop;
      };
      const head=q('header').offsetHeight;
      const date=q('h1 .o-issue-date');
      if(flow.clientWidth>=712 && date?.offsetHeight>parseFloat(getComputedStyle(date).lineHeight)+1)
        throw Error('date split across lines '+[flow.clientWidth,date.offsetWidth,date.offsetHeight]);
      return {width:flow.clientWidth,scroll:flow.scrollTop,room:flow.scrollHeight-flow.clientHeight,
        inset:route.hasAttribute('data-reader-inset'),head,mask:!!HimaArt.measureImage(q('.o-cover img'))?.sampleMask,
        coverTop:y(intro),introHeight:intro.offsetHeight,view:flow.clientHeight,
        illustration:y(photo)-head,read:(head-y(photo))/photo.offsetHeight,follow:q('[data-follow]')?.getAttribute('aria-pressed'),
        lastButton: [0,...[...route.querySelectorAll('.o-prose .o-query')].map(btn=>y(btn)+btn.offsetHeight)].at(-1),
        comments:y(q('.o-comments'))+q('.o-comments').offsetHeight};
    }
    return document.getElementById('foldGhost') ? [...window.foldTest.querySelectorAll('#frame')].map(measure) :
      [measure(document.querySelector('#frame'))];
  });
  const same=(a,b,keys=['width','scroll','room','illustration'])=>{
    for(const k of keys)assert(Math.abs(a[k]-b[k])<=2,k+' '+JSON.stringify([a,b]));
    assert.equal(a.inset,b.inset);
    assert.equal(a.follow,b.follow);
  };
  try{
    for(const [main,sample] of [['service','guideArticle'],['discover','ota']]){
      await page.goto(root+'os7.html?model=xt&pose=2&os=harmony&motion=full&page='+main+'&sample='+sample);
      await page.waitForFunction(()=>window.HimaFold && window.HimaBench?.snapshot().record);
      await page.evaluate(()=>document.fonts.ready);await tick();
      const slider=page.locator('#foldSlider');
      const move=async n=>{
        const box=await slider.boundingBox();
        await page.mouse.move(Math.round(box.x+9+(box.width-18)*n/100),box.y+box.height/2);
        await tick();
      };
      const start=async n=>{await move(n);await page.mouse.down()};
      const commit=async n=>{
        await page.mouse.up();
        await page.waitForFunction(n=>!document.getElementById('foldGhost')&&BenchHost.cfg.pose===n,n);
        await tick();
        const [stop]=await read();
        assert.equal(stop.width,[1107,712,350][n]);
        assert.equal(stop.inset,n!==2);
        assert(stop.mask);
        if(stop.inset && stop.introHeight<=stop.view-stop.head-34){
          assert(stop.coverTop>=stop.head-1 && stop.coverTop+stop.introHeight<=stop.view,'title not pinned '+JSON.stringify(stop));
        }
        return stop;
      };
      const flow=page.locator('.journey:not([hidden]) .j-flow').first();
      const photo=async tag=>page.screenshot({path:out+'/'+engine+'-'+sample+'-'+tag+'.jpg',
        clip:await page.locator('#space').boundingBox(),quality:92});
      const follower=flow.locator('[data-follow]').first();
      const status=await follower.getAttribute('aria-pressed');
      await follower.click();await tick();
      for(const pos of sample==='ota'?[110,9999]:[110,414,471,9999]){
        await flow.evaluate((f,n)=>f.scrollTop=n,pos);await tick();
        const [single]=await read();
        assert.notEqual(single.follow,status);
        await photo(pos+'-single');
        await start(0);await move(23);await move(50);
        const dual=await commit(1);await photo(pos+'-dual');
        await start(50);
        let final;
        for(const n of [50,51,56,60,65,71,76,84,92,98,100]){
          await move(n);
          const [a,b]=await read();
          if(n===50)same(a,dual);
          same(a,b);
          if(pos===9999)assert(Math.abs(a.scroll-a.room)<=2 && a.comments<=a.view+1,JSON.stringify(a));
          if(n===71)await photo(pos+'-slide');
          final=a;
        }
        const open=await commit(0);
        same(open,final);
        await photo(pos+'-triple');
        if(pos===110){
          assert.equal(open.scroll,0);
          for(const stop of [dual,open])assert(stop.lastButton<=stop.view-8,'cut CTA '+JSON.stringify(stop));
        }
        if(pos===471)assert(Math.abs(single.read-open.read)<.025,'lost progress in photo '+JSON.stringify([single,open]));
        if(pos===414)assert(Math.abs(single.illustration-open.illustration)<=2);
        if(pos===9999)assert(open.room===open.scroll && open.comments<=open.view+1);
        await start(100);await move(65);await move(50);
        const folded=await commit(1);
        same(folded,dual);
        await start(50);await move(18);await move(0);
        const closed=await commit(2);
        same(closed,single);
        assert.equal(closed.scroll,single.scroll,'round-trip scroll drift');
        console.log(engine,sample,'offsets',...[single,dual,open,folded,closed].map(v=>v.scroll));
      }
    }
    // Change only the scrollable region. Its height excludes both system
    // bars and the persistent comment toolbar, unlike the app window.
    await page.goto(root+'os7.html?model=xt&pose=0&os=harmony&motion=reduce&page=service&sample=guideArticle');
    await page.waitForFunction(()=>window.HimaBench?.snapshot().record);
    await page.evaluate(()=>document.fonts.ready);await tick();
    const matrix=await page.evaluate(async()=>{
      const field=k=>document.getElementById(k);
      const flow=()=>document.querySelector('.journey:not([hidden]) .j-flow');
      const {width,inlineLookupHeight:height}=HimaLayout.limits.detail;
      const reserve=+field('height').value-flow().clientHeight,results=[];
      for(const w of [width-1,width,width+1]){
        for(const h of [height-1,height,height+1]){
          field('width').value=w;field('height').value=h+reserve;BenchHost.refresh();
          await new Promise(requestAnimationFrame);
          const box=flow(),rule=HimaBench.snapshot().component;
          const prose=box.querySelector('.o-prose');
          const query=prose.querySelector('.o-query').getBoundingClientRect();
          const map=prose.querySelector('.o-diagram').getBoundingClientRect();
          const inline=getComputedStyle(prose).display==='grid';
          results.push({w,h,actual:[box.clientWidth,box.clientHeight],dual:rule.dual,
            expected:w>=width && h<height,wide:w>=width,declared:rule.inlineLookup,inline,
            overlap:inline ? query.left<map.right : query.bottom>map.top});
        }
      }
      return results;
    });
    for(const s of matrix){
      assert.deepEqual(s.actual,[s.w,s.h]);
      assert.equal(s.dual,s.wide,JSON.stringify(s));
      assert.equal(s.inline,s.expected,JSON.stringify(s));
      assert.equal(s.declared,s.inline,JSON.stringify(s));
      assert.equal(s.overlap,false,JSON.stringify(s));
    }
    console.log(engine,'feature reader',matrix.length,'boundary cases');
    assert.deepEqual(errors,[]);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
