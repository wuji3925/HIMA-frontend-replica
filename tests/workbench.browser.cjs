// Serve the repo root on 4173. With playwright-core and its browser installed:
// ENGINE=webkit BASE=http://127.0.0.1:4173/os7.html node tests/workbench.browser.cjs
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const assert = require('node:assert/strict');
(async () => {
  const browser = await pw[process.env.ENGINE || 'chromium'].launch();
  try {
    const p = await browser.newPage({ viewport: { width: 1360, height: 860 } }),
      errors = [];
    p.setDefaultTimeout(7000);
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    const base = process.env.BASE || 'http://127.0.0.1:4173/os7.html';
    const click = (s) => p.locator(s).first().click();
    const value = (s) => p.locator(s).first().innerText();
    // A cold cache can put the workbench beyond the replica's 420 ms download timer.
    if (process.env.DELAY_START) {
      await p.route(
        '**/workbench.js*',
        async (route) => {
          await new Promise((resolve) => setTimeout(resolve, 1100));
          await route.continue();
        },
        { times: 1 },
      );
    }
    await p.goto(base + '?page=car&motion=reduce');
    assert.equal(await p.locator('.resource-sheet').count(), 0);
    assert(await p.locator('#resources').isChecked());
    assert.match(await value('#mode'), /A1/);
    await click('#inspect');
    await p.locator('.control').first().hover();
    await p.getByText('车辆控制 · 车锁', { exact: true }).waitFor();
    await click('.control');
    assert.equal(await value('#pin'), '解锁');
    const [download] = await Promise.all([p.waitForEvent('download'), click('#exportSpec')]);
    const spec = JSON.parse(require('node:fs').readFileSync(await download.path()));
    // E1477 includes ten enabled items and three reserve items. Count the full horizontal strip.
    assert(spec.visible.length > 5 && spec.selected.width > 0 && spec.selected.rowWidths.length === 10);
    assert.equal(await p.locator('.control-rail .control[hidden]').count(),3);
    assert(spec.modules.length > spec.visible.length && spec.modules.some((m) => m.ruleId === 'car.more'));
    assert.equal(spec.selected.ruleId, 'car.controls');
    assert.match(spec.selected.how, /横滑/);
    assert(
      spec.visible.every(
        (item) => item.how && item.why && item.accept && item.nativeSuggestion && item.sources.length >= 2,
      ),
    );
    assert.equal(await value('#why'), spec.selected.why);
    assert.equal(await value('#accept'), spec.selected.accept);
    await p.selectOption('#device', 'xt');
    await p.waitForFunction(() => document.querySelector('#how').innerText.includes('五等分'));
    assert.match(await value('#geometry'), /所在分栏\s*2 \/ 3 栏 · 331\.5 vp/);
    assert.match(await value('#geometry'), /栏间距\s*16 vp/);
    assert.equal(await p.locator('#evidence a').count(), 3);
    await click('#sizes [data-basis=design]');
    assert.equal(await p.inputValue('#width'), '1108');
    await click('#sizes [data-basis=engineering]');
    assert.equal(await p.inputValue('#width'), '1107');
    await click('#origin + details summary');
    for (const [kind, expected] of [
      ['book', 'A2'],
      ['table', 'A3'],
      ['none', 'A5'],
    ]) {
      await p.selectOption('#fold', kind);
      assert((await value('#mode')).startsWith(expected));
      await p.waitForFunction(
        (wide) => document.getElementById('how').innerText.includes(wide ? '五等分' : '横滑'),
        kind === 'none',
      );
    }
    for (const [split, expected] of [
      ['2', 'A2'],
      ['3', 'A1'],
      ['1', 'A5'],
    ]) {
      await p.selectOption('#split', split);
      assert((await value('#mode')).startsWith(expected));
    }
    await click('#origin + details summary');
    await p.keyboard.press('Escape');
    await p.selectOption('#device', 'pura70');
    await click('#inspect');
    await click('[data-main=discover]');
    await click('[data-setting=navigation] [data-value=both]');
    for (const channel of [0, 1]) {
      await click('[data-channel="' + channel + '"]');
      const panel = p.locator('.discover-page [data-panel="' + channel + '"]');
      await panel.evaluate((el) => (el.scrollTop = 300));
      await p.locator('.bottom-nav').waitFor({ state: 'hidden' });
      await p.waitForFunction(
        () =>
          document.querySelector('.main-page:not([hidden]) .app-header').getBoundingClientRect().bottom <=
          document.getElementById('phone').getBoundingClientRect().top + 0.5,
      );
      await panel.evaluate((el) => (el.scrollTop -= 38));
      await p.locator('.bottom-nav').waitFor();
    }
    await p.selectOption('#device', 'xt');
    for (const pose of [0, 1, 2, 0]) {
      await click('[data-pose="' + pose + '"]');
      const [offset, width] = await p.evaluate(() => {
        const a = document.querySelector('.tab-panel:not([inert])').getBoundingClientRect(),
          b = document.getElementById('phone').getBoundingClientRect();
        return [a.left - b.left, a.width - b.width];
      });
      assert(Math.abs(offset) < 1 && Math.abs(width) < 1);
    }
    await click('#inspect');
    await p.locator('.channel-tab').first().hover();
    await p.waitForFunction(() => document.getElementById('native').textContent === 'Tabs');
    await p.locator('.bottom-nav button').first().hover();
    await p.waitForFunction(() => document.getElementById('native').textContent === 'HdsTabs');
    await click('#inspect');
    await click('[data-os=ios]');
    await p.selectOption('#device', 'duo');
    await click('[data-main=mine]');
    const verifyAxis = async (axis) => {
      assert.equal(await p.getAttribute('#frame', 'data-axis'), axis);
      if (axis === 'none') return;
      const isClear = await p.evaluate(() => {
        const items = [
          ...document.querySelectorAll(
            '.main-page:not([hidden]) .header-tools button,.main-page:not([hidden]) .axis-more,.bottom-nav button',
          ),
        ].filter((el) => el.offsetWidth);
        return items.every((el) => {
          const r = el.getBoundingClientRect();
          return el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
        });
      });
      assert(isClear, 'Duo toolbar and tabs must be independently reachable');
    };
    await verifyAxis('right');
    await click('#rotate');
    await verifyAxis('none');
    await click('[data-pose="1"]');
    await verifyAxis('right');
    await click('#rotate');
    await verifyAxis('right');
    await click('.mine-page .axis-more');
    await verifyAxis('right');
    await click('.mine-page [aria-label="消息"]');
    await p.locator('[data-journey=messages]').waitFor();
    await p.keyboard.press('Escape');
    await p.locator('[data-journey=messages]').waitFor({ state: 'detached' });
    assert(await p.locator('.mine-page').isVisible(), 'return from messages to mine');
    await click('[data-pose="0"]');
    await click('[data-main=select]');
    await click('.select-page [data-category]');
    await click('.category-title [aria-label="搜索"]');
    await p.locator('.replica-query').waitFor();
    await click('.replica-route:not([hidden]) [data-route-back]');
    await p.locator('.replica-query').waitFor({ state: 'detached' });
    await click('.category-title [data-back]');
    await p.locator('.category-page').waitFor({ state: 'detached' });
    await click('[data-os=harmony]');
    await p.selectOption('#device', 'xt');
    await click('#examples [data-scene=records]');
    await click('[data-item="1"]');
    await click('[data-pose="2"]');
    assert.equal(await value('.scene-panel h2'), '冬季检测');
    await click('#examples [data-scene=stations]');
    await click('.scene-map [data-item="2"]');
    await click('[data-pose="0"]');
    assert.equal(await value('.scene-panel h2'), '中心公园站');
    await click('#examples [data-scene=form]');
    await p.fill('input[maxlength="60"]', '测试草稿');
    await click('[data-os=ios]');
    await click('#rotate');
    assert.equal(await p.inputValue('input[maxlength="60"]'), '测试草稿');
    const [formDownload] = await Promise.all([p.waitForEvent('download'), click('#exportSpec')]);
    const exported = require('node:fs').readFileSync(await formDownload.path(), 'utf8');
    assert(!exported.includes('测试草稿') && exported.includes('scene.date'));
    await click('[data-route-back]');
    await p.locator('.replica-route').waitFor({ state: 'detached' });
    assert.equal(new URL(p.url()).searchParams.get('os'), 'ios');
    await click('[data-os=android]');
    await p.selectOption('#device', 'tri');
    assert.match(await value('#mode'), /A5/);
    await p.setViewportSize({ width: 390, height: 844 });
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.deepEqual(errors, []);
    console.log('PASS', browser.browserType().name(), base);
  } finally {
    await browser.close();
  }
})();
