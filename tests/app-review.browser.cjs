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
  if (flow && (!st.comparison || !st.component)) issues.push('no contract');
  if (
    c.fold === 'book' &&
    (L.activePane.width !== 352 || L.platform[0] !== 'Medium' || L.paneClass[0] !== 'Compact')
  )
    issues.push('class');
  if (pair && (getComputedStyle(pair).gridTemplateColumns.split(' ').length === 2) !== st.component.dual)
    issues.push('columns');
  if (['storage','noticeDetail'].includes(st.record?.pageId)) {
    const article = r.querySelector('.o-reader');
    if ((getComputedStyle(article).gridTemplateColumns.split(' ').length===2)!==st.component.dual)
      issues.push('article/replies columns');
    if (st.component.dual && r.querySelector('.o-comments').getBoundingClientRect().bottom >
        r.querySelector('.o-footer').getBoundingClientRect().top + 1) issues.push('reader overlaps action bar');
  }
  if (st.record?.pageId==='date') {
    const grid=r.querySelector('[data-go^="slot:"]').parentNode;
    if(getComputedStyle(grid).gridTemplateColumns.split(' ').length!==st.component.slotColumns) issues.push('time slot columns');
  }
  for (const el of r.querySelectorAll(
    '.o-reader,.o-comments,.o-reply,.o-thread,.j-flow,.j-body,.j-card,.j-row,.j-foot,.j-pair,.cp-receipt,.j-parts,.j-grid,.hs-filter,.j-heading,.j-tabs,.hs-plug,.plain-scroll,.tab-panel',
  )) {
    if (el.clientWidth && el.scrollWidth > el.clientWidth + 2)
      issues.push(el.className + '+' + (el.scrollWidth - el.clientWidth));
  }
  const bounds = f.getBoundingClientRect(),
    z = parseFloat($('#phone').style.getPropertyValue('--fit'));
  for (const el of r.querySelectorAll(
    '.j-foot button,.replica-route-header [data-route-back],.o-footer button,.o-docked button,.o-cost button',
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
    model: c.model,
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
          if (engine === 'webkit' && processed++ % 16 === 0) {
            if (worker !== browser) await worker.close();
            worker = await pw[engine].launch();
          }
          const rec = queue.shift(),
            key = rec.pageId + '-' + rec.stateId;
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
              if (foldedGallery && ['xt','duo','fold7'].includes(c.model) && !c.pose && !c.fold && !c.split && !c.big && !c.edge) {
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
