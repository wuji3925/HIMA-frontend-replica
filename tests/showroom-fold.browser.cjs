// Compare the two inert leaves with their logical endpoints, including a
// partially read benefit and a reader at the very bottom of the store card.
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const assert=require('node:assert/strict');
const engine=process.env.ENGINE||'chromium',root=process.env.ROOT||'http://127.0.0.1:4174/';
(async()=>{
  const b=await pw[engine].launch(process.env.TEST_PROXY?{proxy:{server:process.env.TEST_PROXY}}:{});
  const page=await b.newPage({viewport:{width:1536,height:1000},locale:'zh-CN',reducedMotion:'no-preference'});
  page.setDefaultTimeout(process.env.TEST_PROXY?40000:12000);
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
      const show=frame.querySelector('.journey:not([hidden]) .o-show');
      const flow=show.closest('.j-flow'),q=s=>show.querySelector(s);
      const top=el=>{
        let n=0;
        for(;el&&el!==flow;el=el.offsetParent)n+=el.offsetTop;
        return n;
      };
      const rect=el=>{
        let x=0;
        for(let p=el;p&&p!==flow;p=p.offsetParent)x+=p.offsetLeft;
        return [x,top(el),x+el.offsetWidth,top(el)+el.offsetHeight];
      };
      const check=(condition,msg)=>{if(!condition)throw Error(msg+' @'+flow.clientWidth)};
      const px=el=>Math.round(parseFloat(getComputedStyle(el).width)*10)/10;
      const hero=q('.o-hero'),photo=q('.o-car img'),offer=q('.o-details>img');
      const controls=[...show.querySelectorAll('.o-ctas button')],links=q('.o-links');
      const y=top(controls[0])-top(hero);
      check(!q('.o-more')?.offsetWidth,'down arrow on a side-by-side poster');
      check(controls.length===2&&Math.abs(controls[0].offsetWidth-controls[1].offsetWidth)<=1,'unequal CTAs');
      check(controls.every(c=>c.offsetHeight>=39&&c.offsetWidth>115),'CTA too small');
      check(y>=top(photo)-top(hero)+photo.offsetHeight-2 && y+controls[0].offsetHeight<=flow.clientHeight-25,
        'CTA outside photo/safe bottom '+[y,top(photo)-top(hero),photo.offsetHeight,controls[0].offsetHeight,flow.clientHeight]);
      check(flow.scrollWidth<=flow.clientWidth+1,'page wider than window');
      for(const img of show.querySelectorAll('.o-details img')){
        const w=Number(img.getAttribute('width')),h=Number(img.getAttribute('height'));
        check(w&&h&&Math.abs(img.offsetWidth*h/w-img.offsetHeight)<2,'wrong ratio '+img.getAttribute('src'));
      }
      const cards=[...show.querySelectorAll('.o-tools button')];
      check(cards.length===4&&show.querySelectorAll('[data-go=stores]').length===1,'duplicate actions');
      check(cards.every(c=>c.offsetWidth>=145&&c.offsetHeight>=56),'compressed tools');
      // The moving action panel reveals a price image in two strips.
      // Check both *painted* rectangles using the browser's computed polygon.
      // Never allow a clip on the actual, interactive screen.
      const targets=[...cards,...show.querySelectorAll('.o-guides button,.o-details h3,[data-go=stores]')].map(rect);
      for(const img of show.querySelectorAll('.o-details>img')){
        const [x,y,r,b]=rect(img),clip=getComputedStyle(img).clipPath;
        if(clip==='none'){targets.push([x,y,r,b]);continue;}
        check(frame.getRootNode()===window.foldTest,'live price clipped');
        check(clip.startsWith('polygon('),'unexpected price mask');
        const pts=clip.slice(8,-1).split(',').map(pair=>pair.trim().split(/\s+/).map((v,k)=>
          v.endsWith('%')?parseFloat(v)*(k?b-y:r-x)/100:parseFloat(v)));
        check(pts.length===6,'incomplete mask');
        const [dx,dy]=pts[3];
        check(pts[2][1]===dy&&pts[4][0]===dx&&dx>=0&&dy>=0,'bad trim');
        if(dx)targets.push([x,y,x+dx,b]);
        if(dy)targets.push([x+dx,y,r,y+dy]);
      }
      for(const [i,[x,y,w,h]] of targets.entries())for(const [a,b,c,d] of targets.slice(i+1)){
        check(Math.min(w,c)-Math.max(x,a)<2||Math.min(h,d)-Math.max(y,b)<2,
          'overlap '+[i,x,y,w,h]+' '+[a,b,c,d]);
      }
      if(links){
        if(getComputedStyle(links).position==='sticky') {
          const y=top(links)-flow.scrollTop;
          check(y+links.offsetHeight<=flow.clientHeight-30,'store inside bottom safe area');
          check(y>=90,'short action column scrolled under toolbar '+[y,links.offsetHeight,flow.scrollTop]);
          for(const guide of links.querySelectorAll('.o-guides button')){
            const pic=guide.querySelector('img');
            const label=guide.offsetHeight-pic.offsetHeight-21; // 9 gap + 12 bottom
            check(label<=parseFloat(getComputedStyle(guide).lineHeight)*2+2,'title unexpectedly wraps');
          }
        }
        check([...links.querySelectorAll('i')].every(el=>el.offsetWidth>30),'missing tool icon');
        for(const img of links.querySelectorAll('.o-guides img')){
          check(Math.abs(img.offsetWidth-img.parentNode.clientWidth)<=1,'guide inset');
        }
      }
      const store=top(show.querySelector('[data-go=stores]'))-flow.scrollTop;
      return {store,width:flow.clientWidth,poster:px(hero),benefit:offer?px(offer):0,y,
        tool:top(cards[0])-top(show),scroll:flow.scrollTop,room:flow.scrollHeight-flow.clientHeight};
    }
    return document.getElementById('foldGhost')?[...window.foldTest.querySelectorAll('#frame')].map(measure):
      [measure(document.querySelector('#frame'))];
  });
  const near=(a,b,fields,bound=1)=>{
    for(const k of fields) assert(Math.abs(a[k]-b[k])<=bound,k+' differs '+JSON.stringify([a,b]));
  };
  const sweep=process.env.HINGE_SWEEP==='1';
  const steps=sweep?Array.from({length:101},(_,i)=>(100+i)/200):
    [.50,.51,.54,.57,.58,.59,.60,.61,.625,.645,.66,.67,.68,.69,.695,.70,.71,.72,.73,.75,.79,.81,.85,.90,.97,.99,1];
  const fields=['width','poster','benefit','y','scroll','room','tool'];
  try{
    for(const model of ['v8','m7','m8','m9','legacy']){
      const url=root+'os7.html?os=harmony&model=xt&pose=1&motion=full&page=service&sample='+
        (model==='legacy'?'legacy':'showroom&stateId='+model);
      await page.goto(url);
      await page.waitForFunction(()=>window.HimaFold&&window.HimaBench?.snapshot().record);
      await page.evaluate(()=>document.fonts.ready);await tick();
      const r=await page.locator('#foldSlider').boundingBox();
      const move=async f=>{await page.mouse.move(Math.round(r.x+9+(r.width-18)*f),r.y+r.height/2);await tick()};
      const start=async f=>{await move(f);await page.mouse.down()};
      const commit=async pose=>{
        await page.mouse.up();
        await page.waitForFunction(p=>!document.getElementById('foldGhost')&&BenchHost.cfg.pose===p,pose);
        await tick();return (await read())[0];
      };
      const flow=page.locator('.journey:not([hidden]) .j-flow').first();
      const check=async t=>{
        await move(t);
        const views=await read().catch(e=>{throw Error([engine,model,t,e.message].join(' '))});
        assert.equal(views.length,2);
        near(views[0],views[1],fields);
        return views[0];
      };
      for(const pos of (model==='m7'?[0]:[0,260,10000])){
        await flow.evaluate((f,n)=>f.scrollTop=n,pos);await tick();
        const [dual]=await read();
        assert.equal(dual.width,712);
        assert.equal(!!dual.benefit,model!=='m7');
        await start(.5);
        const stops=[];
        for(const t of steps)stops.push(await check(t));
        const final=stops.at(-1);
        near(dual,stops[0],fields);
        for(const [i,d] of stops.entries()){
          const prev=stops[i-1]||dual;
          assert(d.poster>=prev.poster-.2&&d.benefit>=prev.benefit-.2,'image shrank before next stop');
          assert(d.scroll<=prev.scroll+1,'reading position reversed');
          assert(d.y>=Math.min(dual.y,final.y)-1&&d.y<=Math.max(dual.y,final.y)+1,'CTA moved outside endpoints');
          if(pos===10000){
            assert(d.room-d.scroll<=2,'lost the last row');
            // A correct scroll offset alone did not keep the last row on screen.
            assert(d.store<=Math.max(dual.store,final.store)+38,'store slid below the screen '+[d.width,d.store]);
          }
        }
        const open=await commit(0);
        near(open,final,fields);
        assert.equal(open.width,1107);
        await start(1);
        for(const t of [.99,.79,.70,.65,.59,.51,.50]){
          const reverse=await check(t),before=stops[steps.indexOf(t)];
          if(before)near(reverse,before,fields,2);
        }
        if(pos===260){
          await page.keyboard.press('Escape');near(await commit(0),open,fields);
          await start(1);await check(.7);await check(.5);
        }
        const closed=await commit(1);
        near(closed,dual,fields);
        console.log(engine,model,'reading',dual.scroll,open.scroll,closed.scroll,'poster',dual.poster,open.poster,
          'benefit',dual.benefit,open.benefit,new Set(stops.map(v=>v.width)).size,'distinct widths');
      }
    }
    assert.deepEqual(errors,[]);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
