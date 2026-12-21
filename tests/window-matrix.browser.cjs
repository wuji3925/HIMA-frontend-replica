// Run against a static local server. Uses browser events and rendered DOM, no backend.
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const { devices, systems } = require('../layout-rules.js');
const fs = require('node:fs');
const engine = process.env.ENGINE || 'chromium',
  out = process.env.OUT || 'output/playwright/matrix-' + engine;
fs.mkdirSync(out, { recursive: true });
const cases = [];
for (const [os, list] of Object.entries(devices))
  for (const [model, [, ...poses]] of Object.entries(list))
    poses.forEach(([, w, h, , , design], pose) => {
      if (design)
        for (const turn of [0, 1])
          cases.push({ os, model, pose, turn, basis: 'design', width: design[turn], height: design[1 - turn] });
      for (const turn of [0, 1]) cases.push({ os, model, pose, turn, width: turn ? h : w, height: turn ? w : h });
    });
if (process.env.EDGES)
  for (const [os, model] of [
    ['harmony', 'x5'],
    ['ios', 'duo'],
    ['android', 'fold7'],
  ])
    for (const [turn, [width, height]] of [
      [280, 620],
      [320, 640],
      [600, 570],
      [840, 580],
      [600, 380],
      [545, 776],
      [712, 368],
    ].entries())
      cases.push({ os, model, pose: 'edge' + turn, turn, width, height });
