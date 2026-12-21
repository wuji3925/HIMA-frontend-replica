// Visible controls and real pointer movement only. No location services or vehicle commands.
const assert=require('node:assert/strict');
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const engine=process.env.ENGINE||'chromium';
const root=process.env.ROOT||'http://127.0.0.1:4174/';
(async()=>{
  const b=await pw[engine].launch(process.env.TEST_PROXY?{proxy:{server:process.env.TEST_PROXY}}:{});
  const page=await b.newPage({viewport:{width:1560,height:1000},locale:'zh-CN',reducedMotion:'no-preference'});
  const errors=[];
  page.setDefaultTimeout(process.env.TEST_PROXY?28000:6500);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(r.method()!=='GET')errors.push(r.method());});
  const open=async q=>{
    await page.goto(root+'os7.html?os=harmony&model=xt&pose=1&motion=full&'+q);
    await page.waitForFunction(()=>window.HimaFold && window.HimaBench?.snapshot().record);
  };
  const pose=async n=>{
    await page.locator('#poses button[data-pose="'+n+'"]').click();
    await page.waitForFunction(n=>BenchHost.cfg.pose===n && !document.getElementById('foldGhost'),n);
  };
  const cam=()=>page.locator('.journey:not([hidden]) .cp-map').evaluate(el=>
    ['--cp-zoom','--cp-x','--cp-y'].map(p=>parseFloat(el.style.getPropertyValue(p))));
  const drag=async(dx,dy)=>{
    const r=await page.locator('.journey:not([hidden]) .cp-map').boundingBox();
    const x=r.x+r.width*.74, y=r.y+r.height*.66;
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x+dx,y+dy,{steps:7});
    await page.mouse.up();
  };
  const click=sel=>page.locator('.journey:not([hidden]) '+sel).click();
  const draw=()=>page.evaluate(()=>{
    const j=document.querySelector('.journey:not([hidden])');
    const rect=s=>j.querySelector(s).getBoundingClientRect();
    const map=rect('.cp-map'),art=rect('.cp-base');
    const label=rect('.cp-diagram span'),marker=j.querySelector('.cp-parked')?.getBoundingClientRect();
    return {
      gap:Math.max(art.left-map.left,art.top-map.top,map.right-art.right,map.bottom-art.bottom),
      shifted:!![j.querySelector('.cp-map'),j.querySelector('.j-flow')].some(el=>el.scrollLeft || el.scrollTop),
      label:label.height,vehicle:marker?.height,
      chips:[...j.querySelectorAll('.cp-pin')].map(btn=>{
        const r=btn.getBoundingClientRect();
        return btn.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
      }),
      reserve:j.querySelector('.cp-drawer')?map.bottom-rect('.cp-drawer').bottom:0,
    };
  });
  try {
    await open('page=service&sample=stationMap&stateId=map');
    const base=await draw();
    assert.deepEqual(base.chips,[true,true]);
    assert(base.reserve>64 && base.label>6,JSON.stringify(base));
    await click('.cp-pin.pin1');
    await click('[data-go="zoom:1"]');
    await drag(-14,12);
    const stored=await cam();
    assert(stored[0]>1 && stored[1]<0 && stored[2]>0, JSON.stringify(stored));
    let d=await draw();
    assert(Math.abs(d.label-base.label)<1,'road label grew with map camera');
    assert(d.reserve > base.reserve+50,'selected station should reduce drawer height');
    for (const n of [0,2,1,0]) {
      await pose(n);
      assert.deepEqual(await cam(),stored);
      d=await draw();
      assert(!d.shifted && d.gap<1,JSON.stringify(d));
      assert.equal(await page.locator('.cp-pin[aria-pressed=true]').count(),1);
      assert.equal(await page.locator('.cp-pin.pin1').getAttribute('aria-pressed'),'true');
      assert((await page.locator('.cp-station:visible').innerText()).includes('万科城'));
      assert.equal(d.label>0,n!==2);
      if(n!==2)assert.deepEqual(d.chips,[true,true]);
    }
    await drag(-1200,800);
    assert((await draw()).gap<1);
    await click('[data-go="center"]');
    assert.deepEqual(await cam(),[1,0,0]);
    assert.equal(await page.locator('.cp-station:visible').count(),2);
    await page.click('#rawView');
    assert.equal((await draw()).label,0);
    await page.click('#targetView');
    assert((await draw()).label>6);
    console.log(engine,'charging camera, station focus, panel sizing, 2–3–1–2–3, raw/target PASS');
    const listRows=()=>page.locator('.cp-station:visible').allTextContents();
    await click('.cp-near-toggle:visible');
    const expanded=await listRows();
    assert.equal(expanded.length,4);
    assert.match(expanded[0],/A区西侧.*93\/126/);
    assert.match(expanded[1],/A2区.*交流 40\/62/);
    assert.match(expanded[2],/C区.*直流 12\/12/);
    await page.locator('.cp-station[data-go="stationPreview"]').first().click();
    assert.match(await page.locator('.journey:not([hidden]) .j-message').innerText(),/暂无该站详情/);
    assert.equal(await page.locator('.cp-pin').count(),2);
    await pose(1);
    assert.deepEqual(await listRows(),expanded);
    await click('.cp-near-toggle:visible');
    await click('.cp-pin.pin1');
    await click('.cp-near-toggle:visible');
    const focused=await listRows();
    assert.match(focused[0],/万科城/);
    assert.equal(focused.length,4);
    for(const n of [2,1,0,2]){
      await pose(n);
      assert.deepEqual(await listRows(),focused);
      assert.equal(await page.locator('.cp-grab').getAttribute('aria-expanded'),'true');
    }
    await click('.cp-grab');
    await page.waitForFunction(()=>document.querySelector('.cp-drawer').getAnimations().length===0);
    assert.deepEqual(await listRows(),focused.slice(0,1));
    const gap=await page.evaluate(()=> {
      const bounds=sel=>document.querySelector(sel).getBoundingClientRect();
      return bounds('.cp-list').bottom-bounds('.cp-station .cp-site-power').bottom;
    });
    assert(gap>=0,'single-screen price runs into home area '+gap);
    await click('.cp-chips [data-go="quickFilter:华为超充"]');
    const filtered=await listRows();
    assert.equal(filtered.length,1);
    assert.match(filtered[0],/C区.*12\/12/);
    assert.equal(await page.locator('.cp-pin[aria-pressed=true]').count(),0);
    console.log(engine,'E220 expanded rows, no fabricated station links, priority and filters PASS');
    await open('page=car&sample=location');
    const parked=await draw();
    assert(parked.vehicle>10);
    await click('[data-go="zoom:1"]');
    assert(Math.abs((await draw()).vehicle-parked.vehicle)<1);
    await drag(65,54);
    const storedCar=await cam();
    await pose(0);
    assert.deepEqual(await cam(),storedCar);
    await page.getByRole('button',{name:'定位',exact:true}).click();
    assert.deepEqual(await cam(),[1,0,0]);
    await pose(2);
    await click('[data-go="zoom:1"]');
    await page.getByRole('button',{name:'位置',exact:true}).click();
    assert.deepEqual(await cam(),[1,0,0]);
    console.log(engine,'parking camera, stable vehicle marker and offline recenter PASS');
    const nightPlan=async car=>{
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
      const current=await page.locator('.journey:not([hidden]) .cp-stage').evaluate(stage=>{
        const q=s=>stage.querySelector(s);
        const rect=el=>el.getBoundingClientRect();
        const map=rect(q('.cp-map'));
        const overlaps=(a,b)=>b.width && b.height && a.right>b.left+.25 && a.left+.25<b.right && a.bottom>b.top+.25 && a.top+.25<b.bottom;
        const obstacles=[...stage.querySelectorAll('.cp-tools,.cp-drawer,.cp-pin,.cp-place,.cp-parked,.cp-map>small')].map(rect);
        const labels=[...stage.querySelectorAll('.cp-diagram span')].filter(el=>getComputedStyle(el).visibility!=='hidden');
        const issues=[];
        for(const label of labels) {
          const box=rect(label);
          if(box.left<map.left || box.right>map.right || box.top<map.top || box.bottom>map.bottom ||
            obstacles.some(r=>overlaps(box,r))) issues.push(label.textContent);
          obstacles.push(box);
        }
        return { labels:labels.length, issues, land:getComputedStyle(q('.cp-diagram svg')).getPropertyValue('--land-0').trim(),
          image:getComputedStyle(q('.cp-base')).backgroundImage, vehicle:q('.cp-parked')?.offsetHeight,
          blocked:q('.cp-parked') && overlaps(rect(q('.cp-parked')),rect(q('.cp-place'))) };
      });
      assert.equal(current.land,'#202934');
      assert.equal(current.image,'none');
      assert(current.labels>1,JSON.stringify(current));
      assert.deepEqual(current.issues,[]);
      if(car) {
        assert.equal(current.vehicle,68);
        assert(!current.blocked);
      }
      const frame=await draw();
      assert(!frame.shifted && frame.label>6 && frame.gap<1,JSON.stringify(frame));
    };
    for(const car of [false,true]){
      await open((car?'page=car&sample=location':'page=service&sample=stationMap&stateId=map')+'&theme=dark');
      if(!car)await click('.cp-pin.pin1');
      await click('[data-go="zoom:1"]');
      await drag(-12,11);
      const prior=await cam();
      for(const n of [2,0,1,2]) {
        await pose(n);
        await nightPlan(car);
        assert.deepEqual(await cam(),prior);
        if (!car) {
          assert.equal(await page.locator('.cp-pin.pin1').getAttribute('aria-pressed'),'true');
          assert((await page.locator('.cp-station:visible').innerText()).includes('万科城'));
        }
      }
      await page.click('#rawView');
      assert.equal((await draw()).label,0);
      await page.click('#targetView');
      await nightPlan(car);
      await page.getByRole('button',{name:'定位',exact:true}).click();
      await nightPlan(car);
    }
    console.log(engine,'dark charging and parking, camera, label collision and raw/target PASS');
    await open('page=service&sample=chargeAlerts');
    const heading=()=>page.locator('.journey:not([hidden]) .hs-note-pack:last-child h3').first().evaluate(el=>{
      const top=el.closest('.j-flow').getBoundingClientRect().top,r=el.getBoundingClientRect();
      return [el.textContent,r.top-top];
    });
    for(const n of [1,0,1,2,1,0,2]){
      await pose(n);
      const [label,y]=await heading();
      assert.match(label,/充电/);
      assert(y>=-1 && y<160,'heading outside charging settings '+JSON.stringify([n,y]));
    }
    assert.deepEqual(errors,[]);
    console.log(engine,'charging reminder group follows dual, triple and single windows PASS');
  } finally {await b.close();}
})();
