// Re-open every ledger state, run the same live DOM across form factors. SHOTS=1 writes local-only captures.
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core'),
  fs = require('node:fs');
const engine = process.env.ENGINE || 'chromium',
  out = process.env.OUT || 'output/playwright/owner20',
  base = process.env.ROOT || 'http://127.0.0.1:4197/';
const shots = process.env.SHOTS === '1';
const foldedGallery = process.env.WIDE_SHOTS === '1' && engine === 'chromium';
const cases = require('./review-windows.cjs');
const rows = [],
  errors = [];
async function check({ c, key }) {
  const $ = (s) => document.querySelector(s),
    f = $('#frame');
  Object.assign(BenchHost.cfg, { os: c.os, model: c.model, pose: c.pose, basis: 'engineering' });
  for (const k of ['width', 'height', 'fold', 'split']) $('#' + k).value = c[k] ?? (k === 'fold' ? 'none' : 1);
  $('#bigText').checked = !!c.big;
  $('#ime').checked = !!c.big && !$('#imeRow').hidden;
  if (document.body.dataset.theme !== (c.big ? 'dark' : 'light'))
    $('[data-setting=theme] [data-value=' + (c.big ? 'dark' : 'light') + ']').click();
  BenchHost.refresh();
  const st = HimaBench.snapshot(),
    L = BenchHost.layout(),
    r = $('.journey:not([hidden])') || $('.main-page:not([hidden])'),
    issues = [];
  const flow = r.querySelector('.j-flow'),
    pair = r.querySelector('.j-pair,.cp-receipt,.j-parts');
  if (st.record?.pageId + '-' + st.record?.stateId !== key)
    issues.push('route ' + st.record?.pageId + '-' + st.record?.stateId);
  if (L.axis!=='none') {
    const side=L.axis==='right'?'paddingLeft':'paddingRight';
    for(const bar of r.querySelectorAll('.replica-route-bar,.title-bar,.category-title')) {
      if (bar.offsetWidth && parseFloat(getComputedStyle(bar)[side])<L.titleEdge) issues.push('title corner');
    }
  }
  if (flow && (!st.comparison || !st.component)) issues.push('no contract');
  if (
    c.fold === 'book' &&
    (L.activePane.width !== 352 || L.platform[0] !== 'Medium' || L.paneClass[0] !== 'Compact')
  )
    issues.push('class');
  if(pair && st.record.pageId==='travel' && L.low){
    // The low-window form flattens the wrapper. Its painted parent owns the
    // two tracks, used by the lead only on single-column windows.
    const grid=pair.closest('.j-body'), card=pair.querySelector('.j-card').getBoundingClientRect();
    const tabs=grid.querySelector(':scope>.j-grid').getBoundingClientRect();
    const art=pair.querySelector('.j-banner').getBoundingClientRect();
    if(getComputedStyle(grid).gridTemplateColumns.split(' ').length!==2 ||
       (st.component.dual ? card.left<Math.max(tabs.right,art.right)-1 || art.top<tabs.bottom-1 :
         card.top<Math.max(tabs.bottom,art.bottom)-1 || tabs.right>art.left+1))
      issues.push('travel image and address tracks');
  } else if (pair && getComputedStyle(pair).gridTemplateColumns.split(' ').length !==
      (st.component.columns ?? (st.component.dual ? 2 : 1))) issues.push('columns');
  if (st.component?.composition) {
    const t=st.component.composition;
    const target=r.querySelector(({climate:'.j-pair',battery:'.j-pair',illustrated:'.lesson-section',maintenance:'.j-parts',tariffGrid:'.j-card',helpGrid:'.j-grid',readings:'.j-card',tires:'.j-tires',questions:'.j-grid',posters:'.o-product',stores:'.j-parts',
      featureReader:'.o-reader',bulletins:'.o-reader',charger:'.cc-strip',merchandise:'.j-parts',rewardsGrid:'.j-parts'})[t]||'.j-body');
    const tracks=getComputedStyle(target).gridTemplateColumns;
    if ((tracks==='none'?1:tracks.split(' ').length)!==st.component.columns) issues.push('composition '+t);
    if(t==='book' && st.component.dual) {
      const cover=target.querySelector('.hs-manual'), listing=cover.nextElementSibling;
      const image=cover.querySelector('img');
      const cap=flow.clientHeight-32-L.bottom;
      const expected=Math.min(cap,listing.offsetHeight);
      if(!L.low && Math.abs(cover.offsetHeight-expected)>1)
        issues.push('handbook cover '+cover.offsetHeight+' / '+expected+' from '+flow.clientHeight+' - '+L.bottom);
      if((getComputedStyle(cover).position==='sticky')===L.low)issues.push('handbook dock');
      if(cover.scrollHeight>cover.clientHeight+1 || cover.scrollWidth>cover.clientWidth+1)
        issues.push('handbook controls clipped');
      if(image.naturalWidth && Math.abs(image.offsetHeight-image.offsetWidth*image.naturalHeight/image.naturalWidth)>1)
        issues.push('handbook vehicle stretched');
    }
    if(t==='featureReader') {
      const prose=r.querySelector('.o-prose'),guide=st.component.pageId==='guideArticle';
      const figures=[...prose.querySelectorAll('.o-diagram')];
      if(figures.length!==(guide?1:2)) issues.push('wrong diagram count');
      if(figures.some(el=>Math.abs(el.offsetHeight*1076/514-el.offsetWidth)>2))issues.push('diagram ratio');
      if(guide){
        const [entry,home,pay]=prose.querySelectorAll('.o-query');
        const sameRow=getComputedStyle(prose).display==='grid';
        if(st.component.inlineLookup!==sameRow)issues.push('lookup layout');
        if(sameRow && entry.getBoundingClientRect().left<figures[0].getBoundingClientRect().right)
          issues.push('covering the map');
        if(!c.big && !c.split && !c.fold && !c.rotated && st.component.dual && flow.clientHeight>=560) {
          for(const cta of [entry,home,pay]){
            const y=cta.getBoundingClientRect(), viewport=flow.getBoundingClientRect();
            if(y.bottom>viewport.bottom-2 || y.top<viewport.top || cta.offsetHeight<39)
              issues.push('lookup CTA '+cta.dataset.go);
          }
        }
      }
    }
    if(t==='charger') {
      const posters=[...target.querySelectorAll('img')].filter(img=>getComputedStyle(img).visibility!=='hidden');
      if(posters.length!==st.component.columns)issues.push('poster count');
      for(const img of posters){
        const panel=img.getBoundingClientRect(), page=img.closest('.cc-viewport').getBoundingClientRect();
        if(panel.bottom>page.bottom+1 || panel.left<page.left-1 || panel.right>page.right+1)
          issues.push('poster outside its own row');
      }
    }
    if(t==='illustrated') for (const row of r.querySelectorAll('.lesson-section')) {
      const figure=row.querySelector('figure').getBoundingClientRect();
      const text=row.querySelector('.lesson-detail').getBoundingClientRect();
      if(st.component.dual ? text.left<figure.right-1 : text.top<figure.bottom-1)issues.push('diagram collision');
    }
    if (t==='booking' && st.component.dual) {
      const car=target.querySelector('.j-card').getBoundingClientRect();
      const store=target.querySelector('[data-go=stores]').getBoundingClientRect();
      if(L.low) {
        const types=target.querySelector('.j-card:has(.j-grid)').getBoundingClientRect();
        const footer=r.querySelector('.j-foot').getBoundingClientRect();
        if(Math.abs(car.bottom-types.bottom)>1 || Math.abs(car.top-types.top)>1 ||
          types.left<car.right-1 || store.top<types.bottom-1 || Math.abs(car.left-store.left)>1 ||
          Math.abs(store.right-types.right)>1 || car.bottom>footer.top+1)issues.push('booking short card alignment');
      } else if(Math.abs(car.bottom-store.bottom)>1 || store.left<car.right-1)issues.push('booking cards out of alignment');
    }
    if(t==='controls' && st.component.dual && [...target.children].slice(1).some(el=>
        el.getBoundingClientRect().left<target.firstElementChild.getBoundingClientRect().right-1)) issues.push('vehicle covers settings');
    if(t==='posters'){
      const page=flow.getBoundingClientRect(),action=r.querySelector('.o-buy').getBoundingClientRect();
      const hero=target.querySelector('img').getBoundingClientRect();
      if(hero.height>page.height+1 || !hero.width || hero.width>page.width+1) issues.push('whole car does not fit');
      // The CTAs reserve a row in portrait and a column in a short window.
      if(L.low ? target.getBoundingClientRect().right>action.left+1 : page.bottom>action.top+1)
        issues.push('poster covered');
      for(const img of target.querySelectorAll('img')){
        const b=img.getBoundingClientRect();
        if(b.width && b.height && img.naturalWidth && Math.abs(b.width*img.naturalHeight/img.naturalWidth-b.height)>1)
          issues.push('stretched M8 artwork');
      }
    }
  }
  if (!flow && ['service','car'].includes(st.record?.pageId)) {
    const count=s=>getComputedStyle(r.querySelector(s)).gridTemplateColumns.split(' ').length;
    if(L.spread && count('.'+st.record.pageId+'-content')!==3) issues.push('wrong spread');
    if (st.record.pageId==='car' && L.pairContent) {
      const list=r.querySelector('.car-content .settings-list');
      const cols=getComputedStyle(list).gridTemplateColumns;
      if((cols==='none'?1:cols.split(' ').length)!==L.carSettingsColumns) issues.push('vehicle settings columns');
      for(const item of list.querySelectorAll('.settings-item:not([hidden])')) {
        if(item.offsetHeight<48 || item.scrollWidth>item.clientWidth+1 || item.scrollHeight>item.clientHeight+1)
          issues.push('clipped vehicle setting '+item.textContent);
      }
    }
    if(L.pairContent && st.record.pageId==='service'){
      if(count('.service-content')!==L.serviceColumns || count('.service-grid')!==(L.serviceColumns===3?3:4))
        issues.push('service columns and tools');
      const charge=r.querySelector('.charging-card').getBoundingClientRect();
      const store=r.querySelector('.store').getBoundingClientRect();
      if(Math.abs(store.bottom-charge.bottom)>1 || Math.abs(store.top-charge.top)>1) issues.push('unaligned row');
      if (!c.rotated && !c.edge && !c.contentEdge && !c.split && !c.fold && !c.big) {
        const bar=$('#screen .bottom-nav').getBoundingClientRect();
        for (const el of r.querySelectorAll('.service-grid button,.maintenance .book-service')) {
          const b=el.getBoundingClientRect();
          const cuts=bar.width&&b.right>bar.left&&b.left<bar.right&&b.top<bar.bottom&&b.bottom>bar.top+.5;
          if(cuts || !el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)))
            issues.push('covered service entry '+el.textContent.trim());
        }
      }
    }
  }
  if (['showroom','legacy'].includes(st.record?.pageId)) {
    const count=el=>Math.max(1,getComputedStyle(el).gridTemplateColumns.split(' ').length);
    const left=r.querySelector('.o-show'), details=r.querySelector('.o-details');
    if(count(left)+count(details)-1!==st.component.columns) issues.push('showroom columns');
    if(st.component.columns===3) {
      const benefits=r.querySelector('.o-details>img')?.getBoundingClientRect();
      const shortcuts=r.querySelector('.o-links')?.getBoundingClientRect();
      if(!benefits || !shortcuts || benefits.right>shortcuts.left+1 || Math.abs(shortcuts.top-benefits.top)>2)
        issues.push('rights and guide not separated');
    }
    if(st.record.stateId==='m7' && st.component.hasBenefits) issues.push('unexpected M7 rights');
    if(L.low) {
      const image=left.querySelector('.o-car').getBoundingClientRect();
      const row=left.querySelector('.o-ctas').getBoundingClientRect();
      const page=flow.getBoundingClientRect();
      if(image.right>row.left+1 || !image.width) issues.push('short showroom car overlaps CTA');
      if(image.height>page.height+1 || row.height>page.height+1) issues.push('short showroom group too tall');
      const active=left.querySelectorAll('.o-models [aria-pressed=true],.o-brands [aria-pressed=true]');
      for (const b of active) {
        const p=b.parentNode.getBoundingClientRect(),box=b.getBoundingClientRect();
        if(box.left<p.left-1 || box.right>p.right+1) issues.push('selection clipped '+b.textContent);
      }
    }
  }
  // Check the whole target, including the part that used to slide behind the
  // fixed tab bar. A bounded scroll container alone did not detect this.
  if (!c.fold && !c.split && !c.big && !c.edge && !c.contentEdge &&
      (key==='discover-3' || key==='service-0')) {
    const panel=r.querySelector(key==='discover-3'?'.device-campaign':'.service-content');
    const selector=key==='discover-3'?'.collection-actions button':'.charging-actions button';
    const nav=$('#screen .bottom-nav').getBoundingClientRect();
    for (const el of panel.querySelectorAll(selector)) {
      const b=el.getBoundingClientRect();
      const cuts=nav.width && b.right>nav.left && b.left<nav.right && b.top<nav.bottom && b.bottom>nav.top+.5;
      if (!b.width || cuts || !el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)))
        issues.push('primary action under tabs '+el.textContent.trim());
    }
  }
  if (['storage','noticeDetail'].includes(st.record?.pageId)) {
    const article = r.querySelector('.o-reader');
    const header=article.querySelector('.o-paper h1').getBoundingClientRect();
    const art=article.querySelector('.o-cover').getBoundingClientRect();
    const panel=article.querySelector('.o-comments').getBoundingClientRect();
    if ((getComputedStyle(article).gridTemplateColumns.split(' ').length===2)!==(st.component.dual||st.component.lead) ||
        st.component.dual!==(panel.left>=art.right-1) ||
        (st.component.lead && header.left<art.right-1))issues.push('article/replies columns');
    if (st.component.dual && r.querySelector('.o-comments').getBoundingClientRect().bottom >
        r.querySelector('.o-footer').getBoundingClientRect().top + 1) issues.push('reader overlaps action bar');
  }
  if(['sitePhoto','parkingSteps','avatarView'].includes(st.record?.pageId)) {
    const img=r.querySelector('.j-banner,.cp-avatar-full img').getBoundingClientRect();
    const win=$('#screen').getBoundingClientRect(),ratio=win.height/$('#screen').offsetHeight;
    if(img.bottom>win.bottom-L.bottom*ratio+1||img.top<win.top+L.top*ratio-1||!img.width)
      issues.push('media intrudes on system bars');
  }
  if (st.record?.pageId==='drive' && st.component?.dual && r.querySelector('.trial-art')) {
    const box=s=>r.querySelector(s).getBoundingClientRect();
    const screen=$('#screen').getBoundingClientRect(),zoom=screen.height/$('#screen').offsetHeight;
    const list=box('.j-pair > div+div'),action=box('.j-foot'),title=box('.trial-title');
    if(list.bottom>action.top+1 || action.bottom>screen.bottom-zoom*st.keyboard.occlusion+1)
      issues.push('trial action over fields or keyboard');
    if(!c.big && L.low && (c.rotated || c.fold==='table')) {
      const photo=box('.trial-art'),back=box('[data-route-back]'),card=box('.j-pair > div+div .j-card');
      const tel=box('input[type=tel]');
      if(card.bottom>action.top-zoom*4||tel.bottom>list.bottom+1)issues.push('short trial cuts phone field');
      if(photo.left<back.right+zoom*7 && photo.top<back.bottom+zoom*7)
        issues.push('short trial poster conflicts with Back');
      if(photo.bottom>screen.bottom+1||photo.top<screen.top+L.top*zoom-1)
        issues.push('short trial poster cuts artwork');
    }
    if(!c.big && L.H>=520) {
      const a=title.top-(screen.top+zoom*L.top),b=screen.bottom-zoom*L.bottom-action.bottom;
      if (Math.abs(a-b)>zoom*4+1 || a<0 || b<0)
        issues.push('unbalanced appointment '+Math.round((a-b)/zoom));
      if(box('.j-pair > div+div .j-card').bottom>action.top+1)issues.push('fields behind CTA');
    }
  }
  if (st.record?.pageId==='seat') {
    const box=selector=>r.querySelector(selector).getBoundingClientRect();
    if (st.component.dual && box('.j-body>p').left < box('.j-seats').right-1)
      issues.push('seat covers caption');
    const seat=box('.j-seats img'),buttons=[...r.querySelectorAll('.j-seats button')];
    const m6=buttons.length===8;
    const points=[[.244,.335],[.357,.335],[.643,.335],[.756,.335],
      [.244,.64],[.357,.64],[.643,.64],[.756,.64],[.375,.91],[.625,.91]];
    // Normalized glyphs in the actual two source images, independent of CSS.
    for (const [i,button] of buttons.entries()) {
      const rect=button.getBoundingClientRect(), [u,v]=points[i];
      const x=seat.x+seat.width*u,y=seat.y+seat.height*(m6?(i<4?.325:.68):v);
      if (rect.left>x||rect.right<x||rect.top>y||rect.bottom<y) issues.push('seat hot spot '+i);
      if(i && i%2 && i<8 && buttons[i-1].getBoundingClientRect().right>rect.left+.5)issues.push('seat pair collision');
      if(i%4===2 && buttons[i-1].getBoundingClientRect().right>rect.left+.5)issues.push('seat side collision');
    }
  }
  if (st.record?.pageId==='date') {
    const grid=r.querySelector('[data-go^="slot:"]').parentNode;
    if(getComputedStyle(grid).gridTemplateColumns.split(' ').length!==st.component.slotColumns) issues.push('time slot columns');
  }
  for (const el of r.querySelectorAll(
    '.o-reader,.o-comments,.o-reply,.o-thread,.j-flow,.j-body,.j-card,.j-row,.j-foot,.j-pair,.rp-features,.rp-summary,.report-panel,.key-cover,.cp-promotion,.cp-specials,.cp-credit,.cp-perk,.cp-reward,.cp-places,.cp-story,.cp-shipment-item,.cp-shipment,.cp-feature,.cp-receipt,.j-parts,.j-grid,.hs-filter,.j-heading,.j-tabs,.hs-plug,.plain-scroll,.tab-panel',
  )) {
    if (el.clientWidth && el.scrollWidth > el.clientWidth + 2)
      issues.push(el.className + '+' + (el.scrollWidth - el.clientWidth));
  }
  const bounds = f.getBoundingClientRect(),
    z = parseFloat($('#phone').style.getPropertyValue('--fit'));
  for (const el of r.querySelectorAll(
    '.j-foot button,.cp-bar-action,.replica-route-header [data-route-back],.o-footer button,.o-docked button,.o-cost button,.o-buy button',
  )) {
    if (!el.offsetWidth || el.closest('[hidden]')) continue;
    const b = el.getBoundingClientRect();
    if (el.closest('.o-docked') && b.top > bounds.bottom) continue;
    if (
      !el.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)) ||
      b.bottom > bounds.bottom - z * st.keyboard.occlusion + 2 ||
      b.left < bounds.left - 1 ||
      b.right > bounds.right + 1 ||
      b.top < bounds.top - 1
    )
      issues.push('obstructed ' + (el.dataset.go || el.className || 'back'));
  }
  return {
    key,
    os:c.os, model:c.model, pose:c.pose, rotated:c.rotated, edge:c.edge, contentEdge:c.contentEdge,
    width: c.width,
    height: c.height,
    fold: c.fold,
    split: c.split,
    big: c.big,
    measured: flow?.clientWidth,
    issues,
  };
}
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await pw[engine].launch();
  const viewport = { width: 1540, height: 1030 };
  try {
    const index = await browser.newPage({ viewport });
    await index.goto(base + 'os7.html');
    const ledger = await index.evaluate(() => HimaBench.ledger);
    await index.close();
    const queue = ledger.filter((r) => !process.env.ONLY || new RegExp(process.env.ONLY).test(r.pageId));
    fs.writeFileSync(out + '/' + engine + '-ledger.json', JSON.stringify(ledger, null, 2));
    await Promise.all(
      Array.from({ length: Number(process.env.WORKERS || 3) }, async () => {
        let p;
        // Recycle WebKit processes regularly when replaying thousands of layouts.
        // This avoids accumulating suspended contexts across hundreds of tabs.
        let worker=browser, processed=0;
        try {
        while (queue.length) {
          // Reserve the state before starting a browser. Another worker
          // can exhaust the queue while WebKit is being recycled.
          const rec=queue.shift(), key=rec.pageId+'-'+rec.stateId;
          if (engine === 'webkit' && processed++ % 16 === 0) {
            if (worker !== browser) await worker.close();
            worker = await pw[engine].launch();
          }
          if (process.env.TRACE) console.log('scene',key);
          p = await worker.newPage({ viewport, reducedMotion: 'reduce' });
          p.on('pageerror', (e) => errors.push([key, e.message]));
          const params = new URLSearchParams({
            page: rec.domain,
            motion: 'reduce',
            ...(rec.pageId === rec.domain
              ? { channel: rec.stateId }
              : { sample: rec.stateId === 'comments' ? 'comments' : rec.pageId, stateId: rec.stateId }),
          });
          const capture = async (selector, tag) => {
            await p.evaluate(async () => {
              await Promise.all(
                [...document.images]
                  .filter((i) => i.offsetWidth && i.loading !== 'lazy')
                  .map((i) => i.decode().catch(() => {})),
              );
              await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
            });
            await p.screenshot({
              path: out + '/' + key + '-' + tag + '.png',
              clip: await p.locator(selector).boundingBox(),
            });
          };
          try {
            if (shots) {
              await p.goto(base + 'os7.html?' + params);
              await p.click('#rawView');
              if (rec.domain === 'car')
                await p.evaluate(() => {
                  state.carReady = true;
                  pages.get('car')?.classList.add('car-ready');
                });
              await capture('#screen', 'raw');
            }
            if (shots) { await p.click('#targetView'); await capture('#frame', 'target'); }
            else await p.goto(base + 'os7.html?' + params);
            for (const c of cases) {
              const row=await p.evaluate(check, {c,key});
              rows.push(row);
              if (foldedGallery && ['xt','duo','fold7'].includes(c.model) && !c.pose && !c.fold && !c.split && !c.big && !c.edge && !c.contentEdge && !c.rotated) {
                await p.evaluate(async expected=>{
                  await Promise.all([...document.images].filter(i=>i.offsetWidth && i.loading!=='lazy').map(i=>i.decode().catch(()=>{})));
                  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
                  const {record}=HimaBench.snapshot();
                  if (record.pageId+'-'+record.stateId !== expected) throw Error('State changed during capture: '+expected);
                },key);
                await p.screenshot({path:out+'/'+key+'-wide-'+c.model+'.jpg',quality:90,
                  clip:await p.locator('#windowBox').boundingBox()});
              }
            }
            const locked = await p.evaluate(() => {
              document.querySelector('#lockState').click();
              document.querySelector('#rawView').click();
              BenchHost.refresh();
              return HimaBench.snapshot().locked && !!document.querySelector('#baseline').offsetWidth;
            });
            if (!locked) errors.push([key, 'lock']);
          } catch (e) {
            errors.push([key, String(e).slice(0, 220)]);
          } finally {
            await p.close();
          }
          if (queue.length % 20 === 0)
            console.log(
              'remaining',
              queue.length,
              'failures',
              rows.filter((r) => r.issues.length).length,
              errors.slice(-1),
            );
        }
        } finally {
          if (worker !== browser) await worker.close();
        }
      }),
    );
  } finally {
    await browser.close();
  }
  const failed = rows.filter((r) => r.issues.length);
  fs.writeFileSync(out + '/' + engine + '-app.json', JSON.stringify({ rows, errors }, null, 2));
  console.log(
    engine,
    rows.length,
    'windows',
    failed.length,
    'issues',
    errors.length,
    'errors',
    failed.slice(0, 3),
    errors.slice(0, 4),
  );
  if (errors.length || failed.length) process.exitCode = 1;
})();
