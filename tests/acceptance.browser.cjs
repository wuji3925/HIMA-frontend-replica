// Run with ENGINE=chromium and ENGINE=webkit. Workbench and original are served from the same local root.
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core'),
  assert = require('node:assert/strict'),
  fs = require('node:fs');
const { devices, limits, resolve } = require('../layout-rules.js');
const engine = process.env.ENGINE || 'chromium',
  out = process.env.OUT || 'output/playwright/acceptance',
  base = process.env.BASE || 'http://127.0.0.1:4188/os7.html';
fs.mkdirSync(out, { recursive: true });
const save = (name, obj) => fs.writeFileSync(out + '/' + name + '.json', JSON.stringify(obj, null, 2));
const cases = [],
  results = [],
  errors = [];
for (const [os, models] of Object.entries(devices))
  for (const [model, [, ...poses]] of Object.entries(models))
    poses.forEach(([, w, h, , , design], pose) => {
      if (design)
        for (const rotate of [false, true])
          cases.push({
            os,
            model,
            pose,
            basis: 'design',
            width: design[+rotate],
            height: design[+!rotate],
            rotate,
          });
      for (const rotate of [false, true])
        cases.push({ os, model, pose, width: rotate ? h : w, height: rotate ? w : h, rotate });
    });
const fold = { os: 'android', model: 'fold7', pose: 0, width: 720, height: 799 };
cases.push(
  { ...fold, fold: 'book' },
  { ...fold, fold: 'table' },
  { ...fold, split: 2 },
  { os: 'harmony', model: 'xt', pose: 0, width: 1107, height: 776, split: 3 },
  { ...fold, width: 280, height: 480 },
);
function edges(id) {
  const out = [];
  const add = (key, n, constant, axis = 'width', delta = 0) => {
    for (const d of [-1, 0, 1])
      out.push({
        ...fold,
        edge: key,
        offset: d,
        [axis === 'height' ? 'width' : 'height']: constant,
        [axis]: n + delta + d,
      });
  };
  for (const w of limits.content.width) add('content-' + w, w, 810);
  add('content-height', limits.content.height[0], 860, 'height', 52);
  if (id === 'showroom') {
    add('poster', limits.showroom.width, 810);
    add('poster-tools', limits.content.spread, 810);
    add('sticky', limits.showroom.stickyHeight, 830, 'height');
    add('poster-ratio', limits.showroom.ratio[0] * 6, limits.showroom.ratio[1] * 6);
  } else if (id === 'stationMap') {
    // Title height itself changes at the short-window boundary. Solve for the actual flow height.
    const overhead = (target) => {
      const height = Array.from({ length: 180 }, (_, i) => target + i).find((height) => {
        const l = resolve({ ...fold, height, safe: true });
        return height - l.top - l.titleHeight === target;
      });
      assert(height);
      return height - target;
    };
    const m = limits.stationMap;
    add('map', m.width, 820);
    for (const [k, width] of [
      ['short', 396],
      ['tight', 396],
      ['wideShort', 800],
    ])
      add(k, m[k], width, 'height', overhead(m[k]));
    for (const x of [m.list[0], m.list[2]]) add('list-' + x, Math.round(x / m.list[1]), 826);
  } else {
    add('max', limits.contact.max, 812);
    const l = resolve({ ...fold, height: limits.content.height[0], safe: true });
    add('keyboard', limits.contact.keyboard + limits.contact.reserve + l.top + l.titleHeight, 360, 'height');
  }
  return out;
}
const pageData = { showroom: 'm8', stationMap: 'pin1', contact: 'draft' };
async function matrix(p, id) {
  const items = cases.concat(edges(id));
  // Same live DOM and selection across all windows, including simulated keyboard and large text.
  for (let i = 0; i < items.length; i++) {
    const c = items[i];
    // Each map pass also opens and closes the drawer. Respect WebKit's rolling History API quota.
    if (engine === 'webkit') await p.waitForTimeout(id === 'stationMap' ? 340 : 125);
    const check = await p.evaluate(
      async ({ id, c, big }) => {
        const $ = (s) => document.querySelector(s),
          host = BenchHost,
          cfg = host.cfg;
        Object.assign(cfg, { os: c.os, model: c.model, pose: c.pose, basis: c.basis || 'engineering' });
        for (const k of ['width', 'height', 'fold', 'split'])
          $('#' + k).value = c[k] ?? (k === 'fold' ? 'none' : 1);
        $('#bigText').checked = big;
        $('#ime').checked = id === 'contact';
        host.refresh();
        const frame = $('#frame'),
          flow = $('.journey:not([hidden]) .j-flow'),
          L = host.layout(),
          state = HimaBench.snapshot();
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        const stage = frame.getBoundingClientRect(),
          scale = parseFloat($('#phone').style.getPropertyValue('--fit'));
        const failures = [],
          check = (cond, msg) => {
            if (!cond) failures.push(msg);
          };
        const tick = () => new Promise((r) => requestAnimationFrame(r));
        flow.scrollTop = 0;
        await tick();
        const get = (s) => flow.closest('.journey').querySelector(s);
        const at = (btn, why) => {
          if (!btn) {
            failures.push(why + ' missing');
            return;
          }
          const r = btn.getBoundingClientRect(),
            x = r.x + r.width / 2,
            y = r.y + r.height / 2;
          const point = document.elementFromPoint(x, y);
          const ok =
            btn.contains(point) &&
            r.left >= stage.left + L.systemInsets.left * scale - 1 &&
            r.right <= stage.right - L.systemInsets.right * scale + 1 &&
            r.top >= stage.top + L.top * scale - 1 &&
            r.bottom <= stage.bottom - state.keyboard.occlusion * scale + 1;
          check(
            ok,
            why +
              ' ' +
              JSON.stringify([
                Math.round((r.top - stage.top) / scale),
                Math.round((r.bottom - stage.top) / scale),
                point?.tagName,
                point?.className?.toString().slice(0, 42),
                Math.round((r.left - stage.left) / scale),
                Math.round((r.right - stage.left) / scale),
              ]),
          );
        };
        const layout = state.component;
        if (c.edge === 'sticky') check(layout.sticky === c.offset >= 0, 'sticky threshold');
        if (c.edge === 'poster' || c.edge === 'map') check(layout.dual === c.offset >= 0, 'column threshold');
        if (['short', 'tight', 'wideShort'].includes(c.edge))
          check(layout[c.edge] === c.offset <= 0, 'height threshold ' + layout.componentBounds.height);
        if (c.edge === 'keyboard')
          check(
            state.keyboard.height === HimaLayout.limits.contact.keyboard + Math.min(0, c.offset),
            'keyboard threshold',
          );
        if (c.edge === 'content-height') check(L.mode === (c.offset < 0 ? 3 : 5), 'content height threshold');
        check(
          layout.componentBounds.width === flow.clientWidth && layout.componentBounds.height === flow.clientHeight,
          'stale bounds',
        );
        for (const node of [
          flow,
          get('.j-body'),
          get('.cp-stage'),
          get('.o-show'),
          get('.j-foot'),
          get('.cp-list'),
          get('.j-card'),
        ].filter(Boolean))
          check(
            node.scrollWidth <= node.clientWidth + 1,
            node.className + ' overflow ' + (node.scrollWidth - node.clientWidth),
          );
        if (id === 'showroom') {
          const el = get('.o-ctas button'),
            other = get('.o-ctas button+button');
          check(
            get('.o-show').parentNode !== null &&
              (getComputedStyle(get('.o-show')).display === 'grid') === layout.dual,
            'poster columns',
          );
          check((getComputedStyle(get('.o-hero')).position === 'sticky') === layout.sticky, 'sticky');
          if (el.getBoundingClientRect().bottom > stage.bottom - L.bottom * scale)
            flow.scrollTop = (el.getBoundingClientRect().top - stage.top) / scale - L.paneH / 2;
          await tick();
          for (const [j, b] of [el, other].entries()) {
            const dock = get('.o-docked');
            const active =
              dock &&
              dock.offsetHeight &&
              dock.getBoundingClientRect().top >= stage.top &&
              get('.o-show').closest('.journey').classList.contains('o-down');
            at(active ? dock.querySelectorAll('button')[j] : b, 'CTA' + j);
          }
        } else if (id === 'stationMap') {
          const drawer = get('.cp-drawer');
          check((getComputedStyle(get('.cp-stage')).display === 'grid') === layout.dual, 'map columns');
          check(
            Math.abs(drawer.offsetWidth - layout.listWidth) < 1,
            'drawer width ' + drawer.offsetWidth + ' vs ' + layout.listWidth,
          );
          if (!layout.dual) {
            get('.cp-list').scrollTop = 0;
            at(get('.cp-grab'), 'grip');
          }
          at(get('.cp-pin.pin1'), 'pin');
          const card = get('.cp-station');
          // A collapsed drawer is a preview. Open the list before testing the whole card.
          if (!layout.dual) {
            get('.cp-grab').click();
            await tick();
            check(get('.cp-grab').getAttribute('aria-expanded') === 'true', 'expand');
          }

          for (const s of ['.cp-results', '.cp-list']) {
            const n = get(s);
            n.scrollTop = 0;
            n.scrollTop += (card.getBoundingClientRect().top - n.getBoundingClientRect().top) / scale - 2;
          }
          at(card, 'station');
          if (!layout.dual) {
            get('.cp-list').scrollTop = 0;
            get('.cp-grab').click();
            await tick();
          }
        } else {
          check(get('textarea').value === 'QA-DRAFT', 'draft lost');
          check(
            get('.j-body').offsetWidth === Math.min(flow.clientWidth, HimaLayout.limits.contact.max),
            'form width',
          );
          at(get('.j-foot .j-primary'), 'next');
          at(get('.j-foot button'), 'prev');
          const field = get('textarea');
          field.blur();
          field.focus({ preventScroll: true });
          await tick();
          await tick();
          const r = field.getBoundingClientRect(),
            v = flow.getBoundingClientRect();
          check(
            r.top >= v.top - 1 && r.bottom <= v.bottom + 1,
            'focus ' + Math.round(r.height / scale) + '/' + flow.clientHeight,
          );
        }
        if (c.fold === 'book')
          check(
            !$('#unused').hidden &&
              !$('#hinge').hidden &&
              L.platform[0] === 'Medium' &&
              L.paneClass[0] === 'Compact' &&
              L.paneW === 352,
            'fold semantics',
          );
        return {
          failures,
          actual: layout.componentBounds,
          stateId: state.record.stateId,
          mode: L.mode,
          platform: L.platform,
          pane: L.paneClass,
          big,
          ime: state.keyboard.height,
        };
      },
      { id, c, big: !!(c.rotate || c.fold || c.split || c.edge || i % 3 === 0) },
    );
    if (check.stateId !== pageData[id]) check.failures.push('state');
    results.push({ id, ...c, ...check });
    if (process.env.SHOTS && (!c.edge || check.failures.length))
      await p.locator('#windowBox').screenshot({ path: out + '/' + engine + '-' + id + '-' + i + '.png' });
  }
  save(engine + '-matrix', results);
  console.log(engine, id, items.length, 'failed', results.filter((r) => r.id === id && r.failures.length).length);
}
(async () => {
  const b = await pw[engine].launch();
  try {
    const p = await b.newPage({ viewport: { width: 1480, height: 940 }, reducedMotion: 'reduce' });
    p.setDefaultTimeout(5500);
    p.on('pageerror', (e) => {
      console.log(e.message.slice(0, 140));
      errors.push(e.message);
    });
    const ready = (id, variant) =>
      p.waitForFunction(
        ([id, v]) =>
          window.HimaBench?.snapshot()?.record?.pageId === id && (!v || HimaBench.snapshot().record.stateId === v),
        [id, variant],
      );
    const shot = (key) => p.screenshot({ path: out + '/' + engine + '-' + key + '.png' });
    const download = async (id, file) => {
      const [d] = await Promise.all([p.waitForEvent('download'), p.click('#' + id)]);
      await d.saveAs(out + '/' + file);
      return fs.readFileSync(out + '/' + file, 'utf8');
    };
    await p.goto(base + '?sample=showroom');
    await ready('showroom', 'v8');
    assert.equal(await p.locator('#jump [aria-pressed=true]').getAttribute('data-page'), 'service');
    assert.equal(await p.locator('#jump :disabled').count(), 0);
    const ledger = JSON.parse(await download('ledgerSave', engine + '-ledger.json'));
    assert.equal(new Set(ledger.map((r) => r.pageId + '/' + r.stateId)).size, ledger.length);
    await p.click('.o-brands [data-go="show:1"]');
    await p.click('.o-models [data-go="show:2"]');
    await ready('showroom', 'm8');
    for (const [id, variant] of Object.entries(pageData)) {
      if (id === 'stationMap') {
        await p.click('#slim');
        await p.click('.samples [data-record="stationMap/map"]');
        await ready(id, 'map');
        await p.click('.cp-pin.pin1');
        await p.click('.cp-grab');
        await ready(id, 'pin1-list');
        await p.click('.cp-grab');
      }
      if (id === 'contact') {
        await p.fill('#pageQuery', 'booking');
        await p.click('[data-record="booking/default"]');
        await ready('booking');
        await p.click('[data-go="date"]');
        await ready('date');
        await p.click('[data-go="day:16"]');
        await p.click('[data-go="slot:29"]');
        await p.click('[data-go="continue"]');
        await ready(id);
        await p.fill('.journey input[type=text]', 'QA-OWNER');
        await p.fill('.journey textarea', 'QA-DRAFT');
        await p.evaluate(() => document.querySelector('#ime').click());
        await p.click('.journey:not([hidden]) [data-route-back]');
        await p.waitForSelector('#keyboard', { state: 'hidden' });
        await ready('contact');
        await p.click('.journey:not([hidden]) [data-route-back]');
        await ready('date');
        await p.click('[data-go="continue"]');
        assert.equal(await p.inputValue('.journey textarea'), 'QA-DRAFT');
        await p.fill('#pageQuery', '');
      }
      await ready(id, variant);
      await p.click('#lockState');
      await p.click('#rawView');
      if (id === 'showroom') {
        await p.reload();
        await ready(id, variant);
        assert.equal(await p.getAttribute('#rawView', 'aria-pressed'), 'true');
      }
      await p.waitForTimeout(230);
      await shot(id + '-original');
      await p.click('#targetView');
      for (const os of ['ios', 'android', 'harmony']) {
        await p.click('#platforms [data-os=' + os + ']');
        await p.click('#broad');
        await ready(id, variant);
        assert(await p.evaluate(() => HimaBench.snapshot().changes.some((c) => c.from[2] > 0 && c.to[2] > 0)));
      }
      await shot(id + '-expanded');
      await p.click('#lockState');
      await p.click('#slim');
      if (id === 'contact') await p.evaluate(() => document.querySelector('#ime').click());
      await p.click('[data-setting=theme] [data-value=dark]');
      await p.reload();
      await ready(id, variant);
      await p.reload();
      await ready(id, variant);
      assert(!/QA-DRAFT|QA-OWNER/.test(p.url()));
      await shot(id + '-dark');
      if (id === 'stationMap') {
        await p.goto(base + '?sample=stationMap&stateId=pin1&os=android&model=fold7&fold=book&inspect=true');
        await ready(id, 'pin1');
        await shot('fold7');
        await p.click('.cp-pin.pin1');
        await p.waitForSelector('#measurement:not([hidden])');
        await p.waitForFunction(() => document.querySelector('#selector').textContent.includes('journey.marker'));
        await p.click('#inspect');
        await p.click('#slim');
      }
      await p.click('#lockState');
      const spec = JSON.parse(await download('exportSpec', engine + '-' + id + '.json'));
      const md = await download('exportMd', engine + '-' + id + '.md');
      assert(!JSON.stringify(spec).includes('QA-') && !md.includes('QA-'));
      const measured=spec.rules.filter(r=>r.active && r.bounds.length);
      const table=md.split('## 组件配图')[0];
      assert.ok(measured.length && table.includes('## 本页组件实测 · '+measured.length+' 条'));
      for(const r of measured) {
        const b=r.bounds[0];
        assert(table.includes(r.id+' | '+r.bounds.length+' | '+b.width+'×'+b.height),r.id);
      }
      assert(
        spec.record.pageId === id &&
          spec.rules.every(
            (r) =>
              r.api?.ios &&
              r.api?.harmony &&
              r.api?.android &&
              r.official.length &&
              r.steps.length &&
              r.fallback &&
              md.includes(r.id),
          ),
      );
      await p.click('#lockState');
      await matrix(p, id);
      await p.reload();
      await ready(id, variant);
      await p.click('[data-setting=theme] [data-value=light]');
      await p.click('#slim');
    }
    await p.click('#jump [data-page=discover]');
    await ready('discover');
    assert.deepEqual(errors, []);
    assert.equal(results.filter((r) => r.failures.length).length, 0);
    console.log('PASS', engine, results.length, ledger.length);
  } finally {
    await b.close();
  }
})();
