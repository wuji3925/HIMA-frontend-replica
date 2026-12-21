// Verify the real entry controls, return stack and local-only effects on each renderer.
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core'),
  assert = require('node:assert/strict');
const root = process.env.ROOT || 'http://127.0.0.1:4197/',
  engine = process.env.ENGINE || 'chromium';
async function run(browser, profile) {
  const p = await browser.newPage({ viewport: { width: 1520, height: 1040 }, reducedMotion: 'reduce' });
  p.setDefaultTimeout(5500);
  const file =
    profile === 'raw'
      ? 'index.html?'
      : 'os7.html?os=' +
        profile +
        '&model=' +
        { ios: 'iphone', harmony: 'pura70', android: 'fold7' }[profile] +
        '&';
  const errors = [],
    visited = [];
  p.on('pageerror', (e) => errors.push(String(e)));
  p.on('request', (r) => {
    if (r.method() !== 'GET') errors.push(r.method());
  });
  const active = '.journey:not([hidden])',
    el = (s) => p.locator(active + ' ' + s).first(),
    go = (k) => el('[data-go="' + k + '"]').click();
  const at = async (id) => {
    await p.waitForFunction(
      (id) =>
        document.querySelector('.journey:not([hidden])')?.dataset.journey === id &&
        (!window.HimaBench || HimaBench.snapshot().record?.pageId === id),
      id,
    );
    visited.push(id);
  };
  const back = async (id) => {
    await p.keyboard.press('Escape');
    await at(id);
  };
  const start = async (id, page = 'service') => {
    await p.goto(root + file + 'page=' + page + '&sample=' + id);
    await at(id);
  };
  const flip = async () => {
    if (profile !== 'raw') {
      await p.click('#broad');
      await p.click('#slim');
    }
  };
  const nav = async (k, id = k) => {
    await go(k);
    await at(id);
  };
  try {
    await start('key', 'car');
    await nav('permission');
    await back('key');
    await nav('tab:wear', 'wear');
    await nav('support');
    await back('wear');
    await start('report', 'car');
    await nav('tab:reportMonth', 'reportMonth');
    await nav('months');
    await nav('period:10', 'reportMonth');
    assert.match(await el('.j-period').innerText(), /2月/);
    await start('prepare', 'car');
    await nav('planCar');
    await el('[aria-label=计划名称]').fill('QA-离线');
    await el('[type=time]').fill('09:30');
    await el('label.j-row:not(.plan-weekday) input').check();
    await flip();
    assert.equal(await el('[aria-label=计划名称]').inputValue(), 'QA-离线');
    assert(await el('label.j-row:not(.plan-weekday) input').isChecked());
    assert(!p.url().includes('QA-'));
    await go('validatePlan');
    assert.match(await el('.j-message').textContent(), /未保存/);
    if (profile !== 'raw') {
      await p.evaluate(() => document.querySelector('#ime').click());
      await el('[data-route-back]').click();
      await at('planCar');
      assert(await p.locator('#keyboard').isHidden());
      await p.click('#lockState');
      await p.click('#rawView');
      await flip();
      await p.click('#targetView');
      await p.click('#lockState');
      assert.equal(await el('[type=time]').inputValue(), '09:30');
    }
    await back('prepare');
    await start('controls', 'car');
    assert.equal(await p.locator(active + ' [data-reorder]').count(), 10);
    const first = await el('[data-reorder="0"]').innerText();
    await el('[data-reorder="0"]').press('Alt+ArrowRight');
    assert.equal(await el('[data-reorder="1"]').innerText(), first);
    await go('remove:0');
    await go('append:空调');
    await go('save');
    await p.waitForFunction(() => !HimaRoutes.active());
    assert(await p.locator('.control-rail [aria-label=空调]').isVisible());
    await start('stationMap');
    await nav('nearStation');
    await nav('reviews');
    await go('review:1');
    await flip();
    assert.equal(await el('[data-go="review:1"]').getAttribute('aria-pressed'), 'true');
    await back('nearStation');
    await nav('feedback');
    await back('nearStation');
    await back('stationMap');
    await nav('station');
    await nav('tab:plugs', 'plugs');
    assert.equal(await p.locator(active + ' .hs-plug').count(), 4);
    await nav('tariff');
    await back('plugs');
    await start('charging');
    await nav('paymentSetup');
    await el('[data-route-back]').click();
    await at('paymentExit');
    await nav('exitSetup', 'charging');
    await nav('payments');
    await go('payment:2');
    await nav('paymentDates');
    await go('periodLabel:上月');
    await nav('savePeriod', 'payments');
    assert.match(await el('.j-body').innerText(), /上月/);
    if (profile !== 'raw') {
      await p.reload();
      await at('payments');
      assert.match(await el('.j-body').innerText(), /上月/);
    }
    await start('stores');
    await nav('storeType');
    await nav('option:2', 'stores');
    assert.equal(await p.locator(active + ' .hs-shop').count(), 2);
    await nav('trial:1', 'drive');
    await el('[type=tel]').fill('13000000000');
    await nav('models');
    await go('seriesR:2');
    await nav('model:1', 'drive');
    await flip();
    assert.equal(await el('[type=tel]').inputValue(), '13000000000');
    assert.match(await el('.j-body').innerText(), /R7 2027/);
    await start('finance');
    await nav('repayment');
    await nav('option:1', 'finance');
    await nav('estimate');
    await back('finance');
    for (const k of ['loanTerm', 'loanType', 'bank']) {
      await nav(k);
      await nav('option:1', 'finance');
      assert.match(await el('.j-foot').innerText(), /未采集/);
    }
    await start('manual');
    await nav('manualModels');
    await nav('bookModel:V8', 'manual');
    await nav('manualVersion');
    await nav('option:1', 'manual');
    assert.match(await el('.hs-manual').innerText(), /纯电版/);
    await nav('manualSearch');
    await el('.hs-query').fill('车窗');
    await nav('window');
    await back('manualSearch');
    assert.equal(await el('.hs-query').inputValue(), '车窗');
    await back('manual');
    for (const id of ['intro', 'center', 'manualOTA']) {
      await nav(id);
      await back('manual');
    }
    await start('serviceSoftware');
    await nav('moreGoods');
    await back('serviceSoftware');
    await start('travelConsent');
    await nav('previewTravel', 'travel');
    await nav('travelArea');
    await back('travel');
    await start('feedback', 'mine');
    await nav('feedbackLog');
    await back('feedback');
    await nav('feedbackForm');
    await el('textarea').fill('QA-仅在本地保存的反馈测试');
    await flip();
    await el('[data-route-back]').click();
    await at('feedbackSave');
    await nav('keep', 'feedback');
    await nav('feedbackForm');
    assert.match(await el('textarea').inputValue(), /QA-/);
    assert(!p.url().includes('QA-'));
    await el('[data-route-back]').click();
    await nav('discard', 'feedback');
    await nav('feedbackForm');
    assert.equal(await el('textarea').inputValue(), '');
    await start('settings', 'mine');
    await nav('privacy');
    await nav('followers');
    await go('toggle:followers');
    await flip();
    assert.equal(await el('[role=switch]').getAttribute('aria-checked'), 'false');
    await back('privacy');
    await nav('blocked');
    await back('privacy');
    await nav('recommendations');
    await back('privacy');
    await back('settings');
    await nav('notifications');
    await go('toggle:0-0');
    await flip();
    assert.equal(await el('[role=switch]').getAttribute('aria-checked'), 'false');
    await back('settings');
    await nav('audioSettings');
    await go('audio:1');
    await back('settings');
    await nav('videoSettings');
    await go('toggle:video');
    await back('settings');
    await start('swap');
    await el('[aria-label=姓名]').fill('QA测试');
    await nav('oldBrand');
    await el('.hs-query').fill('奥迪');
    await back('swap');
    await nav('intention');
    await go('intent:1');
    await nav('confirmIntent', 'swap');
    assert.match(await el('.j-body').innerText(), /智界 R7/);
    assert.equal(await el('[aria-label=姓名]').inputValue(), 'QA测试');
    await nav('used');
    await nav('promise');
    await back('used');
    await back('swap');
    await start('messages', 'discover');
    await nav('messageSearch');
    await el('.hs-query').fill('官方');
    await nav('conversation');
    await back('messageSearch');
    await back('messages');
    await nav('vehicleMessages');
    await start('points', 'mine');
    await nav('pointsGoods');
    await nav('pointsDetail');
    await back('pointsGoods');
    await back('points');
    await start('about', 'mine');
    await nav('agreements');
    for (const id of ['terms', 'dataPolicy', 'autoTerms']) {
      await nav(id);
      await back('agreements');
    }
    await start('gallery', 'discover');
    await nav('film');
    await back('gallery');
    assert.deepEqual(errors, []);
    console.log(engine, profile, visited.length, 'checks PASS');
  } catch (e) {
    console.error(profile, visited.slice(-4), String(e).slice(0, 490), errors.slice(0, 3));
    process.exitCode = 1;
  } finally {
    await p.close();
  }
}
(async () => {
  const b = await pw[engine].launch();
  try {
    await Promise.all(['raw', 'harmony', 'ios', 'android'].map((x) => run(b, x)));
  } finally {
    await b.close();
  }
})();
