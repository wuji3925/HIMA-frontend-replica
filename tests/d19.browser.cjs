// The references establish visible endpoints and navigation order. No live requests or account data.
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const engine = process.env.ENGINE || 'chromium';
const root = process.env.ROOT || 'http://127.0.0.1:4174/';
const out = process.env.OUT || 'output/playwright/d19';
fs.mkdirSync(out,{recursive:true});
(async()=>{
  const browser = await pw[engine].launch(process.env.TEST_PROXY ? {proxy:{server:process.env.TEST_PROXY}} : {});
  const p = await browser.newPage({viewport:{width:1540,height:1030},reducedMotion:'reduce'});
  const errors = [];
  p.setDefaultTimeout(process.env.TEST_PROXY ? 30000 : 7000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push([r.url(),r.status()]);});
  p.on('request',r=>{if(r.method()!=='GET')errors.push(r.method());});
  const active = '.journey:not([hidden]) ';
  const el = q => p.locator(active+q).first();
  const at = async (key, proof) => {
    await p.waitForFunction(([key,proof])=>{
      const v=HimaBench.snapshot(),r=v.record;
      return r && (r.pageId+'/'+r.stateId===key || r.pageId===key) &&
        (!proof || r.evidenceId?.includes(proof) && document.querySelector('#assessmentInfo').textContent.includes(proof));
    },[key,proof]).catch(async err=>{
      const v=await p.evaluate(()=>HimaBench.snapshot());
      throw Error([key,proof,v.record?.pageId,v.record?.stateId,v.record?.evidenceId,v.observedRoute,err.message].join(' / '));
    });
  };
  const load=async q=>{await p.goto(root+'os7.html?motion=reduce&'+q);await p.waitForFunction(()=>!!window.HimaBench?.snapshot().record);};
  const go=async (action,...expected)=>{await el('[data-go="'+action+'"]').click();if(expected.length)await at(...expected);};
  const pic=async tag=>{
    await p.evaluate(()=>Promise.all([...document.querySelectorAll('#screen img')].filter(i=>i.offsetWidth&&i.loading!=='lazy').map(i=>i.decode().catch(()=>{}))));
    await p.screenshot({path:out+'/'+engine+'-d19-'+tag+'.png',clip:await p.locator('#windowBox').boundingBox()});
  };
  const snap=()=>p.evaluate(()=>HimaBench.snapshot());
  const os=async (platform,model)=>{
    await p.click('#platforms [data-os='+platform+']');
    await p.selectOption('#device',model);
    await p.waitForFunction(([os,model])=>BenchHost.cfg.os===os && BenchHost.cfg.model===model,[platform,model]);
  };
  const fit=async selector=>{
    const rect=await p.locator(selector).first().boundingBox();
    const inPane=await p.locator('#screen').boundingBox();
    assert.ok(rect&&rect.width>0&&rect.height>0&&rect.x>=inPane.x-1&&rect.y>=inPane.y-1&&
      rect.x+rect.width<=inPane.x+inPane.width+1&&rect.y+rect.height<=inPane.y+inPane.height+1,selector+' outside viewport');
  };
  try {
    await load('page=car&vehicle=m6&model=xt&pose=2');
    await at('car');
    const rail=p.locator('.car-page .control-rail');
    const railOrder=()=>rail.locator('button:not([hidden])').evaluateAll(nodes=>nodes.map(b=>b.ariaLabel));
    const swipe=async(direction=-1)=>{
      const box=await rail.boundingBox(),y=box.y+box.height*.45;
      const x=box.x+box.width*(direction<0?.89:.11);
      await p.mouse.move(x,y);await p.mouse.down();
      await p.mouse.move(x+direction*box.width*.77,y,{steps:9});
      await p.mouse.up();
    };
    const order=['车锁','后备箱','车窗','闪灯鸣笛','远程启动','近车启动','遮阳帘','立即备车','更多'];
    assert.deepEqual(await railOrder(),order);
    assert.ok(await p.locator('.range-fuel').isVisible());
    await swipe();await swipe();
    await fit('[data-edit-controls]');
    await pic('more');
    await p.click('[data-edit-controls]');await at('controls/m6','D19-E1000');
    assert.equal(await p.locator(active+'[data-reorder]').count(),8);
    await pic('controls');
    await go('remove:0');
    await p.click('#foldToggle');await p.waitForFunction(()=>BenchHost.cfg.pose===1);
    await p.click('#foldToggle');await p.waitForFunction(()=>BenchHost.cfg.pose===0);
    await at('controls/m6','D19-E1000');
    assert.equal(await p.locator(active+'[data-reorder]').count(),7);
    await p.click('#rawView');await pic('controls-raw');await p.click('#targetView');
    await go('back','car');
    assert.deepEqual(await railOrder(),order);
    await fit('[data-edit-controls]');
    await p.click('[data-edit-controls]');await at('controls/m6');
    await el('[data-reorder="0"]').press('Alt+ArrowRight');
    await go('remove:2');
    await go('append:空调');
    await os('ios','duo');
    await os('android','fold7');
    await at('controls/m6');
    assert.match(await el('[data-reorder="0"]').innerText(),/后备箱/);
    await go('save','car');
    const changed=['后备箱','车锁',...order.slice(3,-1),'空调','更多'];
    assert.deepEqual(await railOrder(),changed);
    const choose=async name=>{
      await p.click('.garage-trigger');
      await p.locator('.vehicle-option').filter({hasText:name}).first().click();
    };
    await choose('Max+');
    const other=await railOrder();
    assert.equal(other.length,10);
    assert.ok(other.includes('前备箱')&&other.includes('充电口')&&!other.includes('空调'));
    assert.ok(!await p.locator('.range-fuel').isVisible());
    await choose('M6');
    assert.deepEqual(await railOrder(),changed);
    await p.click('[data-edit-controls]');await at('controls/m6');
    await p.reload();await at('controls/m6','D19-E1000');
    assert.equal(await p.locator(active+'[data-reorder]').count(),8);
    console.log(engine,'M6 swipe → more → cancel, fold, vehicle-specific order, reload PASS');
    await load('page=car&vehicle=ultra');
    await at('car','D19-E621');
    assert.equal(await p.innerText('.range strong'),'--');
    assert.equal(await p.textContent('.compact-alert'),'3项');
    assert.equal(await p.innerText('.range small'),'CLTC');
    assert.equal(await p.locator('.car-model>img').evaluate(i=>getComputedStyle(i).mixBlendMode),'normal');
    await pic('621');
    await choose('M6');
    await at('car','D19-E1');
    await p.click('[data-main=service]');
    await at('service','D19-E45');
    assert.equal(new URL(p.url()).searchParams.get('vehicle'),'m6');
    await p.reload();
    await at('service','D19-E45');
    assert.ok(await p.locator('.maintenance.overdue').isVisible());
    await pic('45');
    await p.click('[data-main=car]');
    await at('car','D19-E1');
    assert.equal(await p.innerText('.range small'),'--');
    await pic('1');
    await load('page=service&os=harmony&model=pura70');
    await p.locator('.service-content .store strong').click();
    await at('stores/default','D19-E859');
    await pic('859');
    await go('storeType','storeType','D19-E861');
    await pic('861');
    await go('option:1','stores/users','D19-E862');
    await go('storeBrand','storeBrand','D19-E865');
    await go('option:5','stores/aito-users','D19-E866');
    await go('storeType','storeType','D19-E867');
    await go('option:2','stores/aito','D19-E868');
    await pic('868');
    await go('trial:4','drive/new-m7','D19-E870');
    assert.match((await snap()).observedRoute,/D19-E870/);
    await pic('870');
    const tel=el('input[type=tel]');
    await tel.fill('13000000000');
    await go('models','models/new-m7','D19-E872');
    const grip=el('.hs-grip');
    const r=await grip.boundingBox();
    await p.mouse.move(r.x+r.width/2,r.y+r.height/2);
    await p.mouse.down();
    await p.mouse.move(r.x+r.width/2,r.y-124,{steps:10});
    await p.mouse.up();
    await at('models/new-m7','D19-E873');
    assert.equal(new URL(p.url()).searchParams.get('sheet'),'full');
    await pic('873');
    await go('seriesR:6','models/trial-m6','D19-E874');
    await go('model:6','drive/trial-m6','D19-E875');
    assert.match((await snap()).observedRoute,/D19-E875/);
    for (const pair of [['android','fold7'],['ios','duo'],['harmony','xt']]) {
      await os(...pair);
      for (let i=0;i<2;i++) {
        await p.locator('#foldToggle').click();
        await at('drive/trial-m6','D19-E875');
        assert.equal(await tel.inputValue(),'13000000000');
        assert.match(await el('.j-body').textContent(),/深圳龙岗万国城/);
        await fit(active+'.j-foot .j-primary');
        await pic('875-'+pair[1]+'-'+i);
      }
    }
    await go('nearby','nearby/default','D19-E876');
    await go('allStores','nearby/all','D19-E877');
    await go('back','drive/trial-m6');
    assert.equal(await tel.inputValue(),'13000000000');
    assert.ok(!p.url().includes('13000000000'));
    assert.equal(new URL(p.url()).searchParams.get('fromStore'),'1');
    await p.reload();
    await at('drive/trial-m6','D19-E875');
    assert.equal(await tel.inputValue(),'');
    assert.match(await el('.j-body').textContent(),/深圳龙岗万国城/);
    await el('[data-route-back]').click();
    await at('stores/aito','D19-E880');
    assert.match(await el('.hs-filter').textContent(),/问界.*体验中心/);
    console.log(engine,'stores → filters → drive → drag → M6 → fold → provinces → refresh → stores PASS');
    await load('page=service&sample=drive&os=android&model=fold7');
    await go('models','models/default','D19-E18');
    await grip.press('ArrowUp');
    await at('models/default','D19-E19');
    await go('seriesR:2','models/r7','D19-E20');
    await go('model:2','drive/r7');
    assert.equal(await el('.j-body').locator('.trial-art').count(),0);
    assert.ok((await snap()).record.gaps.includes('缺截图'));
    await go('models','models/r7');
    await go('model:1','drive/r7','D19-E21');
    await go('nearby','nearby/default','D19-E22');
    await go('allStores','nearby/all','D19-E24');
    for (const [variant,number] of [['default',616],['ultra',625],['max',639]]) {
      await load('page=car&sample=alerts&stateId='+variant);
      await at('alerts/'+variant,'D19-E'+number);
      await pic(number);
    }
    for (const [id,proof,price] of [['bill',777,'25.44'],['billSummary',780,'31.68']]) {
      await load('page=mine&sample='+id);
      await at(id,'D19-E'+proof);
      assert.ok((await el('.j-body').textContent()).includes(price));
      assert.ok(!(await snap()).record.gaps.includes('缺截图'));
    }
    console.log(engine,'year-specific artwork, 3 alert states and both charging receipts PASS');
    for (const [id,ref,images] of [['charger','D19-E927',2],['tent','D19-E192',1],['mate-x8','D19-E192',2],['charging-gun','D19-E201',3]]) {
      await load('page=select&os=harmony&model=pura70');
      await p.locator('.products[data-evidence] [data-product-id="'+id+'"]').first().click();
      await at('product',ref);
      await pic(id);
      const gallery=p.locator('.replica-gallery');
      assert.equal(await gallery.locator('img[data-product-owner="'+id+'"]').count(),images);
      if (images>1) {
        await gallery.evaluate(g=>g.scrollLeft=g.scrollWidth);
        await p.waitForFunction(()=>document.querySelector('.replica-gallery-dots .active:last-child'));
      }
      if (id==='charging-gun') {
        await p.click('.product-more');
        await at('product','D19-E202');
        await pic('202');
        await p.keyboard.press('Escape');
        await at('product',ref);
      }
      if (['charger','mate-x8','charging-gun'].includes(id)) {
        await p.click('.replica-product-info [data-service]');
        await at('product',id==='mate-x8'?'D19-E196':id==='charger'?'D19-E928':'D19-E204');
        assert.deepEqual(await p.evaluate(()=>HimaArt.handoff().active.map(a=>a.id)),['art.chrome']);
        await pic(id+'-terms');
        await p.click('.replica-spec-close');
      }
      await p.click('.replica-purchase [data-spec]');
      if(id==='mate-x8') await at('product','D19-E198');
      await p.click('.replica-spec [aria-label=增加数量]');
      assert.ok(await p.evaluate(()=>HimaArt.handoff().active.some(a=>a.id==='art.product')));
      await pic(id+'-sku');
      await os('android','fold7');
      await os('ios','duo');
      const qty=p.locator('.replica-spec output');
      assert.equal(await qty.textContent(),'2');
      await pic(id+'-duo');
      await p.click('.replica-spec-close');
      await at('product',ref);
      if (images>1) await p.waitForFunction(()=>document.querySelector('.replica-gallery-dots .active:last-child'));
    }
    await load('page=select&os=harmony&model=pura70');
    await p.click('.select-page [data-category]');
    await at('shopCatalog/default','D19-E909');
    await pic('909');
    const category=el('.category-body nav button.active');
    await el('[data-shelf=software]').click();
    await at('shopCatalog/software','D19-E918');
    assert.equal(await category.textContent(),'软件服务');
    await p.click('#rawView');
    assert.equal(await category.textContent(),'新车必备');
    await p.click('#targetView');
    assert.equal(await category.textContent(),'软件服务');
    await pic('918');
    await el('[data-product-id=music-year]').click();
    await at('product','D19-E919');
    await pic('919');
    await p.click('.replica-route:not([hidden]) [data-route-back]');
    await at('shopCatalog/software','D19-E918');
    assert.equal(await category.textContent(),'软件服务');
    await el('[data-shelf=energy]').click();
    await at('shopCatalog/energy','D19-E926');
    assert.deepEqual(await el('.category-results .products').locator('.product>span').allTextContents(),
      ['¥3800','¥1280','¥1399¥1580','¥650','¥168','¥198']);
    await pic('926');
    await os('android','fold7');
    await at('shopCatalog/energy','D19-E926');
    await os('ios','duo');
    await at('shopCatalog/energy','D19-E926');
    await p.reload();
    await at('shopCatalog/energy','D19-E926');
    assert.equal(await category.textContent(),'充电补能');
    await pic('926-duo');
    await el('[data-product-id=gun10]').click();
    await at('product','D19-E931');
    assert.match(await p.locator('.replica-product-info h1').textContent(),/10米套装/);
    await pic('931-duo');
    await p.click('.replica-product-info [data-service]');
    await at('product','D19-E934');
    await p.click('.replica-spec-close');
    await p.click('.replica-route:not([hidden]) [data-route-back]');
    await at('shopCatalog/energy','D19-E926');
    await el('[data-product-id=charging-gun]').click();
    await at('product','D19-E201');
    assert.doesNotMatch(await p.locator('.replica-product-info h1').textContent(),/10米套装/);
    await p.click('.replica-route:not([hidden]) [data-route-back]');
    await at('shopCatalog/energy','D19-E926');
    await el('[data-product-id=observed-socket]').click();
    await el('.j-message').waitFor();
    await at('shopCatalog/energy','D19-E926');
    await el('.category-title [data-back]').click();
    await at('select/0');
    console.log(engine,'category, two distinct charging guns, music, return, reload and empty evidence guard PASS');
    assert.deepEqual(errors,[]);
    console.log(engine,'product ownership, details, services, quantity across systems PASS');
  } finally {await browser.close();}
})();
