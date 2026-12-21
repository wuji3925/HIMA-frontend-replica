// Real pointer and keyboard input against the same page and renderer. The decision
// to commit a posture is tested separately from the illustrative hinge animation.
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const engine = process.env.ENGINE || 'chromium';
const root = process.env.ROOT || 'http://127.0.0.1:4174/';
const out = process.env.OUT || 'output/playwright/fold';
fs.mkdirSync(out,{recursive:true});
(async()=>{
  const b=await pw[engine].launch(process.env.TEST_PROXY ? {proxy:{server:process.env.TEST_PROXY}} : {});
  const errors=[];
  const p=await b.newPage({viewport:{width:1550,height:1030},reducedMotion:'no-preference'});
  p.setDefaultTimeout(process.env.TEST_PROXY ? 30000 : 8000);
  p.on('pageerror',e=>errors.push([(e.stack||e.message),p.viewportSize(),p.url()]));
  p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()]);});
  p.on('request',r=>{if(r.method()!=='GET')errors.push(r.method());});
  const go=async query=>{
    await p.goto(root+'os7.html?'+query);
    await p.waitForFunction(()=>window.HimaFold && window.HimaBench?.snapshot().record);
  };
  const at=async (id,state)=>p.waitForFunction(([id,state])=>{
    const r=HimaBench.snapshot().record;
    return r?.pageId===id && (!state || r.stateId===state);
  },[id,state]);
  const done=async (pose)=>{
    await p.waitForFunction(pos=>!document.querySelector('#foldGhost') && BenchHost.cfg.pose===pos,pose);
    await p.waitForFunction(pos=>+new URL(location.href).searchParams.get('pose')===pos,pose);
    assert.equal(await p.locator('#foldSlider').getAttribute('aria-valuetext'),
      await p.locator('#poses [aria-pressed=true]').innerText());
  };
  const pos=async f=>{
    const rect=await p.locator('#foldSlider').boundingBox();
    await p.mouse.move(Math.round(rect.x+9+(rect.width-18)*f),rect.y+rect.height/2);
  };
  const drag=async (f,g)=>{await pos(f);await p.mouse.down();await pos(g);};
  const number=async()=>p.locator('#foldGhost').evaluate(el=>[+el.dataset.leaves,+el.dataset.progress,el.inert]);
  const image=async (selector,name)=>p.locator(selector).screenshot({path:out+'/'+engine+'-'+name+'.png'});
  const noFilm=async act=>{
    const before=await p.evaluate(()=>window.__folds);
    await act();
    assert.equal(await p.evaluate(()=>window.__folds),before,'reduced motion created a shadow animation');
  };
  await p.addInitScript(()=>{
    window.__folds=0;
    new MutationObserver(records=>{
      for(const r of records) for(const node of r.addedNodes) if(node.id==='foldGhost')window.__folds++;
    }).observe(document,{childList:true,subtree:true});
  });
  try {

    // When a module is pinned, compare only that very same live element
    // at the two stops. Intermediate angles don't have SDK dimensions.
    await go('os=harmony&model=xt&pose=1&page=service&inspect=true&motion=full');
    await at('service','0');
    const banner=p.locator('#screen .service-content .charging-card > img');
    await banner.hover();await banner.click();
    await p.waitForFunction(()=>BenchHost.foldSelection()?.name==='充电卡片');
    const metric=()=>p.evaluate(()=>['foldMetric','foldFrom','foldTo','foldPercent'].map(id=>document.getElementById(id).textContent));
    const selected=()=>p.evaluate(()=>{const d=BenchHost.foldSelection();return d&&[d.name,d.w,d.h];});
    const initial=await selected();
    assert.equal(initial[1],326);
    await drag(.5,.78);
    const reading=await metric();
    assert.equal(reading[0],initial[0]);
    assert.equal(reading[1],'双屏 '+initial[1]+'×'+initial[2]);
    assert.match(reading[2],/^三屏 337×[\d.]+ vp$/);
    assert.equal(reading[3],'行程 78%');
    await image('#canvas','pinned-banner');
    await pos(.21);
    const prev=await metric();
    assert.match(prev[1],/^单屏 318×[\d.]+$/);
    assert.equal(prev[2],reading[1]+' vp');
    await pos(.78);assert.deepEqual(await metric(),reading);
    await pos(1);await p.mouse.up();await done(0);
    assert(await p.locator('#foldReadout').isHidden());
    const target=await selected();
    assert.equal(reading[2],'三屏 '+target[1]+'×'+target[2]+' vp');
    await drag(1,.67);
    await p.keyboard.press('Escape');await p.mouse.up();await done(0);
    assert.deepEqual(await selected(),target);
    assert(await p.locator('#foldReadout').isHidden());
    assert(await p.locator('#foldHelp').isVisible());
    await p.check('#reduceMotion');
    assert(await p.locator('#foldHelp').isHidden());
    await p.uncheck('#reduceMotion');
    assert(await p.locator('#foldHelp').isVisible());
    await p.selectOption('#device','pura70');
    assert(await p.locator('#foldHelp').isHidden());
    console.log(engine,'pinned module at both stops and cancel',reading.join(' '));
    for(const [route,selector,from,to] of [
      ['service','.service-grid button',4,3],
      ['car&vehicle=m6','.car-content .settings-item',2,1],
    ]){
      await go('os=harmony&model=xt&pose=1&page='+route+'&inspect=true&motion=full');
      const item=p.locator('#screen .main-page:not([hidden]) '+selector).first();
      await item.hover();await item.click();
      await p.waitForFunction(n=>BenchHost.foldSelection()?.columns===n,from);
      await drag(.5,.71);
      const e=await metric();
      assert.ok(e[1].startsWith('双屏 '+from+'列 '),e);
      assert.ok(e[2].startsWith('三屏 '+to+'列 '),e);
      await p.waitForFunction(()=>document.querySelector('#foldGhost:not([data-loading])'));
      await image('#canvas','pinned-'+route.split('&')[0]+'-columns');
      await pos(1);await p.mouse.up();await done(0);
      assert.equal(await p.evaluate(()=>BenchHost.foldSelection()?.columns),to);
      await drag(1,.71);
      assert.deepEqual(await metric(),e);
      await pos(.5);await p.mouse.up();await done(1);
      console.log(engine,route,'pinned group',e.join(' '));
    }
    for(const [model,os,width,height] of [
      ['xmax','harmony',568,320],['xt','harmony',320,640],['tri','android',568,320]
    ]) {
      await p.setViewportSize({width,height});
      await go('os='+os+'&model='+model+'&pose=0&page=service&inspect=true&motion=full');
      await banner.click();
      await p.waitForFunction(()=>BenchHost.foldSelection()?.name==='充电卡片');
      await p.locator('#foldSlider').scrollIntoViewIfNeeded();
      await drag(1,.72);
      const fits=await p.locator('#foldReadout').evaluate(r=>{
        const tray=r.parentElement.getBoundingClientRect(),f=n=>n.getBoundingClientRect();
        const boxes=[...r.children].map(f);
        return r.hasAttribute('data-pinned') && Math.abs(boxes[1].y-boxes[3].y)<1 &&
          boxes.every(z=>z.x>=tray.x && z.right<=tray.right && z.y>=tray.y && z.bottom<=tray.bottom);
      });
      assert(fits,model+' dimensions should fit '+width);
      await image('#canvas','readout-'+model);
      await p.keyboard.press('Escape');await p.mouse.up();await done(0);
    }
    await p.setViewportSize({width:1550,height:1030});
    console.log(engine,'portrait and landscape two-line readouts PASS');
    await go('os=harmony&model=xt&pose=0&page=service&sample=drive&stateId=trial-m6&motion=full');
    await at('drive','trial-m6');
    const tel=p.locator('.journey:not([hidden]) input[type=tel]');
    await tel.fill('13000000000');
    const old=p.url();
    await drag(1,.73);
    const [leaves,progress,inert]=await number();
    assert.equal(leaves,3);
    assert.deepEqual((await metric()).slice(0,3),['应用窗口','双屏 712×776','三屏 1107×776 vp']);
    assert.ok(progress>38 && progress<55 && inert);
    assert.equal(p.url(),old,'intermediate posture must not rewrite the URL');
    assert.equal(await p.locator('#screen').count(),1);
    await image('#space','three-leaves');
    await pos(.48);await p.mouse.up();await done(1);
    assert.equal(await tel.inputValue(),'13000000000');
    await p.locator('#foldSlider').press('Home');await done(2);
    await p.locator('#foldSlider').press('ArrowRight');await done(1);
    await p.locator('#foldSlider').press('End');await done(0);
    await p.locator('#foldToggle').click();await done(2);
    assert.equal(await tel.inputValue(),'13000000000');
    // Reverse through the same projected surface. The instantaneous position
    // must never jump to the already committed destination.
    await p.click('#poses [data-pose="0"]');
    await p.waitForFunction(()=>{const x=+document.querySelector('#foldSlider').value;return x>4&&x<95});
    const reversed=await p.evaluate(()=>{
      const node=document.getElementById('foldGhost'),slider=document.getElementById('foldSlider'),before=+slider.value;
      document.querySelector('#poses [data-pose="2"]').click();
      return {same:node===document.getElementById('foldGhost'),before,after:+slider.value};
    });
    assert.ok(reversed.same && reversed.before===reversed.after,JSON.stringify(reversed));
    await done(2);
    await p.evaluate(()=>{
      const el=document.querySelector('#foldSlider');
      window.__segments=[];
      const read=()=>{
        const leaf=document.querySelector('#foldGhost');
        if(leaf) {window.__segments.push([+el.value,+leaf.dataset.leaves]);requestAnimationFrame(read);}
      };
      HimaFold.go('xt',0);
      read();
    });
    await done(0);
    const samples=await p.evaluate(()=>window.__segments);
    assert.ok(samples.some(([x,y])=>x<100&&y===2)&&samples.some(([x,y])=>x>=100&&y===3),JSON.stringify(samples));
    assert.ok(samples.every(([x],i)=>!i||x>=samples[i-1][0]),'auto-open moves continuously forward');
    await p.click('#poses [data-pose="2"]');
    await p.waitForFunction(()=>{const x=+document.querySelector('#foldSlider').value;return x>110&&x<195;});
    await p.click('#poses [data-pose="1"]');await done(1);
    assert.equal(await tel.inputValue(),'13000000000');
    console.log(engine,'XT reverse, first and second hinge, mid-flight retarget PASS');
    await p.click('#rawView');
    assert.ok(await p.locator('#foldToggle').isHidden());
    assert.equal(await tel.inputValue(),'13000000000');
    await p.click('#targetView');await at('drive','trial-m6');
    await p.click('#platforms [data-os=ios]');
    await p.selectOption('#device','duo');
    await p.click('#poses [data-pose="1"]');await done(1);
    assert.equal(await tel.inputValue(),'13000000000');
    await p.click('#platforms [data-os=android]');
    await p.selectOption('#device','fold7');
    await p.locator('details:has(#fold) > summary').click();
    await p.selectOption('#fold','book');
    const before=await p.evaluate(()=>[location.href,BenchHost.layout().activePane.width,BenchHost.layout().platform[0]]);
    assert.deepEqual(before.slice(1),[352,'Medium']);
    await drag(1,.38);
    assert.equal((await number())[0],2);
    await p.keyboard.press('Escape');await p.mouse.up();await done(0);
    assert.deepEqual(await p.evaluate(()=>[location.href,BenchHost.layout().activePane.width,BenchHost.layout().platform[0]]),before);
    assert.equal(await tel.inputValue(),'13000000000');
    assert.ok(!p.url().includes('13000000000'));
    await p.reload();await at('drive','trial-m6');
    assert.equal(await p.locator('#fold').inputValue(),'book');
    assert.equal(await tel.inputValue(),'','share URLs cannot include phone numbers');
    console.log(engine,'pointer, snap, cancel, keyboard, Android 720/352, raw switch and phone draft PASS');

    await go('page=service&sample=models&stateId=new-m7&model=x5&sheet=full&motion=full');
    await at('models','new-m7');
    await drag(1,.63);await image('#space','sheet-in-flight');await pos(.13);
    await p.mouse.up();await done(1);
    assert.equal(await p.locator('.hs-grip').getAttribute('aria-expanded'),'true');
    assert.equal(await p.locator('.hs-trial:not([hidden])').count(),2);
    await p.click('#broad');await done(0);
    await at('models','new-m7');
    await p.check('#reduceMotion');
    await noFilm(()=>p.click('#slim'));
    await p.uncheck('#reduceMotion');
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.waitForFunction(()=>document.body.dataset.motion==='reduce');
    await noFilm(()=>p.click('#broad'));
    await at('models','new-m7');
    await p.emulateMedia({reducedMotion:'no-preference'});
    await go('page=car&sample=alerts&stateId=ultra&model=purax');
    await at('alerts','ultra');
    await drag(1,.62);assert.equal((await number())[0],2);await image('#space','clamshell');
    await pos(.07);await p.mouse.up();await done(1);
    assert.equal(await p.locator('.hs-alert').count(),3);
    console.log(engine,'sheet and clamshell, reduced motion while switching views PASS');

    await go('page=service&sample=stationMap&stateId=pin1-list&os=android&model=tri&pose=1&motion=full');
    await at('stationMap','pin1-list');
    assert.match(await p.locator('#origin').textContent(),/先左后右/);
    assert.match(await p.locator('#pixelSize').textContent(), /1080 × 2520 px/);
    const evidence=await p.locator('#profileLinks a').evaluateAll(links=>links.map(a=>a.href));
    assert(evidence.some(link=>link.includes('ANS10010261')));
    assert(evidence.some(link=>link.includes('ANS10010265')));
    const sides=async step=>{
      await pos(step/100);
      await p.waitForFunction(step=>Math.abs(+document.getElementById('foldGhost')?.dataset.progress-step)<2,step);
      const [left,right,n]=await p.locator('#foldGhost').evaluate(el=>[+el.dataset.left,+el.dataset.right,+el.dataset.leaves]);
      assert.equal(n,3);
      assert(left===0||right===1000,'right opens fully before the left folds out');
      if(step<50)assert(left===0&&right>0&&right<1000);
      if(step>55)assert(right===1000&&left>0&&left<1000);
      assert.equal(new URL(p.url()).searchParams.get('pose'),'1','intermediate travel cannot commit a third window');
      return [left,right];
    };
    await drag(0,.25);
    const a=await sides(25),middle=await sides(52),last=await sides(76);
    assert(middle[0]<=2&&middle[1]>=998);
    assert.deepEqual(await sides(52),middle);
    assert.deepEqual(await sides(25),a);
    assert.deepEqual(await sides(76),last);
    await pos(1);await p.mouse.up();await done(0);await at('stationMap','pin1-list');
    assert.equal(await p.locator('#poses button').count(),2,'no unsupported middle preset');
    await p.click('#foldToggle');await done(1);await at('stationMap','pin1-list');
    await go('page=service&sample=contact&stateId=empty&model=xt&pose=2&motion=full');
    await at('contact','empty');
    await p.fill('.journey:not([hidden]) textarea','draft-qa');
    await p.click('#foldToggle');await done(1);
    await p.click('#foldToggle');await done(0);
    assert.equal(await p.locator('.journey:not([hidden]) textarea').inputValue(),'draft-qa');
    assert.ok(!p.url().includes('draft-qa'));
    console.log(engine,'map pin, list & form continuity PASS');
    await p.click('#stageFocus');
    await p.click('#foldToggle');await done(2);
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('#stageFocus').getAttribute('aria-pressed'),'false');
    assert.equal(await p.locator('.journey:not([hidden]) textarea').inputValue(),'draft-qa');
    // Keep the draft mounted while the host crosses the narrow toolbar
    // breakpoint. WebKit used to briefly fit it into a 36 px desktop track.
    const draftURL=p.url();
    await p.evaluate(()=>{
      const box=document.querySelector('#windowBox');
      window.seenWidths=[];
      new MutationObserver(()=>seenWidths.push(parseFloat(box.style.width))).observe(box,{attributes:true,attributeFilter:['style']});
    });
    for (let i=0;i<4;i++)for (const [width,height] of [[320,640],[1550,1030]]) {
      await p.setViewportSize({width,height});
      await p.waitForFunction(small=>{
        const box=document.querySelector('#windowBox'), area=document.querySelector('#space');
        const w=box.getBoundingClientRect().width;
        return (small?w>100 && w<200:w>325) && w<=area.clientWidth && box.offsetHeight<=area.clientHeight;
      },width===320);
      assert.equal(p.url(),draftURL);
      assert.equal(await p.locator('.journey:not([hidden]) textarea').inputValue(),'draft-qa');
      if(!i && width===320)await image('#canvas','mobile-draft-320');
    }
    const widths=await p.evaluate(()=>seenWidths);
    assert(widths.length>=8 && widths.every(w=>w>100),JSON.stringify(widths));
    console.log(engine,'mobile draft resize widths',widths.map(Math.round).join(' / '));
    for (const [width,height] of [[320,640],[393,850],[768,1024]]) {
      await p.setViewportSize({width,height});
      await go('page=service&model=xt&pose=2&motion=reduce');
      await p.waitForFunction(()=>document.querySelector('#jump').getBoundingClientRect().bottom<=innerHeight);
      for(const query of ['#platforms','#device','#stageFocus','#foldMotion','#foldToggle','#jump']) {
        const r=await p.locator(query).boundingBox();
        assert.ok(r && r.x>=0 && r.y>=0 && r.x+r.width<=width+1 && r.y+r.height<=height+1,query+' outside '+width);
      }
      const size=()=>p.locator('#windowBox').evaluate(el=>el.offsetHeight);
      const start=await size();
      const position=p.url();
      await p.click('#stageFocus');
      await p.waitForFunction(h=>document.querySelector('#windowBox').offsetHeight>h,start);
      assert.equal(p.url(),position);
      await image('#canvas','mobile-focus-'+width);
      await p.click('#foldToggle');await done(1);
      await p.click('#foldToggle');await done(0);
      await image('#canvas','mobile-expanded-'+width);
      const full=await p.locator('#windowBox').boundingBox(), location=p.url();
      const order=['0','.5','1'];
      let previous=0;
      for (const side of order) {
        const button=p.locator('#focusSlices [data-slice="'+side+'"]');
        await button.click();
        const r=await p.locator('#windowBox').boundingBox();
        const bounds=await p.locator('#focusSlices').boundingBox();
        assert.ok(r.y>bounds.y+bounds.height && r.y+r.height<(await p.locator('#foldDock').boundingBox()).y);
        assert.ok(r.width>1.25*full.width && r.x<=9 && r.x+r.width>=width-9);
        // Relative coverage across all close-ups. Neighbours must overlap.
        const start=(8-r.x)/r.width,end=(width-8-r.x)/r.width;
        assert.ok(start<=previous+.002 && end>previous);
        previous=end;
        assert.equal(p.url(),location);
        assert.deepEqual(await p.evaluate(()=>[BenchHost.layout().w,document.querySelector('#screen').offsetWidth,document.documentElement.scrollWidth]),
          [1107,1107,width]);
        assert.equal(await button.getAttribute('aria-pressed'),'true');
        if(width===393)await image('#canvas','mobile-detail-'+side);
      }
      assert.ok(previous>.998);
      await p.click('#foldStops [data-pose="1"]');await done(1);
      assert.equal(await p.locator('#focusSlices [aria-pressed=true]').getAttribute('data-slice'),'all');
      await p.click('#foldStops [data-pose="0"]');await done(0);
      await p.click('#stageFocus');
      await at('service','0');
      await done(0);
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
    }
    // A user may grab the hinge before the close-up finishes its easing.
    await p.setViewportSize({width:393,height:850});
    await go('page=service&model=xt&pose=0&motion=full');
    await p.click('#stageFocus');
    const wholeBox=await p.locator('#windowBox').boundingBox();
    await p.click('#focusSlices [data-slice="1"]');
    await drag(1,.6);
    assert.ok(await p.locator('#foldGhost').count());
    assert.equal(await p.locator('#space.magnified').count(),0);
    await p.keyboard.press('Escape');await p.mouse.up();await done(0);
    assert.ok(Math.abs(wholeBox.width-(await p.locator('#windowBox').boundingBox()).width)<1);
    await p.click('#focusSlices [data-slice="0"]');
    await p.waitForTimeout(280);
    await p.click('#foldToggle');await done(2);
    assert(!await p.locator('#focusSlices').isVisible());
    await p.click('#stageFocus');
    console.log(engine,'focus slices overlap, preserve 1107, reset on drag/cancel/close PASS');
    for(const [width,height] of [[568,320],[730,360],[844,390],[956,440]]) {
      await p.setViewportSize({width,height});
      await go('page=service&model=xt&pose=1&motion=reduce');
      assert.deepEqual(await p.locator('#foldStops button').allTextContents(),['单屏','双屏','三屏']);
      for (const pose of [0,2,1]) {
        const button=p.locator('#foldStops [data-pose="'+pose+'"]');
        await button.click();await done(pose);
        assert.equal(await button.getAttribute('aria-pressed'),'true');
        assert.equal(await button.getAttribute('data-target'),'');
        const problems=await p.evaluate(()=>{
          const get=s=>document.querySelector(s).getBoundingClientRect();
          const q=['#device','#platforms','#stageFocus','#jump','#foldDock','#frame','#reviewBar'];
          const bad=q.filter(s=>{
            const {left,right,top,bottom}=get(s);
            return left<-.1 || top<0 || right>innerWidth+1 || bottom>innerHeight+1;
          });
          if (get('#frame').right>get('#foldDock').left || get('#device').bottom>get('#space').top+1) bad.push('overlap');
          if (scrollY || document.documentElement.scrollWidth>innerWidth+1) bad.push('scroll');
          return bad;
        });
        assert.deepEqual(problems,[],width+' landscape, pose '+pose+' '+problems);
        if(pose===0)await p.screenshot({path:out+'/'+engine+'-side-'+width+'.png'});
      }
    }
    assert.deepEqual(errors,[]);
    console.log(engine,'mobile stage 320, 393, 768, 4 landscape viewports, focus and all hinge stops PASS');
  } catch(e) {
    console.error('URL',p.url(),errors.slice(0,4));
    await p.screenshot({path:out+'/'+engine+'-fold-fail.png'}).catch(()=>{});
    throw e;
  } finally { await b.close(); }
})();
