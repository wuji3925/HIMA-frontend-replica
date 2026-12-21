// Hold the seven actual cover files across the two hinges, including the
// instantaneous replacement of the still-open blade by the new centre pane.
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const assert=require('node:assert/strict');
const engine=process.env.ENGINE||'chromium';
const root=process.env.ROOT||'http://127.0.0.1:4174/';
(async()=>{
  const b=await pw[engine].launch(process.env.TEST_PROXY?{proxy:{server:process.env.TEST_PROXY}}:{});
  try{
    for(const channel of [0,1]){
      const context=await b.newContext({viewport:{width:1536,height:1000},locale:'zh-CN',reducedMotion:'no-preference'});
      const page=await context.newPage(), errors=[], waiting=new Set();
      page.setDefaultTimeout(process.env.TEST_PROXY?40000:9000);
      page.on('pageerror',err=>errors.push(err.message));
      await page.addInitScript(()=>{
        const attach=Element.prototype.attachShadow;
        Element.prototype.attachShadow=function(options){
          const r=attach.call(this,options);
          if(this.id==='foldGhost')window.foldTest=r;
          return r;
        };
      });
      let release;
      const gate=new Promise(ready=>{release=ready});
      await page.route(/\/(?:feed-[\w-]+\.jpg|thumb\.webp|article-thumb\.png|storage\.webp)(?:\?.*)?$/,async route=>{
        waiting.add(route.request().url());
        await gate;
        await route.continue();
      });
      await page.goto(root+'os7.html?os=harmony&model=xt&pose=2&motion=full&page=discover&channel='+channel,{waitUntil:'domcontentloaded'});
      await page.waitForFunction(()=>window.HimaFold&&window.HimaBench?.snapshot().record);
      const tick=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))));
      await tick();
      const r=await page.locator('#foldSlider').boundingBox();
      const move=async f=>{await page.mouse.move(Math.round(r.x+9+(r.width-18)*f),r.y+r.height/2);await tick()};
      const read=async(label,pending=false,live=false)=>{
        const report=await page.evaluate(async ({live,pending})=>{
          const frames=live?[document.querySelector('#frame')]:[...window.foldTest.querySelectorAll('#frame')];
          // page.route disables the resource cache. Each reversal over the
          // middle hinge can create fresh images on the other two leaves.
          // Test the reserved geometry both before and after their decode.
          const sheets=[];
          const covers=frames.flatMap(f=>[...f.querySelectorAll('.feed-card>img,.d19-open img')]);
          const slots=()=>covers.map(el=>[el.offsetWidth,el.offsetHeight]);
          if(!pending){
            const before=slots();
            await Promise.all(covers.filter(im=>im.offsetWidth).map(im=>im.decode()));
            if(JSON.stringify(slots())!==JSON.stringify(before))throw Error('image moved on new leaf');
          }
          for(const frame of frames.filter(frame=>+frame.dataset.feed>=3)){
            const grid=frame.querySelector('.discover-page:not([hidden]) .tab-panel:not([inert]) .feed-grid');
            if(!grid||!grid.offsetWidth)continue;
            const cards=[...grid.querySelectorAll('.feed-card,.topics-card,.d19-lead')].filter(el=>el.offsetHeight);
            const gap=parseFloat(frame.style.getPropertyValue('--page-gap'));
            const rects=cards.map(card=>{
              const image=card.querySelector(':scope>img,.d19-open img');
              const h=+getComputedStyle(card).height.slice(0,-2);
              const rows=+(card.style.getPropertyValue('--rows'));
              if(rows!==Math.ceil(h+gap))throw Error('wrong span '+[rows,h,gap,card.className]);
              if(image){
                if(!pending&&(image.naturalWidth!==+image.getAttribute('width')||image.naturalHeight!==+image.getAttribute('height')))
                  throw Error('wrong file size '+image.src+' '+image.naturalWidth);
                if(pending&&image.complete)throw Error('expected held image '+image.src);
                if(image.offsetHeight<80)throw Error('collapsed cover '+image.src+' '+image.offsetHeight);
              }
              return [card.offsetLeft,card.offsetTop,card.offsetWidth,card.offsetHeight];
            });
            for(const [i,[x,y,w,h]] of rects.entries())for(const [a,b,c,d] of rects.slice(i+1)){
              if(x<a+c&&a<x+w&&y<b+d&&b<y+h)throw Error('overlap '+JSON.stringify(rects));
            }
            sheets.push(rects);
          }
          return sheets;
        },{live,pending}).catch(err=>{throw new Error(engine+' '+channel+' '+label+' '+err.message)});
        assert(report.length && report.every(v=>v.length>=8),label+' no wide grid '+JSON.stringify(report));
        return report;
      };
      await move(0);await page.mouse.down();
      for(const t of [.49,.5,.51,.80,.49,.5]){await move(t);await read('pending '+t,true)}
      const before=await read('resting',true);
      assert(waiting.size>=7,'covers requested '+waiting.size);
      release();
      await page.evaluate(()=>Promise.all([...window.foldTest.querySelectorAll('.feed-card>img,.d19-open img')].map(im=>im.decode())));
      await tick();
      assert.deepEqual(await read('decoded'),before,engine+' '+channel+' moved while decoding');
      for(const t of [.49,.5,.51,.65,.75,.91,1,.5,.49,.5,1]){await move(t);await read('decoded '+t)}
      await page.mouse.up();
      await page.waitForFunction(()=>!document.getElementById('foldGhost')&&BenchHost.cfg.pose===0);
      await tick();await read('open',false,true);
      const roll=async (from,to,pose)=>{
        await move(from);await page.mouse.down();
        for(const n of [.7,.5,.3,to])await move(n);
        await page.mouse.up();
        await page.waitForFunction(n=>!document.getElementById('foldGhost')&&BenchHost.cfg.pose===n,pose);
        await tick();
      };
      await roll(1,0,2);
      const compact=await page.evaluate(()=>{
        const L=BenchHost.layout();
        const g=document.querySelector('.discover-page:not([hidden]) .tab-panel:not([inert]) .feed-grid');
        const gap=g.querySelector('.d19-lead');
        const left=el=>Math.round((el.getBoundingClientRect().left-g.getBoundingClientRect().left)*g.clientWidth/g.getBoundingClientRect().width);
        const cards=[...g.querySelectorAll('.feed-card')];
        for(const c of cards){
          const badge=c.querySelector('.feed-meta b'),like=c.querySelector('.like'),author=c.querySelector('.feed-author');
          const end=el=>el.getBoundingClientRect().right;
          if(!author.offsetWidth||badge.scrollWidth>badge.clientWidth+1||end(badge)>end(badge.parentElement)+.5 ||
             end(badge)>like.getBoundingClientRect().left || end(like)>end(c)+.5)throw Error('badge or count clipped');
          if(c.offsetWidth<HimaLayout.limits.cards.article)throw Error('cover too narrow');
        }
        return [L.feed,L.feedInset,left(cards[0]),gap?left(gap):null,cards.length];
      });
      assert.deepEqual(compact,[2,11,11,channel?null:16,7]);
      if(channel===1){
        const button=page.locator('.discover-page:not([hidden]) [data-layout]:not([inert] *)').first();
        const cols=()=>page.evaluate(()=>getComputedStyle(document.querySelector('.discover-page:not([hidden]) .tab-panel:not([inert]) .feed-grid')).gridTemplateColumns.split(' ').length);
        await button.click();await tick();assert.equal(await cols(),1);
        await roll(0,1,0);assert.equal(await cols(),1);
        await button.click();await tick();assert.equal(await cols(),5);
        await read('grid restored',false,true);
      }
      assert.deepEqual(errors,[]);
      console.log(engine,'discover-'+channel,waiting.size,'delayed covers, no displacement at 50% or overlap during drag');
      await context.close();
    }
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
