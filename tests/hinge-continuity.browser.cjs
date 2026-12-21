// Check the *painted copies* on each side of a hinge. The live DOM under
// them may already have the final layout. Never expose the test hook in the app.
const assert=require('node:assert/strict');
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const engine=process.env.ENGINE||'chromium';
const root=process.env.ROOT||'http://127.0.0.1:4174/';
(async()=>{
  const b=await pw[engine].launch(process.env.TEST_PROXY?{proxy:{server:process.env.TEST_PROXY}}:{});
  const page=await b.newPage({viewport:{width:1536,height:1000},locale:'zh-CN',reducedMotion:'no-preference'});
  const errors=[];
  page.setDefaultTimeout(process.env.TEST_PROXY?32000:6400);
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
    const attach=Element.prototype.attachShadow;
    Element.prototype.attachShadow=function(opts){
      const root=attach.call(this,opts);
      if(this.id==='foldGhost') window.foldTest=root;
      return root;
    };
  });
  let r;
  const open=async (query,model='xt',pose=2,os='harmony')=>{
    await page.goto(root+'os7.html?os='+os+'&model='+model+'&pose='+pose+'&motion=full&'+query);
    await page.waitForFunction(()=>window.HimaFold&&window.HimaBench?.snapshot().record);
    await page.evaluate(()=>document.fonts.ready);
    await page.waitForTimeout(300);
    r=await page.locator('#foldSlider').boundingBox();
  };
  const settle=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))));
  const move=async f=>{
    await page.mouse.move(Math.round(r.x+9+(r.width-18)*f),r.y+r.height/2);await settle();
  };
  const start=async f=>{await move(f);await page.mouse.down();await settle();};
  const commit=async n=>{
    await page.mouse.up();
    await page.waitForFunction(n=>!document.getElementById('foldGhost') && BenchHost.cfg.pose===n,n);
    await settle();
  };
  const snapshot=async()=>page.evaluate(()=>{
    const read=f=>{
      const $=s=>f.querySelector(s);
      const page=$('.journey:not([hidden])')||$('.main-page:not([hidden])');
      const q=s=>page.querySelector(s);
      const group=q('.hs-note-pack:last-child h3');
      const flow=q('.j-flow');
      const h=e=>e?.offsetHeight;
      const stamp=q('.o-reply>div>small'),panel=q('.o-comments');
      let line;
      if(stamp && panel && page.hasAttribute('data-split-reader')){
        line=-panel.scrollTop;
        for(let el=stamp;el && el!==panel;el=el.offsetParent)line+=el.offsetTop;
      }
      return {line,scroll:flow?.scrollTop,comments:q('.o-comments')?.scrollTop,
        reportTop:h(q('.rp-welcome')),reportEnd:h(q('.rp-more')),
        group:group?group.getBoundingClientRect().top-flow.getBoundingClientRect().top:undefined,
        promo:h(q('.discover-promo')),banner:h(q('.banner-carousel')),rail:h(q('.product-rail')),
        poster:h(q('.shop-banner img')),tile:h(q('.product-rail button img')),cols:+f.dataset.feed,
        width:parseFloat(f.style.getPropertyValue('--width'))};
    };
    return [read(document.querySelector('#frame')),
      ...(document.getElementById('foldGhost')?Array.from(window.foldTest.querySelectorAll('#frame'),read):[])];
  });
  const near=(a,b,bound=2)=>assert(Math.abs(a-b)<=bound,JSON.stringify({a,b,bound}));
  try {
    // The expanded clone initially carries the three-pane offset. Even
    // at 50% the painted, not just the settled, menu must follow its button.
    await open('page=service&sample=manualVersion&guide=v8&manualVersion=1','xt',1);
    await start(.5);
    const steps=process.env.HINGE_SWEEP
      ? [...Array.from({length:51},(_,i)=>(50+i)/100),.94,.78,.66,.51,.5]
      : [.5,.51,.63,.70,.75,.84,.97,1,.83,.65,.50];
    for(const position of steps) {
      await move(position);
      const offsets=await page.evaluate(()=>[...window.foldTest.querySelectorAll('#frame')].map(frame=>{
        const menu=frame.querySelector('.journey[data-journey=manualVersion]:not([hidden]) .j-flow');
        const button=frame.querySelector('.hs-manual [data-go=manualVersion]');
        const box=frame.getBoundingClientRect();
        // The horizontal projection is linear on each side of the hinge.
        const dx=(menu.getBoundingClientRect().left-button.getBoundingClientRect().left)*frame.offsetWidth/box.width;
        return [dx,menu.querySelector('[aria-pressed=true]')?.dataset.go];
      }));
      assert.equal(offsets.length,2);
      for(const [offset,choice] of offsets){
        assert(Math.abs(offset)<1.1,position+' menu '+offset+' from V8 button');
        assert.equal(choice,'option:1');
      }
    }
    await commit(1);
    assert.equal(await page.locator('.journey:not([hidden])').getAttribute('data-journey'),'manualVersion');
    console.log(engine,'manual menu',steps.length,'positions stay on the left cover through the return');
    if(process.env.GUIDE_ONLY)return;
    for(const key of ['page=discover&sample=storage&stateId=discussion','page=service&sample=chargeAlerts']) {
      await open(key);
      const [initial]=await snapshot();
      assert(initial.scroll>100);
      await start(0);
      const [live,back,front,inside]=await snapshot();
      near(front.scroll,initial.scroll);
      near(live.scroll,initial.scroll);
      if(key.includes('storage')){
        assert(back.comments>0);
        near(back.comments,inside.comments);
      }
      await move(.49);
      const [,at49]=await snapshot();
      await move(.50);
      const [,at50]=await snapshot();
      if(key.includes('storage')){
        near(at50.comments,at49.comments);
        near(at50.line,at49.line,1);
        const positions=process.env.HINGE_SWEEP ?
          [...Array.from({length:51},(_,i)=>(50+i)/100),.94,.78,.66,.51,.5] :
          [.52,.59,.73,.85,.95,.99,.9,.62,.50];
        for(const position of positions){
          await move(position);
          const [,a,b]=await snapshot();
          near(a.line,at50.line,1);
          near(a.line,b.line,1);
        }
        console.log(engine,'selected nested reply',positions.length,'positions, line offset',at50.line);
      }
      await move(1);
      const [,stem,wing]=await snapshot();
      await commit(0);
      const [large]=await snapshot();
      if(key.includes('storage')){near(stem.comments,large.comments);near(stem.comments,wing.comments);}
      await start(1);await move(.5);await move(0);await commit(2);
      const [closed]=await snapshot();
      near(closed.scroll,initial.scroll,1);
      // Repeated detents and tiny changes of direction must not accumulate drift.
      await start(0);
      for(const n of [.48,.51,.49,.52,.50,.46,0])await move(n);
      await commit(2);
      near((await snapshot())[0].scroll,initial.scroll,1);
      console.log(engine,key,'scroll',initial.scroll,front.scroll,closed.scroll);
    }
    await open('page=service&sample=chargeAlerts','purax',1);
    const [onCover]=await snapshot();
    await start(0);await move(.65);await move(0);await commit(1);
    near((await snapshot())[0].scroll,onCover.scroll,1);
    await start(0);await move(1);
    const [,inner]=await snapshot();
    await commit(0);
    near((await snapshot())[0].scroll,inner.scroll,1);
    await start(1);await move(0);await commit(1);
    near((await snapshot())[0].scroll,onCover.scroll,1);
    console.log(engine,'Pura X, cancel and return preserve alerts',onCover.scroll);

    // Inspect both actual inner surfaces. The live page alone cannot catch an
    // oversize intermediate hero or a CTA that crosses a progress track.
    const sweep=process.env.HINGE_SWEEP==='1';
    const forward=sweep?Array.from({length:101},(_,i)=>(100+i)/200):
      [.50,.52,.56,.59,.61,.62,.63,.64,.65,.66,.67,.68,.69,.70,.71,.72,.73,.74,.75,.76,.77,.79,.82,.88,.95,.98,1];
    const scenarios=sweep?['max','ultra','m6'].flatMap(v=>[[v,false],[v,true]]):
      [['max',false],['m6',false],['m6',true]];
    for (const domain of ['car','service']) for(const [vehicle,large] of scenarios) {
      await open('page='+domain+'&vehicle='+vehicle+(large?'&bigText=true&theme=dark':''),'xt',1);
      assert.equal(await page.getAttribute('#frame','data-large'),String(large));
      const boxes=()=>page.evaluate(domain=>{
        const read=root=>{
          const grid=root.querySelector('.main-page:not([hidden]) .'+domain+'-content');
          const box=e=>{
            let x=0,y=0;
            for(let p=e;p;p=p.offsetParent){
              x+=p.offsetLeft;y+=p.offsetTop;
              if(p.id==='frame')break;
            }
            const scale=getComputedStyle(e).transform;
            const w=Math.round(e.offsetWidth*(scale==='none'?1:new DOMMatrixReadOnly(scale).a));
            return {x,y,w,r:x+w,b:y+e.offsetHeight};
          };
          const get=s=>box(grid.querySelector(s));
          const issues=[];
          const disjoint=(a,b,key)=>{
            if(Math.min(a.r,b.r)>Math.max(a.x,b.x)+1 && Math.min(a.b,b.b)>Math.max(a.y,b.y)+1)
              issues.push([key,a,b]);
          };
          const within=(a,b,key)=>{
            if(a.x<b.x-1||a.y<b.y-1||a.r>b.r+1||a.b>b.b+1)issues.push([key,a,b]);
          };
          const car=domain==='car';
          const main=get(car?'.primary-pane':'.charging-card');
          const right=get(car?'.control-rail':'.store');
          const next=get(car?'.settings-list':'.service-grid');
          const bottom=get(car?'.car-more':'.maintenance');
          const bounds=box(grid);
          if(car) {
            const inner=get('.car-model > img'), outer=get('.car-model');
            within(inner,outer,'car outside photo slot');
            within(outer,main,'photo outside left panel');
            if(Math.abs(inner.x+inner.r-outer.x-outer.r)>2 || Math.abs(inner.y+inner.b-outer.y-outer.b)>2)
              issues.push(['photo not centered',inner,outer]);
          }
          const areas=[main,right,next,bottom];
          if(car)areas.push(get('.climate'),get('.info-stack'));
          else {
            // The tools heading can brush the growing store even when
            // the two cards are perfectly disjoint.
            const titles=['.primary-pane > :first-child','.secondary-pane > :first-child',
              '.primary-pane > :nth-child(3)','.secondary-pane > :nth-child(3)'].map(get);
            areas.push(...titles);
            const toolsTitle=titles[3];
            if(toolsTitle.x<right.r && toolsTitle.y-right.b<4)
              issues.push(['store to tools heading gap',right,toolsTitle]);
          }
          for(const [i,a] of areas.entries()){
            for(const b of areas.slice(i+1))disjoint(a,b,'cards '+i);
            within(a,bounds,'inside '+i);
          }
          // Perspective belongs to the hinge. The layout inside the leaf
          // must not flatten glyphs as it makes room for the third column.
          const tools=grid.querySelector(car?'.settings-list':'.service-grid');
          const transform=getComputedStyle(tools).transform;
          if(transform!=='none'){
            const matrix=new DOMMatrixReadOnly(transform);
            if(Math.abs(matrix.a-matrix.d)>.001)issues.push(['squeezed',matrix.a,matrix.d]);
          }
          for(const el of tools.querySelectorAll('button:not([hidden])')){
            if(el.scrollWidth>el.clientWidth+1 || el.scrollHeight>el.clientHeight+1)
              issues.push(['label overflow',el.textContent.slice(0,9),box(el)]);
          }
          if(!car){
            const cta=get('.book-service');
            within(cta,bottom,'CTA');
            for(const el of grid.querySelectorAll('.maintenance > :not(.book-service,[hidden])'))
              disjoint(cta,box(el),'CTA vs '+el.className);
          }
          return {issues,hero:main.w,right:right.w,panels:areas.map(a=>[a.x-bounds.x,a.y-bounds.y,a.w,a.b-a.y])};
        };
        return document.getElementById('foldGhost')?[...window.foldTest.querySelectorAll('#frame')].map(read):[read(document)];
      },domain);
      const [initial]=await boxes();
      await start(.5);
      const byPosition=new Map(),values=new Set();
      for(const f of [...forward,.88,.75,.70,.68,.65,.50,1]){
        await move(f);
        values.add(await page.locator('#foldSlider').inputValue());
        const [a,b]=await boxes();
        assert.deepEqual(a,b,domain+' left/right '+f);
        assert.deepEqual(a.issues,[],domain+' '+vehicle+' '+f+' '+JSON.stringify(a.issues));
        if(byPosition.has(f))assert.deepEqual(a,byPosition.get(f),domain+' reversal '+f);
        byPosition.set(f,a);
      }
      await commit(0);
      const [end]=await boxes();
      assert.deepEqual(byPosition.get(.50),initial);
      assert.deepEqual(byPosition.get(1),end);
      // 101 samples, with the two neighbours of each endpoint snapped
      // onto that endpoint to avoid jitter, leave 99 unique values.
      if(sweep)assert.equal(values.size,99,domain+' usable slider length');
      let prev=initial;
      for(const f of forward){
        const v=byPosition.get(f);
        for(const k of ['hero','right'])assert(v[k]>=prev[k]-1 && v[k]<=end[k]+1,k+' at '+f+' '+JSON.stringify([prev[k],v[k],end[k]]));
        prev=v;
      }
      console.log(engine,domain,vehicle,large?'large/dark':'default',values.size,'positions',initial.hero,'→',end.hero,'no overshoot, stretched controls, text overflow, card or CTA collisions');
    }
    for (const sample of ['page=select&sample=shopCatalog','page=service&sample=config&stateId=rims']) {
      await open(sample,'xt',1);
      const metrics=()=>page.evaluate(()=>{
        const read=root=>[...root.querySelectorAll('.journey:not([hidden]) .category-results .product,.journey:not([hidden]) .o-tiles button')].map(el=>{
          const pic=el.querySelector('img'),caption=el.querySelector('p'),price=el.querySelector('span,small');
          // Compare logical boxes. Projecting a tilted image to viewport-axis
          // bounds makes disjoint rows on the returning wing appear to touch.
          const y=node=>{let top=0;for(;node;node=node.offsetParent)top+=node.offsetTop;return top;};
          const issue=y(price)+1<y(caption||pic)+(caption||pic).offsetHeight ||
            y(price)+price.offsetHeight>y(el)+el.offsetHeight+1;
          return [el.offsetHeight,pic.offsetWidth,pic.offsetHeight,issue];
        });
        return document.getElementById('foldGhost')?[...window.foldTest.querySelectorAll('#frame')].map(read):[read(document)];
      });
      const [initial]=await metrics();
      await start(.5);let final;
      for(const f of [.53,.68,.84,.97,1,.76,.50,.88,1]){
        await move(f);const [left,right]=await metrics();
        assert.deepEqual(left,right,'two halves '+sample+' '+f);
        assert(left.length>=4&&!left.some(row=>row[3]),sample+' price inside tile '+f+JSON.stringify(left));
        if (f===.50)assert.deepEqual(left,initial,'cancel '+sample);
        final=left;
      }
      await commit(0);
      assert.deepEqual(final,(await metrics())[0],'settled '+sample);
      console.log(engine,sample,'options and labels stable during extension');
    }
    await open('page=discover&sample=announcements');
    const headers=()=>page.evaluate(()=>{
      const read=root=>Array.from(root.querySelectorAll('[data-journey=announcements]'),node=>{
        const grid=getComputedStyle(node.querySelector('.o-reader')).display==='grid';
        return {grid,overlay:node.classList.contains('o-overlay')};
      });
      return document.getElementById('foldGhost')?read(window.foldTest):read(document);
    });
    await start(0);
    for(const t of [.43,.50,.57,1,.52,.44,1]){
      await move(t);
      const states=await headers();
      assert(states.length>=2 && states.every(c=>c.overlay!==c.grid),'stale bulletin title '+t+' '+JSON.stringify(states));
    }
    await commit(0);
    assert.deepEqual(await headers(),[{grid:true,overlay:false}]);
    await start(1);await move(.3);await move(0);await commit(2);
    assert.deepEqual(await headers(),[{grid:false,overlay:true}]);
    console.log(engine,'bulletin title follows the actual cover on both sides');
    // During an order map sheet the inactive backdrop is part of the
    // composition. An intermediate wider layout may clamp its scrollTop.
    for(const [model,os,pose] of [['xt','harmony',2],['xmax','harmony',2],['duo','ios',1],['fold7','android',1]]) {
      await open('page=mine&sample=purchaseMap',model,pose,os);
      const top=()=>page.locator('[data-journey=purchaseDetail] .j-flow').evaluate(el=>el.scrollTop);
      const initial=await top();
      assert(initial>0);
      await start(0);await move(.72);await move(1);await commit(0);
      await start(1);await move(.35);await move(0);await commit(pose);
      near(await top(),initial,1);
      console.log(engine,model,'order sheet backdrop returns at',initial);
    }
    // A deep link must already show the intended reply before moving the
    // hinge. A barely clipped heading used to shift it by 6 on each turn.
    for(const [model,pose,os] of [['xmax',2,'harmony'],['duo',1,'ios']]){
      await open('page=discover&sample=comments&stateId=comments',model,pose,os);
      const startY=(await snapshot())[0].scroll;
      assert(startY>100);
      await page.waitForTimeout(420);
      near((await snapshot())[0].scroll,startY,1);
      for(let j=0;j<2;j++){
        await start(0);await move(1);await commit(0);
        await start(1);await move(0);await commit(pose);
        near((await snapshot())[0].scroll,startY,1);
      }
      console.log(engine,model,'comment deep link keeps its first visible reply');
    }
    // A page id alone cannot detect WebKit re-snapping a previously visible
    // report from the greeting to the second car during a pointer reversal.
    for (const [os,model,pose] of [['harmony','xt',2],['android','fold7',1],['ios','duo',1]]) {
      await open('page=mine&sample=s9t',model,pose,os);
      const report=page.locator('.journey:not([hidden]) .j-flow');
      for(const chapter of [0,1]) {
        const position=await report.evaluate((f,n)=>{
          f.dispatchEvent(new Event('wheel'));
          const parts=f.querySelectorAll('.report-panel');
          f.scrollTop=parts[n].offsetTop-parts[0].offsetTop;
          return [f.scrollTop,getComputedStyle(f).scrollSnapType];
        },chapter);
        assert.notEqual(position[1],'none','snap while reading '+model);
        assert(chapter===0?position[0]===0:position[0]>300);
        await settle();await start(0);
        for (const t of (model==='xt'?[.5,.57,.70,.75,.82,.91,.97,1]:[.5,1])) await move(t);
        const [,preview]=await snapshot();
        await commit(0);
        if(model==='xt') {
          const [live]=await snapshot();
          near(preview.reportTop,live.reportTop,1);
          near(preview.reportEnd,live.reportEnd,1);
        }
        const [y,snap]=await report.evaluate(f=>[f.scrollTop,getComputedStyle(f).scrollSnapType]);
        near(y,0,1);assert.equal(snap,'none','no snap in grid '+model);
        await start(1);await move(.5);await move(0);await commit(pose);
        await page.waitForTimeout(180);
        near((await snapshot())[0].scroll,position[0],1);
      }
      console.log(engine,model,'round trip keeps greeting and second chapter distinct');
    }
    await open('page=service&sample=price&stateId=custom');
    const checkConditions=async()=>{
      const paints=await page.evaluate(()=>{
        const inspect=root=>Array.from(root.querySelectorAll('.o-breakdown aside'),el=>[
          getComputedStyle(el).backgroundColor,el.offsetWidth,el.offsetHeight]);
        return [...inspect(document),...(document.getElementById('foldGhost')?inspect(window.foldTest):[])];
      });
      assert(paints.length>=2 && paints.every(([bg,w,h])=>bg==='rgba(0, 0, 0, 0)' && w>0 && h>0),JSON.stringify(paints));
    };
    await checkConditions();await start(0);
    for(const f of [.25,.50,.86,1]){await move(f);await checkConditions();}
    await commit(0);await checkConditions();
    console.log(engine,'dark price sheet keeps its own surface throughout');
    await open('page=mine&sample=purchase', 'xt',1);
    await page.locator('.journey:not([hidden]) .j-flow').evaluate(e=>e.scrollTop=e.scrollHeight);
    await start(.50);
    for(const f of [.55,.73,.83,.98,.82,.51,1]){
      await move(f);
      const remaining=await page.evaluate(()=>Array.from(window.foldTest.querySelectorAll('.journey:not([hidden]) .j-flow'),
        el=>el.scrollHeight-el.clientHeight-el.scrollTop));
      assert(remaining.length===2 && remaining.every(v=>Math.abs(v)<=2),'last order at '+f+' '+remaining);
    }
    await commit(0);
    console.log(engine,'final purchase row stays in view during extension and reversal');
    for(const key of ['discover','select']) {
      await open('page='+key);
      await start(0);
      const snapshots=[];
      for (const f of [.49,.5,.51,.67,.85,1,.5,1]) {
        await move(f);
        const [,stem,other]=await snapshot();
        snapshots.push(stem);
        if(f>=.5)assert.deepEqual(stem,other);
        if(key==='select'){near(stem.tile,stem.rail);near(stem.rail,stem.poster);}
        else if(stem.banner)assert.ok(stem.promo>=stem.banner+56,JSON.stringify(stem));
      }
      assert.deepEqual(snapshots[0],snapshots[1]);
      assert.deepEqual(snapshots[1],snapshots[6]);
      assert.equal(snapshots[1].cols,snapshots[2].cols);
      near(snapshots[1].width,snapshots[2].width,2);
      await commit(0);
      const [large]=await snapshot();
      assert.deepEqual(snapshots.at(-1),large);
      console.log(engine,key,'middle, reverse, rails and final height PASS');
    }
    assert.deepEqual(errors,[]);
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
