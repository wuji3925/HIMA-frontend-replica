// The E1726 entry opens on the first reply. The same comment can move from
// the article scroller into its own column and back during a view switch.
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const assert=require('node:assert/strict');
const engine=process.env.ENGINE||'chromium',root=process.env.ROOT||'http://127.0.0.1:4174/';
(async()=>{
  const browser=await pw[engine].launch(process.env.TEST_PROXY?{proxy:{server:process.env.TEST_PROXY}}:{});
  try{
    const p=await browser.newPage({viewport:{width:1540,height:1030},locale:'zh-CN',reducedMotion:'reduce'});
    const issues=[];
    p.on('pageerror',e=>issues.push(e.message));
    const base=root+'os7.html?motion=reduce&page=discover&sample=comments&stateId=comments&';
    const read=async()=>p.evaluate(async()=>{
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      const node=document.querySelector('.journey:not([hidden])');
      const split=node.hasAttribute('data-split-reader');
      const view=node.querySelector(split?'.o-comments':'.j-flow'),r=view.getBoundingClientRect();
      const scale=r.width/view.clientWidth;
      const top=r.y+(split?0:node.querySelector('header').offsetHeight*scale);
      const avatar=[...node.querySelectorAll('.o-reply>img')].map(e=>(e.getBoundingClientRect().y-top)/scale);
      return {avatar,split,w:view.clientWidth,scroll:view.scrollTop,room:view.scrollHeight-view.clientHeight,
        selected:node.querySelector('.o-reply [data-like]').getAttribute('aria-pressed')};
    });
    const near=(a,b,t=1)=>assert(Math.abs(a-b)<=t,engine+' offset '+a+' vs '+b);
    const check=(metrics,ref=false)=>{
      const {avatar,w,scroll,room}=metrics;
      assert.equal(avatar.length,5);
      if(scroll<room-1||ref)near(avatar[0],5);
      if(ref){
        assert.equal(w,392);
        for(let k=1;k<avatar.length;k++)near(avatar[k]-avatar[k-1],130);
      }
    };
    for(const [model,pose,os] of [['xmax',2,'harmony'],['xt',1,'harmony'],['xt',0,'harmony'],
      ['iphone',0,'ios'],['phone',0,'android']]){
      await p.goto(base+new URLSearchParams({model,pose,os}));
      await p.waitForFunction(()=>document.querySelector('[data-journey="noticeDetail"]:not([hidden])')
        ?.querySelectorAll('.j-flow,.o-comments')?.length>1);
      await p.evaluate(()=>Promise.all([...document.querySelectorAll('.journey:not([hidden]) img')].map(i=>i.decode())));
      const initial=await read();
      check(initial);
      assert.equal(initial.split,model==='xt');
      const like=p.locator('.journey:not([hidden]) .o-reply [data-like]').first();
      await like.click();
      await p.click('#rawView');
      const raw=await read();check(raw,true);
      assert.notEqual(raw.selected,initial.selected);
      await p.click('#targetView');
      const restored=await read();check(restored);
      near(initial.scroll,restored.scroll);
      assert.equal(restored.selected,raw.selected);
      // Move past the default anchor. Do not jump back to the first reply
      // just to satisfy the direct-entry check.
      await p.evaluate(()=>{
        const node=document.querySelector('.journey:not([hidden])');
        node.querySelector(node.hasAttribute('data-split-reader')?'.o-comments':'.j-flow').scrollTop+=72;
      });
      const moved=await read();
      assert(moved.scroll>initial.scroll+20);
      for(let i=0;i<2;i++){
        await p.click('#rawView');const one=await read();
        // At full height there may be too few replies to keep this
        // exact offset. Only the bottom of the list may constrain it.
        if(one.scroll<one.room-1)near(moved.avatar[1],one.avatar[1],2);
        else assert(one.avatar[1]>=moved.avatar[1]-2 && one.avatar[1]<=raw.avatar[1]+1);
        await p.click('#targetView');const back=await read();
        near(moved.avatar[1],back.avatar[1],2);
        assert.equal(back.selected,raw.selected);
      }
      console.log(engine,model,pose,'first avatar',initial.avatar[0].toFixed(2),'→',raw.avatar[0].toFixed(2),
        '→',restored.avatar[0].toFixed(2),'selected comment retained');
    }
    assert.deepEqual(issues,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
