// Lock the actual element with the pointer. The displayed columns and the two
// exported documents must agree with the live layout, including nested grids.
const fs=require('node:fs'),assert=require('node:assert/strict');
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const {devices}=require('../layout-rules');
const engine=process.env.ENGINE||'chromium';
const root=process.env.ROOT||'http://127.0.0.1:4174/';
const out=process.env.OUT||'output/playwright/pane-guides';
const cases=[
 ['low-booking','service&sample=booking&width=776&height=350','xt',2,'.j-vehicle img',2,[1],'art.variant'],
 ['low-travel','service&sample=travel&width=776&height=350','xt',2,'.j-pair .j-banner',2,[1],'art.guide'],
 ['low-travel-mini','service&sample=travel','purax',1,'.j-pair .j-banner',2,[2],'art.guide'],
 ['low-cover','discover&sample=storage&width=776&height=350','xt',2,'.o-cover img',2,[1],'art.feed'],
 ['low-title','discover&sample=storage&width=776&height=350','xt',2,'.o-paper h1',2,[2]],
 ['low-wheel','service&sample=config&stateId=rims&width=840&height=360','fold7',1,'.o-tiles img',2,[2],'art.rims'],
 ['mine-personal','mine','xt',1,'.mine-content .secondary-pane .settings-list:first-child .settings-item',2,[1]],
 ['mine-owner','mine','xt',1,'.mine-content .secondary-pane .settings-list:nth-child(2) .settings-item',2,[2]],
 ['mine-settings','mine','xt',1,'.mine-content .settings-list:last-child .settings-item',2,[1,2]],
 ['mine-groups','mine','xt',0,'.mine-content .settings-list:last-child .settings-item',3,[3]],
 ['mine-shortcut','mine','xt',0,'.mine-content .shortcuts button:last-child',3,[3]],
 ['mine-shortcut-dual','mine','xt',1,'.mine-content .shortcuts button',2,[2]],
 ['service-wide','service','xt',0,'.charging-card img',3,[1],'art.charge'],
 ['service-store','service','xt',0,'.store img',3,[2],'art.store'],
 ['service-plan','service','xt',0,'.maintenance .progress-track',3,[1,2]],
 ['service-overdue','service&vehicle=m6','xt',0,'.maintenance-note',3,[1,2]],
 ['service-tools','service','xt',0,'.service-grid button:last-child',3,[3]],
 ['service-dual','service','xt',1,'.store img',2,[2],'art.store'],
 ['service-guide','service','xt',1,'.service-grid button:last-child',2,[2]],
 ['wide-duo','service','duo',0,'.charging-card img',3,[1],'art.charge'],
 ['wide-android','service','tri',0,'.service-grid button:first-child',3,[3]],
 ['android-book','service','fold7',0,'.service-grid button:first-child',2,[2]],
 ['car-center','car','xt',0,'.control-rail .control',3,[2]],
 ['car-settings','car','xt',0,'.settings-list .settings-item',3,[3]],
 ['car-settings-pair','car&vehicle=m6','xt',1,'.settings-list .settings-item:nth-child(2)',2,[2]],
 ['rights','service&sample=showroom&stateId=v8','xt',0,'.o-details>img',3,[2],'art.benefits'],
 ['show-guide','service&sample=showroom&stateId=v8','xt',0,'.o-guides button',3,[3],'art.purchase-guide'],
 ['stores','service&sample=showroom&stateId=v8','xt',0,'.o-links [data-go=stores]',3,[3],'art.store'],
 ['show-cta','service&sample=showroom&stateId=v8','xt',0,'.o-ctas button',3,[1],'art.chrome'],
 ['show-head','service&sample=showroom&stateId=v8','xt',0,'.o-car button',3,[1],'art.showroom'],
 ['event-photo','discover&sample=event','xt',0,'.j-body>.j-banner',2,[1],'art.event-banner'],
 ['ota-photo','discover&sample=ota','xt',0,'.o-cover',2,[1],'art.feed'],
 ['article-photo','service&sample=guideArticle','xt',1,'.o-cover',2,[1],'art.feed'],
 ['map-illustration','service&sample=guideArticle','xt',0,'.o-prose>.o-diagram',2,[2],'art.diagram'],
 ['map-action','service&sample=guideArticle','duo',0,'.o-query',2,[2],'art.chrome'],
 ['ota-diagram','discover&sample=ota','xt',1,'.o-prose>.o-diagram',2,[2],'art.diagram'],
 ['poster','service&sample=m8Detail','xt',1,'.o-product>img',2,[1],'art.model-poster'],
 ['charging-notice','service&sample=chargeAlerts','xt',0,'.j-body>.hs-note-pack:last-child button',3,[3]],
 ['chapter','service&sample=intro','xt',1,'.j-body>.j-banner',2,[1],'art.lesson'],
 ['lesson-key','service&sample=window','xt',0,'.lesson-section figure img',2,[1],'art.lesson'],
 ['lesson-wait','service&sample=center','xt',1,'.lesson-loading',2,[1],'art.loading'],
 ['booking','service&sample=booking&stateId=m6-electric','xt',1,'.j-vehicle .j-car',2,[1],'art.variant'],
 ['pressure','car&sample=tires','xt',0,'.j-tires img',3,[2],'art.tyres'],
 ['air','car&sample=air','xt',1,'.j-cabin img',2,[1],'art.cockpit'],
 ['sentry','car&sample=sentry','xt',0,'.j-body>.j-banner',2,[1],'art.status-car'],
 ['plaza-six','discover&channel=2','xt',1,'.brand-cards button:nth-child(5)',6,[5],'art.brand'],
 ['plaza-three','discover&channel=2','xt',2,'.brand-cards button:nth-child(3)',3,[3],'art.brand'],
 ['edition','service&sample=edition','xt',1,'.o-editions button:nth-child(2)',2,[2],'art.variant'],
 ['manual-cover','service&sample=manual&guide=v8','xt',1,'.hs-manual>img',2,[1],'art.handbook'],
 ['manual','service&sample=manual','xt',0,'.j-grid [data-go="intro"]',2,[1],'art.lesson'],
 ['wheel','service&sample=config&stateId=rims','xt',0,'.o-tiles img',2,[2],'art.rims'],
 ['power-compact','car&sample=battery','purax',1,'.j-power img',2,[2],'art.status-car'],
 ['key-crest','car&sample=key','xt',1,'.key-cover img',2,[1],'art.digital-key'],
 ['subscription','select&sample=ads','xt',1,'.capture-ads img',2,[2],'art.subscription'],
 ['report-car','mine&sample=s9t','xt',1,'.rp-drive .j-banner',2,[2],'art.drive-report'],
 ['report-stats','mine&sample=s9t','xt',0,'.rp-stats .j-banner',3,[3],'art.drive-report'],
 ['report-feature','mine&sample=s9t','xt',0,'.rp-features button:last-child img',6,[6],'art.drive-feature'],
 ['offer-prize','select&sample=offers','xt',0,'.j-body>.j-banner',2,[1],'art.deals'],
 ['offer-gun','select&sample=offers','xt',1,'.cp-specials section:nth-child(2) img',2,[2],'art.specials'],
 ['credit-list','mine&sample=points','xt',0,'.cp-perk img',2,[1],'art.accessory'],
 ['credit-items','mine&sample=pointsGoods','xt',0,'.cp-reward:nth-child(2) img',3,[2],'art.accessory'],
 ['charge-index','service&sample=chargeGuide','xt',1,'.cp-story img',2,[1],'art.digest'],
 ['weekly-index','discover&sample=popular','xt',0,'.cp-story img',2,[1],'art.digest'],
 ['filtered-stores','service&sample=stores&stateId=aito','xt',0,'.j-parts>.j-card:nth-child(2) .hs-shop',2,[2]],
 ['mall-orders','mine&sample=mall','xt',0,'.cp-shipment-item img',3,[1],'art.shelf-order'],
 ['orders-s9','mine&sample=purchase','xt',0,'.j-body>.j-card:nth-child(2) .cp-auto img',3,[2],'art.order-car'],
 ['orders-v8','mine&sample=purchase','xt',1,'.j-body>.j-card:nth-child(1) .cp-auto img',2,[1],'art.order-car'],
 ['software','mine&sample=software','xt',0,'.j-body>.j-card:nth-child(2) .cp-item img',2,[2],'art.product'],
 ['ordered','mine&sample=purchaseDetail','xt',1,'.cp-auto img',2,[1],'art.order-car'],
 ['shop-channel','select&channel=2','xt',0,'.tab-panel:not([inert]) .products .product:nth-child(4)',4,[4],'art.product'],
 ['shop','select','xt',0,'.shop-banner img',2,[1],'art.shopping'],
 ['shop-rail','select','xt',0,'.product-rail button:nth-child(2)',3,[2],'art.exclusive'],
 ['shop-goods','select','xt',0,'.products .product:nth-child(3)',4,[3],'art.product'],
 ['controls','car&sample=controls&stateId=m6','xt',2,'.j-grid button[data-go^="append:泊车"]',4,[3]],
 ['profile-head','mine&sample=profile','xt',1,'.cp-photo img',2,[1],'art.avatar'],
 ['profile-body','mine&sample=profile','xt',0,'.cp-moment img.j-banner',2,[2],'art.feed'],
 ['favorites-body','mine&sample=favorites','xt',1,'.cp-moment img.j-banner',2,[1],'art.feed'],
 ['bulletins-cover','discover&sample=announcements','xt',0,'.o-cover img',2,[1],'art.bulletins'],
 ['bulletins-item','discover&sample=announcements','xt',1,'.o-news>img',2,[2],'art.bulletins'],
 ['brand-art','mine&sample=brands','xt',1,'.j-card:nth-of-type(2) .j-row img',0,[],'art.marque'],
 ['narrow','service','xt',2,'.charging-card img',0,[],'art.charge'],
];
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const b=await pw[engine].launch(process.env.TEST_PROXY?{proxy:{server:process.env.TEST_PROXY}}:{});
  const p=await b.newPage({viewport:{width:1560,height:1024},locale:'zh-CN',reducedMotion:'reduce'});
  p.setDefaultTimeout(process.env.TEST_PROXY?30000:7200);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()]);});
  const save=async id=>{
    const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#'+id)]);
    return fs.readFileSync(await dl.path(),'utf8');
  };
  try {
    for(const [name,path,model,pose,selector,columns,active,art] of cases) {
      if(process.env.ONLY && !new RegExp(process.env.ONLY).test(name))continue;
      const os=Object.keys(devices).find(k=>devices[k][model]);
      await p.goto(root+'os7.html?page='+path+'&os='+os+'&model='+model+'&pose='+pose+'&motion=reduce&inspect=true');
      await p.waitForFunction(()=>window.HimaBench?.snapshot().record);
      const el=p.locator((path.includes('sample=')?'.journey:not([hidden]) ':'.main-page:not([hidden]) ')+selector).first();
      await el.hover();
      await el.click();
      await p.waitForFunction(()=>document.querySelector('#pin').textContent==='解锁'&&document.querySelector('#badge').offsetWidth);
      const ui=await p.evaluate(()=>({
        columns:[...document.querySelectorAll('#measuredPanes:not([hidden]) span')].map(c=>+c.textContent),
        active:[...document.querySelectorAll('#measuredPanes:not([hidden]) span')].flatMap((c,i)=>c.dataset.active==='true'?[i+1]:[]),
        title:document.querySelector('#elementName').textContent,
        sizeClear:(()=>{
          const b=document.querySelector('#badge').getBoundingClientRect();
          const r=document.querySelector('#windowBox').getBoundingClientRect();
          return b.bottom<=r.top || b.left>=r.right;
        })(),
      }));
      await p.screenshot({path:out+'/'+engine+'-'+name+'.jpg',quality:89});
      const report=JSON.parse(await save('exportSpec'));
      const {pane,artwork}=report.selected;
      assert(ui.sizeClear,name+' measurement covers the page');
      assert.equal(ui.columns.length,columns,name+' '+JSON.stringify(ui));
      assert.deepEqual(ui.active,active,name+' '+JSON.stringify(ui));
      assert.deepEqual(pane?.columns||[],ui.columns,name);
      assert.deepEqual(pane?.active||[],ui.active,name);
      if(pane) {
        const net=active.reduce((sum,i)=>sum+pane.columns[i-1],0)+active.slice(1).reduce((sum,i)=>sum+pane.gaps[i-2],0);
        assert(Math.abs(net-pane.width)<.4,name+' '+JSON.stringify(pane));
        assert(report.rules.find(r=>r.id===report.selected.ruleId)?.bounds.some(b=>b.pane?.width===pane.width));
      }
      if(name.startsWith('low-')){
        assert.match(report.selected.how,/净高|封面/,name+' '+report.selected.how);
        assert(!/NaN|undefined/.test(report.selected.how),name);
      }
      if(name==='service-overdue'){
        assert.equal(report.selected.ruleId,'service.maintenance');
        assert.match(report.selected.how,/卡片 690 × [0-9.]+ vp，去预约 [0-9.]+ × [0-9.]+ vp/);
        assert.match(report.rules.find(r=>r.id==='service.maintenance').result,/净高 596\s*vp/);
        const current=await p.evaluate(()=>HimaBench.snapshot().comparison);
        assert.match(current.layout,/服务净宽 1043 vp。3 栏，每栏约 337，间距 16/);
        assert.match(current.retain,/保养状态/);
        assert.equal(report.comparison.layout,current.layout);
      }
      if(name==='car-settings') {
        assert.equal(report.selected.ruleId,'car.settings');
        assert.match(report.selected.how,/独立第三栏.*设置区 [0-9.]+ × [0-9.]+ vp，首项 [0-9.]+ × [0-9.]+ vp/);
        assert((await save('exportMd')).includes('余量均分给各行'));
      }
      if(name==='car-settings-pair') {
        assert.equal(report.selected.ruleId,'car.settings');
        assert.deepEqual(report.selected.rowWidths,[163,163]);
        assert.deepEqual(report.selected.rowActive,[2]);
        const rule=report.rules.find(r=>r.id==='car.settings');
        assert(JSON.stringify(rule).includes('M6 十项五行'));
        const doc=await save('exportMd');
        assert(doc.includes('格宽 163 / 163') && doc.includes('M6 十项五行'));
      }
      if(name==='show-guide' || name==='stores') {
        const guide=name==='show-guide';
        assert.equal(report.selected.ruleId,guide?'journey.offerGuide':'journey.offerStore');
        const md=await save('exportMd');
        assert(md.includes(guide?'26∶11':'右侧工具列表下方'));
        assert(!/NaN|undefined/.test(report.selected.how),name);
      }
      if(['article-photo','ota-photo','event-photo'].includes(name)){
        const note=artwork.measurement.sampleMask?.note;
        assert(note?.startsWith('仅样图 · '),name);
        const md=await save('exportMd');
        assert(md.includes(note),name+' missing mask in export');
      }
      if(name==='bulletins-item'){
        const {rowWidths:widths,rowGaps:gaps,rowActive}=report.selected;
        assert.equal(widths.length,2);
        assert.deepEqual(gaps,[14]);assert.deepEqual(rowActive,[1]);
        assert.ok(Math.abs(widths[0]+gaps[0]+widths[1]+32-pane.width)<.25);
        assert.equal(await p.locator('#tracks i').count(),2);
        const row=await p.locator('#rowDiagram:not([hidden]) span').allTextContents();
        assert.deepEqual(row,widths.map(String));
        const rule=report.rules.find(r=>r.id===report.selected.ruleId);
        assert(rule.bounds.some(b=>b.localRow?.widths.join()===widths.join() && b.localRow.active.join()==='1'));
        const doc=await save('exportMd');
        assert(doc.includes('行内实测  o-news · 格宽 '+widths.join(' / ')));
      }
      if(art) {
        assert.equal(artwork?.id,art,name);
        if(art==='art.loading'||art==='art.chrome') {
          assert.equal(artwork.count,0);
          assert.equal(artwork.measurement,null);
        } else assert(artwork.measurement?.slot[0]>0,name);
        assert.equal(await p.locator('#materialForSelection').getAttribute('data-art'),art);
      }
      if(name==='brand-art'){
        assert.match(report.selected.ruleId,/marque$/);
        assert.deepEqual(artwork.measurement.slot,[72,72]);
        assert.equal(artwork.measurement.croppedPercent,0);
        assert.match(artwork.strategy,/合计 5 份/);
        assert.deepEqual(report.artwork.fileBudget,{references:5,uniqueFiles:5});
        assert.match(await p.locator('#mediaCount').innerText(),/去重 5 份/);
        const md=await save('exportMd');
        assert(md.includes('art.marque') && md.includes('216 × 216') && md.includes('跨组件去重 5 份'));
        await p.click('#materialForSelection');
        await p.waitForFunction(()=>document.getElementById('mediaGuide').open &&
          document.querySelector('#artSource img')?.naturalWidth===216);
        assert.equal(await p.locator('#artList [aria-pressed=true] small').textContent(),'5 份');
        assert.match(await p.locator('#artCount').innerText(),/1 张 \/ 品牌/);
        assert.match(await p.locator('#artSource img').getAttribute('src'),/marque1\.webp/);
        await p.screenshot({path:out+'/'+engine+'-'+name+'-proof.jpg',quality:89});
      }
      if(name==='service-plan'||name==='rights') {
        const doc=await save('exportMd');
        assert(doc.includes('分栏实测  '+pane.container+' · 栏宽 '+pane.columns.join(' / ')));
      }
      console.log(engine,name,ui.columns.join('/'),ui.active.join('+'),ui.title);
    }
    assert.deepEqual(errors,[]);
  }catch(e){
    console.error(p.url(),errors.slice(0,4));
    await p.screenshot({path:out+'/'+engine+'-guide-error.jpg'});
    throw e;
  }finally{await b.close();}
})();
