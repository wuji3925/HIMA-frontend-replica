// Measure rendered image boxes. Uses the same active pane rules and the same
// object-fit projection as the guide. No user content or network operations.
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const windows = require('./review-windows.cjs').filter(c=>!process.env.VIEWS ||
  new RegExp(process.env.VIEWS).test(c.model+c.pose+(c.rotated?'R':c.edge||c.contentEdge?'B':c.fold||c.split||c.big?'X':'')));
const root = process.env.ROOT || 'http://127.0.0.1:4174/';
const out = process.env.OUT || 'output/playwright/artwork';
const engine = process.env.ENGINE || 'chromium';
const checklist = require('./artwork-scenes.cjs');
async function images(c) {
  const $ = id => document.getElementById(id);
  Object.assign(BenchHost.cfg, {os:c.os, model:c.model, pose:c.pose, basis:'engineering'});
  for (const k of ['width','height','fold','split']) $(k).value = c[k] ?? (k === 'fold' ? 'none' : 1);
  $('bigText').checked = !!c.big;
  BenchHost.refresh();
  await new Promise(done => requestAnimationFrame(done));
  // Some initially hidden images are lazy-loaded when a wider posture is activated.
  const loaded = [...document.images].filter(img => img.offsetWidth && !img.complete);
  await Promise.all(loaded.map(img => {img.loading='eager';return img.decode().catch(()=>{});}));
  // img dimensions alone can look correct while WebKit clips the artwork
  // to the *previous* button height after the width changes.
  const tiles=document.querySelectorAll([
    '.main-page:not([hidden]) .tab-panel:not([inert]) .brand-cards img',
    '.journey[data-journey=manual]:not([hidden]) details .j-grid button img',
    '.journey:not([hidden]) .o-guides button img',
    '.journey:not([hidden]) .o-tiles button img,.journey:not([hidden]) .category-results .product img',
    '.journey:not([hidden]) .o-editions button img,.journey:not([hidden]) .o-series button img',
    '.main-page:not([hidden]) .tab-panel:not([inert]) .product-rail button img',
    '.journey[data-journey=pointsGoods]:not([hidden]) .j-parts>button img',
  ].join(','));
  for(const img of tiles) {
    if(!img.offsetWidth)continue;
    const btn=img.closest('button'), outer=btn.getBoundingClientRect(), pic=img.getBoundingClientRect();
    const label=c.model+'@'+c.width+'×'+c.height+' '+(img.alt||img.getAttribute('src'));
    if(btn.closest('.o-guides') && Math.abs(pic.width-outer.width)>1)
      throw Error(label+' incomplete guide width '+[pic.width,outer.width]);
    if (btn.scrollHeight>btn.clientHeight+2)throw Error(label+' cropped caption '+[btn.scrollHeight,btn.clientHeight,pic.width,pic.height,outer.width,outer.height]);
    const over=Math.max(outer.top-pic.top,pic.bottom-outer.bottom,outer.left-pic.left,pic.right-outer.right);
    if(over>1) throw Error(label+' outside button '+over);
    const grid=btn.parentElement, bottom=grid.getBoundingClientRect().bottom;
    if (pic.bottom>bottom+1) throw Error(label+' outside grid '+(pic.bottom-bottom));
    for (const peer of grid.children) {
      if (peer===btn) continue;
      const b=peer.getBoundingClientRect();
      if (Math.min(pic.right,b.right)-Math.max(pic.left,b.left)>1 &&
          Math.min(pic.bottom,b.bottom)-Math.max(pic.top,b.top)>1) throw Error(label+' overlaps another card');
    }
  }
  const shot = HimaBench.snapshot();
  if(shot.record.pageId==='car' && shot.record.stateId==='0') {
    // contain describes the replaced content inside the img, not its clipped ancestors.
    const box=document.querySelector('.car-page[data-scenery=horizon] .car-model');
    const photo=box?.querySelector('img');
    if(!photo?.naturalWidth || !photo.offsetWidth)throw Error('Missing active vehicle image');
    const outer=box.getBoundingClientRect(), pic=photo.getBoundingClientRect();
    const aspect=photo.naturalWidth/photo.naturalHeight;
    const w=Math.min(outer.width,outer.height*aspect);
    const dx=pic.left-outer.left-(outer.width-pic.width)/2;
    const dy=pic.top-outer.top-(outer.height-pic.height)/2;
    if(Math.max(Math.abs(pic.width-w),Math.abs(pic.height-w/aspect),Math.abs(dx),Math.abs(dy))>1)
      throw Error(c.model+' vehicle crop '+JSON.stringify({pic,outer}));
  }
  const L=BenchHost.layout();
  const photo=document.querySelector('.journey:not([hidden]) .cp-moment img.j-banner');
  if(['profile','myPosts'].includes(shot.record.pageId) && (
    !photo?.src.endsWith('/street-photo.jpg') || photo.naturalWidth!==807 || photo.naturalHeight!==605 ||
    Math.abs(photo.offsetWidth/photo.offsetHeight-4/3)>.015)) throw Error('Profile photo includes page margin or is stretched');
  if(shot.record.pageId==='select' && shot.record.stateId==='0' && L.pairContent) {
    const shop=document.querySelector('.select-page .shop-content');
    const width=shop.querySelector('.products').clientWidth;
    if(Math.abs(width-L.shopWidth)>1)throw Error(c.model+' shelf '+width+' expected '+L.shopWidth);
    const h=shop.querySelector('.shop-banner img').offsetHeight;
    for(const btn of shop.querySelectorAll('.product-rail button')){
      if(Math.abs(h-btn.offsetHeight)>1)throw Error(c.model+' poster and square card tops differ');
    }
    if(!c.big && L.navigation==='bottom' && L.products===4 &&
       L.shopWidth>4*HimaLayout.limits.cards.products+3*L.gap) {
      const nav=document.querySelector('#screen>.bottom-nav').getBoundingClientRect();
      const gap=nav.top-shop.querySelector('.product').getBoundingClientRect().bottom;
      if (gap<0) throw Error(c.model+' dock overlaps product price by '+(-gap));
    }
  }
  if(shot.record.pageId==='select' && shot.record.stateId!=='0') {
    const channel=document.querySelector('.select-page .tab-panel:not([inert]) .shop-section');
    const skus=channel.querySelectorAll('.product');
    const ads=channel.querySelector('[data-product-id=ads] img');
    if(!ads?.src.endsWith('/journeys/product-ads.jpg'))throw Error('unrelated ADS image');
    if(L.pairContent) {
      const w=channel.querySelector('.products').clientWidth;
      if(Math.abs(w-L.rackWidth)>1)throw Error(c.model+' rack '+w+' expected '+L.rackWidth);
      const min=HimaLayout.limits.cards.products*4+3*L.gap;
      if(!c.big && L.products===4 && L.rackWidth>min) {
        const frame=document.querySelector('#frame').getBoundingClientRect();
        const end=L.navigation==='bottom' ? document.querySelector('#screen>.bottom-nav').getBoundingClientRect().top :
          frame.bottom-(frame.width/L.paneW)*L.bottom;
        const last=Math.max(...[...skus].map(s=>s.querySelector('span').getBoundingClientRect().bottom));
        if(end<last-1)throw Error(c.model+' shelf price overlap '+(last-end));
      }
    }
  }
  return {route:shot.record.pageId + '/' + shot.record.stateId, active:HimaArt.handoff().active};
}
(async () => {
  const browser = await pw[engine].launch();
  const errors = [], rows = [], issues = [];
  try {
    const p = await browser.newPage({viewport:{width:1500,height:1000}, reducedMotion:'reduce'});
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{if(r.status() >= 400) errors.push([r.status(),r.url()]);});
    await p.goto(root+'os7.html?motion=reduce');
    const scenes=checklist(await p.evaluate(()=>HimaBench.ledger));
    for (const scene of scenes) {
      if (process.env.ONLY && !new RegExp(process.env.ONLY).test(scene)) continue;
      const [page,key,stateId] = scene.split('/');
      const primary = /^\d+$/.test(key);
      const params=checklist.query(scene);
      await p.goto(root+'os7.html?'+params);
      await p.waitForFunction(()=>window.HimaBench?.snapshot().record);
      if(key==='product')await p.locator('.replica-route[data-item="'+stateId+'"]').waitFor();
      const id = primary ? scene : key==='product' ? 'product/default' : key+'/'+(stateId||'default');
      const slots=[];
      for (const c of windows) {
        const {route,active} = await p.evaluate(images,c);
        assert.equal(route,id);
        slots.push(active);
        if (scene==='mine/brands') {
          const marks=active.find(a=>a.id==='art.marque')?.items||[];
          assert.equal(marks.length,5,scene+' '+c.model);
          marks.forEach(({asset,measurement:m},index)=>{
            assert.equal(asset,'assets/journeys/marque'+index+'.webp');
            assert.deepEqual(m.source,[216,216]);
            assert.deepEqual(m.slot,[72,72]);
            assert.equal(m.croppedPercent,0);
          });
        }
        for (const {id:art,items} of active) {
          for (const {asset,measurement:m} of items) {
            if (asset && art==='art.other') issues.push([scene,c.model,art,asset,'unclassified']);
            if (asset && !m) issues.push([scene,c.model,art,asset,'undecoded']);
            if (m && /\/(?:event|1744|2476|storage-cover|shop-gun10-cable|shop-gun10-detail|shop-music-detail)\.webp$/.test(asset) &&
                (!m.sampleMask?.note.startsWith('仅样图 · ') || (m.sampleMask.clipPath==='none' && m.sampleMask.maskImage==='none')))
              issues.push([scene,c.model,art,asset,'sample mask missing']);
            if (m?.stretched) issues.push([scene,c.model,art,asset,'stretched',m.slot]);
            if (m && ['art.diagram','art.event-banner','art.purchase-guide','art.digest','art.shelf-order','art.specials','art.mini','art.strip','art.order-car','art.product','art.brand','art.quick'].includes(art) &&
                Math.abs(m.slot[0]/m.slot[1]*m.source[1]/m.source[0]-1)>.075)
              issues.push([scene,c.model,art,asset,'unexpected letterbox',m.slot]);
            if(m && m.viewport && (m.viewport.exposed<0 || m.viewport.exposed>100 ||
                m.viewport.inScrollport<m.viewport.exposed ||
                Math.abs(m.viewport.inScrollport-m.viewport.underAction-m.viewport.underNavigation-m.viewport.exposed)>.16 ||
                (m.viewport.underAction+m.viewport.underNavigation && !m.viewport.occlusion)))
              issues.push([scene,c.model,art,asset,'viewport',m.viewport]);
            if (m && ['art.diagram','art.purchase-guide','art.event-banner','art.showroom','art.benefits','art.store','art.bulletins','art.drive-feature','art.drive-report','art.deals','art.specials','art.digest','art.shelf-order','art.discover','art.rims','art.order-car','art.product','art.gallery','art.vehicle','art.brand','art.trial','art.quick','art.charge','art.tyres','art.seating','art.cockpit','art.cooler','art.lesson','art.status-car'].includes(art) &&
                m.croppedPercent>2) issues.push([scene,c.model,art,asset,'cropped',m.croppedPercent]);
          }
        }
      }
      rows.push({scene,slots});
      if(rows.length%20===0) console.log(engine,rows.length,scene,issues.length,'issues');
    }
  } finally {await browser.close();}
  fs.mkdirSync(out,{recursive:true});
  fs.writeFileSync(out+'/'+engine+'-artwork.json',JSON.stringify({windows,rows,errors,issues}));
  console.log(engine,rows.length,'scenes ×',windows.length,'windows.',issues.length,'issues.',errors.length,'errors',errors.slice(0,3));
  if (issues.length) console.log(issues.slice(0,5));
  if (errors.length || issues.length) process.exitCode = 1;
})();
