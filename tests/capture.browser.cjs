// Verify the three recovered r07 states and the sheet gesture against the deployed UI.
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const assert = require('node:assert/strict');
const engine = process.env.ENGINE || 'chromium';
const root = process.env.ROOT || 'http://127.0.0.1:4174/';
(async () => {
  const browser = await pw[engine].launch(process.env.TEST_PROXY ? { proxy: { server: process.env.TEST_PROXY } } : {});
  try {
    const p = await browser.newPage({ viewport: { width: 1480, height: 1000 } });
    p.setDefaultTimeout(process.env.TEST_PROXY ? 30000 : 8000);
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    const current = id => p.waitForFunction(id => window.HimaBench?.snapshot()?.record.pageId === id, id);
    async function visit(page, id, ref) {
      await p.goto(root + 'os7.html?page=' + page + '&sample=' + id + '&motion=full');
      await current(id);
      if (ref) assert.equal(await p.evaluate(() => HimaBench.snapshot().record.evidenceId), ref);
    }
    await visit('service','rateOnly','E224');
    for (const selector of [null,'#rawView','#targetView','#platforms [data-os=ios]','#platforms [data-os=android]']) {
      if (selector) await p.click(selector);
      await current('rateOnly');
      const rates = p.locator('.journey:not([hidden]) .capture-rate');
      assert.equal(await rates.count(), 6);
      assert.match(await rates.first().innerText(), /00:00~08:00/);
      assert.match(await rates.last().innerText(), /19:00~23:59/);
      assert.equal(await rates.first().evaluate(el => BenchHost.registry().find(el).id), 'journey.timeRate');
    }
    await visit('service','stationDC','E438');
    assert.match(await p.locator('.journey:not([hidden]) .j-empty').innerText(), /以场站实际充电枪为准/);
    await visit('mine','feedbackSave','E508');
    for (const key of ['discard','keep']) await p.locator('.journey:not([hidden]) [data-go='+key+']').waitFor();
    await visit('mine','feedback','E1633');
    const active = p.locator('.journey:not([hidden])');
    for (const [i, ref] of [507,531,533,535,537,539,541,543,545,547,549].entries()) {
      await active.locator('.j-grid button').nth(i).click();
      await current('feedbackForm');
      assert.equal(await p.evaluate(() => HimaBench.snapshot().record.evidenceId), 'E' + ref);
      assert.equal(await active.locator('textarea').inputValue(), '');
      if (i === 0 || i === 10) await active.locator('textarea').fill('仅对当前类别保存的草稿');
      await active.locator('[data-route-back]').first().click();
      if (i === 0 || i === 10) {
        await current('feedbackSave');
        assert.equal(await p.evaluate(() => HimaBench.snapshot().record.evidenceId), i ? 'E552' : 'E508');
        await active.locator('[data-go=keep]').click();
      }
      await current('feedback');
    }
    await visit('service','chargeAlerts','E255');
    const live = p.locator('.journey:not([hidden])');
    const reminder = live.locator('[data-go="toggle:3-0"]');
    await reminder.click();
    await p.click('#platforms [data-os=ios]');
    assert.equal(await reminder.getAttribute('aria-checked'), 'false');
    assert.match(await live.innerText(), /私信/);
    await visit('select','ads','E1784');
    const openPicker = live.locator('[data-go="choose"]');
    for (const commit of [false, true]) {
      assert.match(await openPicker.innerText(), /M6/);
      await openPicker.click();
      await current('choose');
      const ultra = live.locator('[data-go^="candidate:"]').filter({ hasText: 'M8纯电Ultra' });
      await ultra.click();
      await p.click('#platforms [data-os=' + (commit ? 'android' : 'ios') + ']');
      assert.equal(await ultra.getAttribute('aria-pressed'),'true');
      await live.locator('.j-foot [data-go=' + (commit ? 'confirmCar' : 'back') + ']').click();
      await current('ads');
      assert.match(await openPicker.innerText(), commit ? /M8纯电Ultra/ : /M6/);
    }
    await visit('car','months');
    await p.waitForTimeout(450);
    const grip = p.locator('.journey:not([hidden]) .j-heading button');
    for (const distance of [14,85]) {
      const rect = await grip.boundingBox();
      const x = rect.x + rect.width / 2, y = rect.y + rect.height / 2;
      await p.mouse.move(x, y);
      await p.mouse.down();
      await p.mouse.move(x, y + distance, { steps: 8 });
      assert(await grip.evaluate(el => parseFloat(el.closest('.journey').style.getPropertyValue('--sheet-drag')) > 0));
      await p.mouse.up();
      await p.waitForTimeout(400);
      await current(distance === 14 ? 'months' : 'reportMonth');
    }
    assert.deepEqual(errors, []);
    console.log('PASS',engine,root,'E224, E438, E508, annotation and drag');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