if (process.env.EDGES) {
  for (const [i,[width,height]] of [[599,720],[600,720],[601,720],[679,720],[680,720],[681,720],[720,479],[720,480],[720,481]].entries())
    cases.push({os:'android', model:'fold7',pose:'nav'+i,turn:i,width,height});
}
async function check(p, params) {
  const id = [params.model, params.pose, params.turn].join('-') + (params.basis ? '-design' : ''),
    hits = systems[params.os].hit;
  const url = new URL(process.env.BASE || 'http://127.0.0.1:4188/os7.html');
  url.search = new URLSearchParams({
    ...params,
    motion: 'reduce',
    theme: process.env.THEME || 'light',
    page: 'discover',
  });
  await p.goto(url.href);
  await p.waitForFunction(() => document.getElementById('mode').innerText.startsWith('A'));
  const results = [];
  const shot = (process.env.SHOTS || '').split(',').includes(id);
  async function sample(name, selector, expected) {
    if (
      selector &&
      (await p
        .locator(selector)
        .first()
        .evaluate(
          (el) =>
            el.closest('.header-tools') && el.offsetWidth === 0 && el.closest('[data-small-axis=true]') !== null,
        ))
    ) {
      await p.locator('.main-page:not([hidden]) .axis-more').click();
      await p.locator(selector).first().waitFor({ state: 'visible' });
    }
    if (selector)
      await p
        .locator(selector)
        .first()
        .evaluate((el) => el.click());
    await p.waitForFunction((s) => {
      const node = document.querySelector(s);
      return node && node.offsetWidth > 0;
    }, expected);
    await p.evaluate(
      () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => res(true)))),
    );
    await p.evaluate(() =>
      Promise.all(
        [...document.querySelectorAll('#screen img')]
          .filter((el) => el.offsetWidth > 0)
          .map((el) => el.decode().catch(() => {})),
      ),
    );
    const issues = await p.evaluate(
      ({ hits, expected }) => {
        const frame = document.getElementById('frame'),
          box = frame.getBoundingClientRect(),
          s = parseFloat(document.getElementById('phone').style.getPropertyValue('--fit'));
        const result = new Set();
        const registry = HimaComponents.create(
          HimaLayout.resolve({
            os: document.body.dataset.osPreview,
            model: document.querySelector('#device').value,
            basis: document.querySelector('#sizes [aria-pressed=true]')?.dataset.basis,
            pose: Number(document.querySelector('#poses [aria-pressed=true]')?.dataset.pose) || 0,
            width: Number(document.querySelector('#width').value),
            height: Number(document.querySelector('#height').value),
            safe: document.querySelector('#safe').checked,
            split: Number(document.querySelector('#split').value),
            fold: document.querySelector('#fold').value,
            detail: Boolean(frame.querySelector('.replica-route:not([hidden]),.category-page')),
          }),
        );
        const key = (el) =>
          (el.className || el.parentElement.className + '>' + el.localName).toString().trim().split(' ')[0];
        const host = document.querySelector(expected);
        const columns = (e) => getComputedStyle(e).gridTemplateColumns.split(' ').length;
        const shelf=host.querySelector('.category-results .products');
        if (shelf) {
          const flow=host.querySelector('.j-flow');
          const layout=HimaLayout.component('shopCatalog',flow.clientWidth,flow.clientHeight,host);
          if(columns(shelf)!==layout.columns) result.add('shelf-columns');
          const image=shelf.querySelector('img').getBoundingClientRect(), title=shelf.querySelector('p').getBoundingClientRect();
          if((image.bottom<=title.top+1)!==layout.showcase) result.add('shelf-arrangement');
          const buttons=[...host.querySelectorAll('.category-title button')];
          if (buttons.length!==2 || buttons.some(b=>getComputedStyle(b).visibility!=='visible')) result.add('shelf-buttons');
          for(const btn of buttons) {
            const b=btn.getBoundingClientRect();
            if (b.right>box.right+1 || b.left<box.left-1 || b.bottom>box.bottom+1 || b.top<box.top-1) result.add('shelf-controls-obstructed');
          }
        }
        if (frame.dataset.wide === 'true') {
          const car = host.querySelector('.control-rail');
          if (car && new Set([...car.children].filter(e=>!e.hidden).map((e) => e.offsetTop)).size !== 1) result.add('controls-wrap');
          for (const grid of host.querySelectorAll('.shop-section .products'))
            if (columns(grid) > grid.children.length || columns(grid) < 2) result.add('goods-columns');
          // The profile groups stack vertically. On Service both .pane
          // wrappers use display:contents, so compare their visible children.
          // Horizontal overlap alone does not mean two surfaces intersect.
          const rects=[...host.querySelectorAll('.pane')].flatMap(node=>
            getComputedStyle(node).display==='contents'?[...node.children]:[node]
          ).map(node=>node.getBoundingClientRect()).filter(r=>r.width && r.height);
          for(const [i,a] of rects.entries()){
            for(const b of rects.slice(i+1)){
              if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>.5 &&
                 Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>.5)
                result.add('pane-overlap');
            }
          }
        }
        const img = host.querySelector('.device-campaign-hero')?.getBoundingClientRect(),
          action = host.querySelector('.collection-actions')?.getBoundingClientRect();
        if (img && action && img.right > action.left + 1 && img.bottom > action.top + 1)
          result.add('campaign-overlap');
        if (
          host.matches('.replica-spec,.os7-sheet') &&
          host.getBoundingClientRect().top < box.top + parseFloat(frame.style.getPropertyValue('--top')) * s - 1
        )
          result.add('sheet-overflow');
        if (host.scrollWidth > host.clientWidth + 2) result.add('overflow:' + key(host));
        for (const el of frame.querySelectorAll('#screen *')) {
          if (
            el.closest('[hidden],[inert],svg,.panel-loader,.pull-refresh') ||
            !el.offsetWidth ||
            getComputedStyle(el).visibility === 'hidden'
          )
            continue;
          const r = el.getBoundingClientRect();
          if (
            !el.matches('.tab-track') &&
            !el.closest(
              '[data-horizontal],.channel-tabs,.vehicle-sort-grid,.replica-gallery,.replica-benefits,.replica-hot-tags,.replica-result-tabs,.brand-options,.filter-tools,.replica-spec-heading,.os7-results',
            ) &&
            (r.left < box.left - 1 || r.right > box.right + 1)
          )
            result.add('outside:' + key(el));
          if (el.matches('button,input,select,textarea,[role=link],summary')) {
            const rule = registry.find(el);
            if (
              !rule ||
              rule.id === 'shell.other' ||
              !rule.why ||
              !rule.how ||
              !rule.accept ||
              !rule.sources?.length ||
              !rule.nativeSuggestion
            )
              result.add('rule:' + key(el));
          }
          if (
            el.matches('button,input,select,textarea,[role=link],summary') &&
            !el.disabled &&
            Math.min(el.offsetWidth, el.offsetHeight) < hits
          )
            result.add('hit:' + key(el));
          if (
            el.matches(
              'button,strong,h1,h2,span,.control-rail,.temperature,.info-grid,.car-content,.service-content,.mine-content,.shop-content,.feed-grid,.plaza-content,.replica-route-scroll,.os7-sheet,.replica-spec,.scene-container,.scene-form,.scene-panel,.tab-panel,.plain-scroll,.category-page',
            ) &&
            el.scrollWidth > el.clientWidth + 2 &&
            el.clientWidth > 0 &&
            !el.matches('[data-horizontal]') &&
            getComputedStyle(el).textOverflow !== 'ellipsis' &&
            getComputedStyle(el).overflowX !== 'auto'
          )
            result.add('spill:' + key(el));
          if (el.matches('img') && el.complete && !el.naturalWidth) result.add('img:' + el.getAttribute('src'));
        }
        const nav = frame.querySelector('.bottom-nav'),
          n = nav.getBoundingClientRect();
        if (
          !nav.inert &&
          getComputedStyle(nav).visibility === 'visible' &&
          (n.top < box.top - 1 || n.bottom > box.bottom + 1)
        )
          result.add('outside:nav');
        if (!nav.inert && getComputedStyle(nav).visibility === 'visible') {
          if (
            document.body.dataset.osPreview === 'harmony' &&
            (nav.offsetWidth > 328 || nav.offsetHeight !== 56 || frame.dataset.rail === 'true')
          )
            result.add('hds-tab-size');
          if (document.body.dataset.osPreview === 'android') {
            const L=BenchHost.layout(), rail = L.w>=600 && L.h>=480 && !L.table && L.paneW>=600;
            if (rail !== (frame.dataset.rail==='true') || (rail && (nav.offsetWidth!==80 || nav.offsetHeight!==L.paneH))) result.add('android-navigation');
            if ((frame.dataset.wide==='true') !== (L.content>=600 && L.H>=480)) result.add('column-after-nav');
          }
          if (document.body.dataset.osPreview === 'ios') {
            if (
              frame.dataset.axis === 'none'
                ? nav.offsetHeight !== 62
                : nav.offsetHeight !== 260 || nav.offsetWidth !== 48
            )
              result.add('ios-tab-size');
          }
          if (
            document.body.dataset.osPreview === 'harmony' &&
            expected.includes('discover') &&
            expected.includes('data-panel="0"')
          ) {
            const tray = frame.querySelector('.discover-search-tray');
            if (tray.offsetHeight !== 56 || tray.firstElementChild.offsetHeight !== 40)
              result.add('harmony-search');
          }
          if (frame.dataset.axis !== 'none') {
            const tools = frame
              .querySelector(
                frame.dataset.smallAxis === 'true'
                  ? '.main-page:not([hidden]) .axis-more'
                  : '.main-page:not([hidden]) .header-tools',
              )
              ?.getBoundingClientRect();
            if (tools && tools.bottom > n.top + 1) result.add('duo-tool-overlap');
          }
        }
        const active = frame.querySelector('.main-page:not([hidden]) .channel-tab.active');
        if (active && active.offsetWidth) {
          const tab = active.getBoundingClientRect(),
            strip = active.parentElement.getBoundingClientRect();
          if (tab.right > strip.right + 1 || tab.left < strip.left - 1) result.add('clipped-channel');
        }
        const panel = frame.querySelector('.main-page:not([hidden]) .tab-panel:not([inert])');
        if (
          panel &&
          Math.abs(
            panel.getBoundingClientRect().left - document.getElementById('phone').getBoundingClientRect().left,
          ) > 1
        )
          result.add('offset:panel');
        return [...result];
      },
      { hits, expected },
    );
    results.push({ name, issues });
    if (shot)
      await p.locator('#frame').screenshot({ path: out + '/' + id + '-' + name + '.png', animations: 'disabled' });
  }
  const dismiss = async () => {
    await p.keyboard.press('Escape');
    await p.waitForSelector('.os7-overlay', { state: 'detached' });
  };
  const back = async () => {
    await p.goBack();
    await p.waitForFunction(() => !document.querySelector('.replica-route,.rx-route'));
  };
  for (const page of ['discover', 'select', 'car', 'service', 'mine']) {
    const root = '.' + page + '-page:not([hidden])';
    if (page !== 'discover') await p.locator('[data-main=' + page + ']').evaluate((b) => b.click());
    if (page === 'discover' || page === 'select')
      for (let i = 0; i < 4; i++) {
        const panel = root + ' [data-panel="' + i + '"]:not([inert])';
        if (page==='discover' && i===3) {
          // D19 has three live tabs. The older campaign is still directly reachable.
          await p.locator('#pageTree [data-record="discover/3"]').first().evaluate(b=>b.click());
          await p.locator(panel).waitFor();
          await sample(page+i,null,panel);
        } else await sample(page + i, root + ' [data-channel="' + i + '"]', panel);
        if (i === 0 && page === 'discover') {
          // In the unified workbench publishing opens the actual draft form
          // and messages/scanning are pushed scenes, not legacy overlay menus.
          await sample('publish', root + ' [aria-label=发布]', '.rx-route[data-route=publish] .rx-scroll');
          await sample('draft', null, '.rx-route[data-route=publish] .rx-form');
          await back();
          await sample('message', root + ' [aria-label=消息]', '[data-journey=messages] .j-flow');
          await back();
          await sample('article', panel + ' .feed-card', '.replica-article-scroll');
          await sample('comment', '.replica-write', '.replica-comment-form');
          await p.keyboard.press('Escape');
          await back();
          await sample('sort', root + ' [aria-label="车型排序"]', '.vehicle-sort-sheet');
          await p.keyboard.press('Escape');
          await p.waitForSelector('.os7-overlay', { state: 'detached' });
          await sample('search', root + ' .discover-search-tray .search-field', '.os7-sheet');
          await p.keyboard.press('Escape');
          await p.waitForSelector('.os7-overlay', { state: 'detached' });
        }
        if (i === 0 && page === 'select') {
          await sample('product', panel + ' .product', '.replica-product-body');
          await sample('spec', '.replica-purchase [data-spec]', '.replica-spec');
          await p.keyboard.press('Escape');
          await back();
          await sample('category', root + ' [data-category]', '.category-page');
          await p.locator('.category-title [data-back]').click();
          await sample('query', root + ' [aria-label="搜索"]', '.replica-query');
          await sample('result', '.replica-hot-tags button:nth-child(3)', '.replica-search-results');
          await p.goBack();
          await p.waitForSelector('.replica-hot');
          await back();
        }
      }
    else {
      await sample(page, null, root + ' .plain-scroll');
      if (page === 'car') {
        await sample('resource', '#resources', '.resource-sheet');
        await p.locator('#resources').evaluate((el) => el.click());
      }
      if (page === 'service') {
        await sample('scan', root + ' [aria-label=扫一扫]', '[data-journey=scan] .j-flow');
        await back();
      }
      if (page === 'mine') {
        await sample('identity', root + ' [aria-label=个人二维码]', '.os7-sheet');
        await dismiss();
      }
    }
  }
  for (const scene of ['records', 'stations', 'report', 'form'])
    await sample(
      scene,
      '#examples [data-scene=' + scene + ']',
      '.replica-route[data-scene=' + scene + '] .scene-container',
    );
  return { id, params, results };
}
(async () => {
  const b = await pw[engine].launch(),
    all = [],
    errors = [];
  try {
    const todo = cases.filter(
      (c) => !process.env.ONLY || process.env.ONLY.split(',').includes([c.model, c.pose, c.turn].join('-')),
    );
    await Promise.all(
      Array.from({ length: Number(process.env.JOBS || 2) }, async () => {
        const p = await b.newPage({ viewport: { width: 1630, height: 1030 } });
        p.setDefaultTimeout(12000);
        p.on('pageerror', (e) => errors.push(e.stack || String(e)));
        while (todo.length) {
          const c = todo.shift();
          try {
            const data = await check(p, c);
            all.push(data);
            fs.writeFileSync(out + '/' + data.id + '.json', JSON.stringify(data));
          } catch (e) {
            console.error(c, e);
            throw e;
          }
        }
      }),
    );
    const stats = {};
    for (const { id, results } of all)
      for (const { name, issues } of results)
        for (const x of issues) {
          const v = (stats[x] ??= { n: 0, first: id + ' ' + name });
          v.n++;
        }
    fs.writeFileSync(out + '/result.json', JSON.stringify({ all, errors, stats }, null, 2));
    console.log(
      engine,
      all.length,
      all.reduce((n, r) => n + r.results.length, 0),
      stats,
      errors.slice(0, 4),
    );
    if (errors.length || Object.keys(stats).length) process.exitCode = 1;
  } finally {
    await b.close();
  }
})();
